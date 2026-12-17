// Moving between the home page and the résumé: the name and the photo travel, the résumé slides over the sky.
// Elements marked data-move travel only when they are in full view, so nothing flies in from off screen.
(() => {
  const inView = (element) => {
    const box = element.getBoundingClientRect();
    const floor = element.closest(".sky")?.getBoundingClientRect().bottom ?? innerHeight;
    return box.width > 0 && box.top >= 0 && box.bottom <= Math.min(floor, innerHeight);
  };

  function mark() {
    const taken = new Set();
    const marked = [];
    for (const element of document.querySelectorAll("[data-move]")) {
      const name = element.dataset.move;
      if (taken.has(name) || !inView(element)) continue;
      taken.add(name);
      element.style.viewTransitionName = name;
      marked.push(element);
    }
    return () => marked.forEach((element) => (element.style.viewTransitionName = ""));
  }

  function move(event) {
    if (!event.viewTransition) return;
    document.documentElement.dataset.moving = "";
    if (event.type === "pagereveal") event.viewTransition.types?.add(location.pathname.startsWith("/cv") ? "to-cv" : "to-home");
    const unmark = mark();
    event.viewTransition.finished
      .catch(() => {})
      .then(() => {
        unmark();
        delete document.documentElement.dataset.moving;
      });
  }

  addEventListener("pageswap", move);
  addEventListener("pagereveal", move);
})();
