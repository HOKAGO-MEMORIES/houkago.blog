import "server-only";

import type {
  BackendPageable,
  BackendPostDetail,
  BackendPostListItem,
  BackendPostNavigationItem,
  BackendPostPage,
  BackendSort,
} from "@/types/backend-post";
import { isPostSlug } from "@/lib/post-navigation";
import { isValidBackendPage, MAX_BACKEND_PAGE_SIZE } from "@/lib/post-pagination";
import { BACKEND_POSTS_CACHE_TAG } from "@/lib/backend-post-cache";
import { MAX_POST_SEARCH_QUERY_LENGTH } from "@/lib/post-search-contract";

export { MAX_POST_SEARCH_QUERY_LENGTH } from "@/lib/post-search-contract";

const API_BASE_URL_ENV = "HOUKAGO_API_BASE_URL";
export const POST_REQUEST_TIMEOUT_MS = 5_000;

export const DEFAULT_POST_REVALIDATE_SECONDS = 300;

type NextFetchRequestInit = RequestInit & {
  next?: {
    revalidate?: number | false;
    tags?: readonly string[];
  };
};

export type BackendPostFetch = (
  input: string | URL | Request,
  init?: NextFetchRequestInit,
) => Promise<Response>;

export type BackendPostRequestOptions = {
  readonly cache?: "force-cache" | "no-store";
  readonly revalidate?: number | false;
  readonly signal?: AbortSignal;
  readonly onTiming?: BackendPostTimingObserver;
};

export type BackendPostRequestTiming = {
  readonly backendFetchMs: number;
  readonly jsonParseMs: number;
  readonly contractValidationMs: number;
};

export type BackendPostTimingObserver = (timing: BackendPostRequestTiming) => void;

export type FetchPostPageInput = {
  readonly page: number;
  readonly size: number;
  readonly featured?: boolean;
  readonly category?: string;
  readonly tag?: string;
  readonly q?: string;
};

export type BackendPostApiClient = {
  fetchPostPage(
    input: FetchPostPageInput,
    options?: BackendPostRequestOptions,
  ): Promise<BackendPostPage>;
  fetchPostDetail(
    slug: string,
    options?: BackendPostRequestOptions,
  ): Promise<BackendPostDetail | null>;
};

export class BackendPostConfigurationError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "BackendPostConfigurationError";
  }
}

export class BackendPostInputError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "BackendPostInputError";
  }
}

export class BackendPostApiError extends Error {
  readonly endpoint: string;

  constructor(message: string, endpoint: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "BackendPostApiError";
    this.endpoint = endpoint;
  }
}

export class BackendPostTimeoutError extends BackendPostApiError {
  constructor(endpoint: string) {
    super(`Backend post API timed out at ${endpoint}.`, endpoint);
    this.name = "BackendPostTimeoutError";
  }
}

export class BackendPostHttpError extends BackendPostApiError {
  readonly status: number;

  constructor(status: number, endpoint: string) {
    super(`Backend post API returned HTTP ${status} at ${endpoint}.`, endpoint);
    this.name = "BackendPostHttpError";
    this.status = status;
  }
}

export class BackendPostInvalidJsonError extends BackendPostApiError {
  constructor(endpoint: string, options?: ErrorOptions) {
    super(`Backend post API returned invalid JSON at ${endpoint}.`, endpoint, options);
    this.name = "BackendPostInvalidJsonError";
  }
}

export class BackendPostContractError extends Error {
  readonly fieldPath: string;

  constructor(fieldPath: string) {
    super(`Invalid backend post contract at ${fieldPath}.`);
    this.name = "BackendPostContractError";
    this.fieldPath = fieldPath;
  }
}

type CreateBackendPostApiClientOptions = {
  readonly baseUrl: string;
  readonly fetchImpl?: BackendPostFetch;
};

