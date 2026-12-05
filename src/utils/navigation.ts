export function scrollToSection(id: string, updateHistory = true) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  let attempts = 0;

  const attempt = () => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
      target.setAttribute("tabindex", "-1");
      window.setTimeout(
        () => target.focus({ preventScroll: true }),
        reducedMotion ? 0 : 450,
      );
      if (updateHistory) window.history.replaceState(null, "", `#${id}`);
      return;
    }

    attempts += 1;
    if (attempts < 90) window.requestAnimationFrame(attempt);
  };

  window.requestAnimationFrame(attempt);
}

export function installAnchorNavigation() {
  const onClick = (event: MouseEvent) => {
    const element =
      event.target instanceof Element ? event.target.closest("a") : null;
    const href = element?.getAttribute("href");
    if (
      !href ||
      !href.startsWith("#") ||
      href.length === 1 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const id = href.slice(1);
    if (!document.getElementById(id)) {
      event.preventDefault();
      scrollToSection(id);
    }
  };

  window.addEventListener("click", onClick, true);
  return () => window.removeEventListener("click", onClick, true);
}
