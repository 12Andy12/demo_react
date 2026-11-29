/** Жест «потянуть вниз» перезагружает страницу, не отпуская фиксацию документа под клавиатуру. */
const PULL_THRESHOLD = 72;
const AXIS_LOCK = 12;

export function bindPullToRefresh(): void {
  const root = document.getElementById("root");
  if (!root || root.dataset.pullRefreshBound === "true") return;
  root.dataset.pullRefreshBound = "true";

  const indicator = document.createElement("div");
  indicator.className = "pull-refresh";
  indicator.setAttribute("aria-hidden", "true");
  const mark = document.createElement("div");
  mark.className = "pull-refresh-mark";
  indicator.append(mark);
  document.body.append(indicator);

  let tracking = false;
  let startX = 0;
  let startY = 0;
  let pulled = 0;

  const paint = (distance: number) => {
    const visible = Math.min(Math.max(distance, 0), 120);
    const ready = distance >= PULL_THRESHOLD;
    indicator.classList.toggle("is-pulling", visible > 0);
    indicator.classList.toggle("is-ready", ready);
    const travel = Math.min(visible * 0.55, 56);
    const turn = 45 + Math.min(distance / PULL_THRESHOLD, 1) * 180;
    mark.style.transform = `translateY(${travel}px) rotate(${turn}deg)`;
  };

  const reset = () => {
    tracking = false;
    pulled = 0;
    indicator.classList.remove("is-pulling", "is-ready");
    mark.style.transform = "";
  };

  root.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) {
        reset();
        return;
      }
      const target = event.target;
      if (isEditing(target) || inIgnoredZone(target) || scrolledScroller(target)) {
        reset();
        return;
      }
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      tracking = true;
      pulled = 0;
    },
    { passive: true },
  );

  root.addEventListener(
    "touchmove",
    (event) => {
      if (!tracking || event.touches.length !== 1) return;
      const point = event.touches[0];
      const dx = point.clientX - startX;
      const dy = point.clientY - startY;

      if (pulled === 0 && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > AXIS_LOCK) {
        reset();
        return;
      }
      if (dy <= 0 || scrolledScroller(event.target)) {
        if (scrolledScroller(event.target)) reset();
        else {
          pulled = 0;
          paint(0);
        }
        return;
      }

      pulled = dy;
      paint(dy);
      if (dy > AXIS_LOCK && event.cancelable) event.preventDefault();
    },
    { passive: false },
  );

  root.addEventListener("touchend", () => {
    if (tracking && pulled >= PULL_THRESHOLD) {
      window.location.reload();
      return;
    }
    reset();
  });
  root.addEventListener("touchcancel", reset);
}

function isEditing(target: EventTarget | null): boolean {
  return [document.activeElement, target].some(
    (node) =>
      node instanceof HTMLInputElement ||
      node instanceof HTMLTextAreaElement ||
      node instanceof HTMLSelectElement ||
      (node instanceof HTMLElement && node.isContentEditable),
  );
}

function inIgnoredZone(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest("[data-pull-refresh='off']") !== null;
}

function scrolledScroller(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const scroller = target.closest(".overflow-y-auto, .overflow-auto");
  return scroller instanceof HTMLElement && scroller.scrollTop > 1;
}