export function createBackendPostApiClient({
  baseUrl,
  fetchImpl = fetch,
}: CreateBackendPostApiClientOptions): BackendPostApiClient {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);

  return {
    async fetchPostPage(input, options) {
      if (!isValidBackendPage(input.page, input.size)) {
        if (!Number.isInteger(input.size) || input.size < 1 || input.size > MAX_BACKEND_PAGE_SIZE) {
          throw new BackendPostInputError(`Page size must be between 1 and ${MAX_BACKEND_PAGE_SIZE}.`);
        }
        throw new BackendPostInputError("Backend page is invalid or exceeds the maximum offset.");
      }
      validateCategory(input.category);
      validateTag(input.tag);
      const searchQuery = normalizeSearchQuery(input.q);

      const endpoint = "/api/posts";
      const url = new URL("api/posts", normalizedBaseUrl);
      const searchParams = new URLSearchParams({
        page: String(input.page),
        size: String(input.size),
      });
      if (input.featured !== undefined) {
        searchParams.set("featured", String(input.featured));
      }
      if (input.category !== undefined) {
        searchParams.set("category", input.category);
      }
      if (input.tag !== undefined) {
        searchParams.set("tag", input.tag);
      }
      if (searchQuery !== undefined) {
        searchParams.set("q", searchQuery);
      }
      url.search = searchParams.toString();

      const requestOptions = searchQuery === undefined
        ? options
        : { ...options, cache: "no-store" as const, revalidate: undefined };
      return requestJson(fetchImpl, url, endpoint, parseBackendPostPage, requestOptions);
    },

    async fetchPostDetail(slug, options) {
      if (typeof slug !== "string" || !isPostSlug(slug)) {
        throw new BackendPostInputError("Invalid post slug.");
      }
      const endpoint = `/api/posts/${encodeURIComponent(slug)}`;
      const url = new URL(endpoint.slice(1), normalizedBaseUrl);
      return requestJson<BackendPostDetail | null>(
        fetchImpl, url, endpoint, parseBackendPostDetail, options, () => null,
      );
    },
  };
}

export function fetchPostPage(
  input: FetchPostPageInput,
  options?: BackendPostRequestOptions,
) {
  return createConfiguredClient().fetchPostPage(input, options);
}

export function fetchPostDetail(
  slug: string,
  options?: BackendPostRequestOptions,
) {
  return createConfiguredClient().fetchPostDetail(slug, options);
}

function createConfiguredClient() {
  return createBackendPostApiClient({
    baseUrl: getConfiguredApiBaseUrl(),
  });
}

function getConfiguredApiBaseUrl() {
  const value = process.env[API_BASE_URL_ENV]?.trim();
  if (!value) {
    throw new BackendPostConfigurationError(
      `${API_BASE_URL_ENV} must be configured before calling the backend post API.`,
    );
  }
  return value;
}

function normalizeBaseUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new BackendPostConfigurationError("Backend post API base URL must not be blank.");
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch (error) {
    throw new BackendPostConfigurationError("Backend post API base URL must be a valid URL.", {
      cause: error,
    });
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new BackendPostConfigurationError("Backend post API base URL must use HTTP or HTTPS.");
  }
  if (url.username || url.password) {
    throw new BackendPostConfigurationError(
      "Backend post API base URL must not contain credentials.",
    );
  }
  if (url.search || url.hash) {
    throw new BackendPostConfigurationError(
      "Backend post API base URL must not contain a query string or fragment.",
    );
  }

  url.pathname = `${url.pathname.replace(/\/+$/, "")}/`;
  return url;
}

async function requestJson<T>(
  fetchImpl: BackendPostFetch,
  url: URL,
  endpoint: string,
  parse: (json: unknown) => T,
  options?: BackendPostRequestOptions,
  onNotFound?: () => T,
): Promise<T> {
  const init = createRequestInit(options);
  const timeout = AbortSignal.timeout(POST_REQUEST_TIMEOUT_MS);
  const signal = options?.signal ? AbortSignal.any([options.signal, timeout]) : timeout;

  // The same deadline covers waiting for headers and consuming the response body.
  const startedAt = performance.now();
  let json: unknown;
  let receivedAt: number;
  try {
    const response = await withCancellation(signal, () => fetchImpl(url, { ...init, signal }));
    receivedAt = performance.now();
    if (response.status === 404 && onNotFound) {
      return onNotFound();
    }
    ensureSuccessfulResponse(response, endpoint);
    json = await withCancellation(signal, () => parseJson(response, endpoint));
  } catch (error) {
    if (signal.aborted && timeout.aborted && signal.reason === timeout.reason) {
      throw new BackendPostTimeoutError(endpoint);
    }
    if (!signal.aborted && error instanceof BackendPostApiError) {
      throw error;
    }
    throw new BackendPostApiError(`Backend post API request failed at ${endpoint}.`, endpoint, {
      cause: signal.aborted ? signal.reason : error,
    });
  }

  const parsedAt = performance.now();
  const data = parse(json);
  options?.onTiming?.({
    backendFetchMs: receivedAt - startedAt,
    jsonParseMs: parsedAt - receivedAt,
    contractValidationMs: performance.now() - parsedAt,
  });
  return data;
}

