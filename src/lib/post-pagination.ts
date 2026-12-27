export const MAX_BACKEND_PAGE_SIZE = 50;

// Spring Data JPA requires the starting row offset to fit in a signed int.
const MAX_BACKEND_OFFSET = 2_147_483_647;

export function isValidBackendPage(page: number, size: number) {
  return Number.isSafeInteger(page) && page >= 0 &&
    Number.isInteger(size) && size > 0 && size <= MAX_BACKEND_PAGE_SIZE &&
    page <= Math.floor(MAX_BACKEND_OFFSET / size);
}
