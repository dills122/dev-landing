// Opt in on a wrapper whose first row is the in-flow header. An action bar is optional.
const shell = document.querySelector<HTMLElement>("[data-scroll-header]");
const header = shell?.querySelector<HTMLElement>(":scope > .site-header");

if (shell && header && typeof ResizeObserver !== "undefined") {
  const root = document.documentElement;
  const viewport = window.visualViewport;
  const actions = shell.querySelector<HTMLElement>("[data-bottom-actions]");
  const menu = header.querySelector("details");
  const panel = menu?.querySelector<HTMLElement>("[data-menu-panel]");
  const compact = matchMedia(
    "(max-width: 40rem), (max-width: 60rem) and (max-height: 32rem)",
  );
  const scrollPosition = () =>
    Math.max(0, Math.min(scrollY, root.scrollHeight - root.clientHeight));
  let previous = scrollPosition();
  let pending = false;

  const reveal = () => {
    shell.removeAttribute("data-header-hidden");
    previous = scrollPosition();
  };

  const measure = () => {
    const height = Math.min(
      root.clientHeight,
      viewport?.height ?? root.clientHeight,
    );
    // In landscape the open panel can extend below the header's own box.
    const headerHeight =
      menu?.open && panel
        ? Math.max(
            header.offsetHeight,
            panel.getBoundingClientRect().bottom -
              header.getBoundingClientRect().top,
          )
        : header.offsetHeight;
    const barHeight = actions?.offsetHeight ?? 0;
    // A menu that fits stays pinned open. An oversized menu scrolls with the document.
    const stickyHeader =
      compact.matches && headerHeight < (menu?.open ? height : height / 2);
    const stickyBar =
      compact.matches &&
      !menu?.open &&
      height >= 480 &&
      (viewport?.scale ?? 1) < 4 &&
      parseFloat(getComputedStyle(root).fontSize) < 32 &&
      barHeight > 0 &&
      barHeight < height / 3;

    shell.toggleAttribute("data-sticky-header", stickyHeader);
    shell.toggleAttribute("data-sticky-actions", stickyBar);
    root.style.setProperty(
      "--scroll-header-height",
      stickyHeader ? `${headerHeight}px` : "0px",
    );
    root.style.setProperty(
      "--bottom-actions-height",
      stickyBar ? `${barHeight}px` : "0px",
    );
    if (!stickyHeader || menu?.open) reveal();
  };

  const update = () => {
    pending = false;
    const y = scrollPosition();
    if (
      !shell.hasAttribute("data-sticky-header") ||
      menu?.open ||
      header.contains(document.activeElement) ||
      y <= header.offsetHeight
    ) {
      reveal();
    } else if (y < previous) {
      reveal();
    } else if (shell.hasAttribute("data-header-hidden") || y - previous >= 8) {
      shell.setAttribute("data-header-hidden", "");
      previous = y;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  header.addEventListener("focusin", reveal);
  menu?.addEventListener("toggle", () => {
    measure();
    if (
      compact.matches &&
      menu.open &&
      header.getBoundingClientRect().top < 0
    ) {
      header.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });
  window.addEventListener("resize", measure);
  viewport?.addEventListener("resize", measure);
  compact.addEventListener("change", measure);
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  if (panel) observer.observe(panel);
  if (actions) observer.observe(actions);
  measure();
}