// Next can detach the fetch signal during cache revalidation. Bound the caller's
// wait independently while still passing the signal to cancellable transports.
async function withCancellation<T>(signal: AbortSignal, operation: () => Promise<T>) {
  signal.throwIfAborted();
  const { promise, reject } = Promise.withResolvers<never>();
  const onAbort = () => reject(signal.reason);
  signal.addEventListener("abort", onAbort, { once: true });
  try {
    return await Promise.race([operation(), promise]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
}

function createRequestInit(options?: BackendPostRequestOptions): NextFetchRequestInit {
  if (options?.cache !== undefined && options.revalidate !== undefined) {
    throw new BackendPostInputError("cache and revalidate options cannot be used together.");
  }

  if (options?.revalidate !== undefined) {
    validateRevalidate(options.revalidate);
  }

  const init: NextFetchRequestInit = {
    headers: {
      Accept: "application/json",
    },
  };

  if (options?.cache !== undefined) {
    init.cache = options.cache;
  } else {
    init.next = {
      revalidate: options?.revalidate ?? DEFAULT_POST_REVALIDATE_SECONDS,
      tags: [BACKEND_POSTS_CACHE_TAG],
    };
  }

  return init;
}

function ensureSuccessfulResponse(response: Response, endpoint: string) {
  if (!response.ok) {
    throw new BackendPostHttpError(response.status, endpoint);
  }
}

async function parseJson(response: Response, endpoint: string): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    throw new BackendPostInvalidJsonError(endpoint, { cause: error });
  }
}

function parseBackendPostPage(value: unknown): BackendPostPage {
  const object = readObject(value, "page");
  return {
    content: readArray(object.content, "content").map((item, index) =>
      parseBackendPostListItem(item, `content[${index}]`),
    ),
    pageable: parseBackendPageable(object.pageable, "pageable"),
    last: readBoolean(object.last, "last"),
    totalPages: readNonNegativeInteger(object.totalPages, "totalPages"),
    totalElements: readNonNegativeInteger(object.totalElements, "totalElements"),
    size: readNonNegativeInteger(object.size, "size"),
    number: readNonNegativeInteger(object.number, "number"),
    sort: parseBackendSort(object.sort, "sort"),
    first: readBoolean(object.first, "first"),
    numberOfElements: readNonNegativeInteger(object.numberOfElements, "numberOfElements"),
    empty: readBoolean(object.empty, "empty"),
  };
}

function parseBackendPostListItem(value: unknown, path: string): BackendPostListItem {
  const object = readObject(value, path);
  return {
    slug: readSlug(object.slug, `${path}.slug`),
    title: readString(object.title, `${path}.title`),
    description: readString(object.description, `${path}.description`),
    category: readString(object.category, `${path}.category`),
    postDate: readString(object.postDate, `${path}.postDate`),
    updated: readNullableString(object.updated, `${path}.updated`),
    tags: readStringArray(object.tags, `${path}.tags`),
    thumbnail: readNullableString(object.thumbnail, `${path}.thumbnail`),
    series: readNullableString(object.series, `${path}.series`),
    featured: readBoolean(object.featured, `${path}.featured`),
  };
}

