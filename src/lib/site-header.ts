export function getHeaderHeight() {
  return document.querySelector<HTMLElement>("[data-site-header]")?.getBoundingClientRect().height ?? 0;
}
