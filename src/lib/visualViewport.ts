/** Держит оболочку в видимой области, когда мобильная клавиатура открывается и закрывается. */
export function bindVisualViewport(): void {
  const root = document.documentElement;

  const apply = () => {
    const viewport = window.visualViewport;
    const height = viewport?.height ?? window.innerHeight;
    const offset = viewport?.offsetTop ?? 0;
    root.style.setProperty("--vv-height", `${height}px`);
    root.style.setProperty("--vv-offset", `${offset}px`);
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
        revealInScroller(active);
      }
    });
  };

  apply();
  window.visualViewport?.addEventListener("resize", apply);
  window.visualViewport?.addEventListener("scroll", apply);
  window.addEventListener("orientationchange", apply);
}

function revealInScroller(element: HTMLElement): void {
  const scroller = element.closest(".overflow-y-auto, .overflow-auto");
  if (!(scroller instanceof HTMLElement)) return;
  const visible = scroller.getBoundingClientRect();
  const field = element.getBoundingClientRect();
  if (field.bottom > visible.bottom) scroller.scrollTop += field.bottom - visible.bottom + 8;
  else if (field.top < visible.top) scroller.scrollTop -= visible.top - field.top + 8;
}