function parseBackendPostDetail(value: unknown): BackendPostDetail {
  const path = "detail";
  const object = readObject(value, path);
  return {
    ...parseBackendPostListItem(object, path),
    platform: readNullableString(object.platform, `${path}.platform`),
    problemId: readNullableString(object.problemId, `${path}.problemId`),
    rawBody: readString(object.rawBody, `${path}.rawBody`),
    assetBaseUrl: readString(object.assetBaseUrl, `${path}.assetBaseUrl`),
    newerPost: parseNullableBackendPostNavigationItem(
      object.newerPost,
      `${path}.newerPost`,
    ),
    olderPost: parseNullableBackendPostNavigationItem(
      object.olderPost,
      `${path}.olderPost`,
    ),
  };
}

function parseNullableBackendPostNavigationItem(
  value: unknown,
  path: string,
): BackendPostNavigationItem | null {
  if (value === null) {
    return null;
  }
  const object = readObject(value, path);
  return {
    slug: readSlug(object.slug, `${path}.slug`),
    title: readString(object.title, `${path}.title`),
    postDate: readString(object.postDate, `${path}.postDate`),
  };
}

function parseBackendPageable(value: unknown, path: string): BackendPageable {
  const object = readObject(value, path);
  return {
    pageNumber: readNonNegativeInteger(object.pageNumber, `${path}.pageNumber`),
    pageSize: readNonNegativeInteger(object.pageSize, `${path}.pageSize`),
    sort: parseBackendSort(object.sort, `${path}.sort`),
    offset: readNonNegativeInteger(object.offset, `${path}.offset`),
    paged: readBoolean(object.paged, `${path}.paged`),
    unpaged: readBoolean(object.unpaged, `${path}.unpaged`),
  };
}

function parseBackendSort(value: unknown, path: string): BackendSort {
  const object = readObject(value, path);
  return {
    empty: readBoolean(object.empty, `${path}.empty`),
    sorted: readBoolean(object.sorted, `${path}.sorted`),
    unsorted: readBoolean(object.unsorted, `${path}.unsorted`),
  };
}

function readObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new BackendPostContractError(path);
  }
  return value as Record<string, unknown>;
}

function readArray(value: unknown, path: string): readonly unknown[] {
  if (!Array.isArray(value)) {
    throw new BackendPostContractError(path);
  }
  return value;
}

function readString(value: unknown, path: string) {
  if (typeof value !== "string") {
    throw new BackendPostContractError(path);
  }
  return value;
}

function readSlug(value: unknown, path: string) {
  const slug = readString(value, path);
  if (!isPostSlug(slug)) {
    throw new BackendPostContractError(path);
  }
  return slug;
}

function readNullableString(value: unknown, path: string) {
  if (value === null) {
    return null;
  }
  return readString(value, path);
}

function readBoolean(value: unknown, path: string) {
  if (typeof value !== "boolean") {
    throw new BackendPostContractError(path);
  }
  return value;
}

function readNonNegativeInteger(value: unknown, path: string) {
  if (!Number.isInteger(value) || (value as number) < 0) {
    throw new BackendPostContractError(path);
  }
  return value as number;
}

function readStringArray(value: unknown, path: string) {
  return readArray(value, path).map((item, index) => readString(item, `${path}[${index}]`));
}

function validateCategory(category: string | undefined) {
  if (category !== undefined && !category.trim()) {
    throw new BackendPostInputError("Category must not be blank when provided.");
  }
}

function validateTag(tag: string | undefined) {
  if (tag !== undefined && !tag.trim()) {
    throw new BackendPostInputError("Tag must not be blank when provided.");
  }
}

function normalizeSearchQuery(query: string | undefined) {
  if (query === undefined) {
    return undefined;
  }

  const normalized = query.trim();
  if (!normalized) {
    throw new BackendPostInputError("Search query must not be blank when provided.");
  }
  if (normalized.length > MAX_POST_SEARCH_QUERY_LENGTH) {
    throw new BackendPostInputError(
      `Search query must not exceed ${MAX_POST_SEARCH_QUERY_LENGTH} characters.`,
    );
  }
  return normalized;
}

function validateRevalidate(value: number | false) {
  if (value !== false && (!Number.isInteger(value) || value < 0)) {
    throw new BackendPostInputError("revalidate must be false or a non-negative integer.");
  }
}
