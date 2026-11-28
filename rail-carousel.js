// MAN MODE — ON THE RAIL horizontal carousel. Only controls the second homepage section.
document.addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector("[data-theme-rail]");
  if (!root || root.dataset.railCarouselReady === "1") return;
  root.dataset.railCarouselReady = "1";
  const track = root.querySelector("[data-rail-products]");
  const prev = root.querySelector("[data-rail-prev]");
  const next = root.querySelector("[data-rail-next]");
  const count = root.querySelector("[data-rail-count]");
  if (!track || !prev || !next || !count) return;

  let timer = null;
  const items = () => Array.from(track.querySelectorAll(".rail-product"));
  const stepSize = () => {
    const first = items()[0];
    return first ? first.getBoundingClientRect().width : track.clientWidth / 2;
  };
  const updateCount = () => {
    const list = items();
    if (!list.length) return;
    const step = Math.max(1, Math.round(track.scrollLeft / Math.max(1, stepSize())));
    count.textContent = String((step % list.length) + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
  };
  const move = direction => {
    const max = track.scrollWidth - track.clientWidth;
    if (max <= 2) return;
    const atEnd = track.scrollLeft >= max - 4;
    const atStart = track.scrollLeft <= 4;
    if (direction > 0 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (direction < 0 && atStart) track.scrollTo({ left: max, behavior: "smooth" });
    else track.scrollBy({ left: direction * stepSize(), behavior: "smooth" });
  };
  const stop = () => { if (timer) window.clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    timer = window.setInterval(() => {
      if (!document.hidden) move(1);
    }, 4200);
  };
  prev.addEventListener("click", () => { move(-1); start(); });
  next.addEventListener("click", () => { move(1); start(); });
  track.addEventListener("scroll", updateCount, { passive: true });
  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("touchstart", stop, { passive: true });
  root.addEventListener("touchend", start, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());

  const observer = new MutationObserver(() => {
    if (items().length) {
      updateCount();
      start();
    }
  });
  observer.observe(track, { childList: true });
  if (items().length) { updateCount(); start(); }
});
