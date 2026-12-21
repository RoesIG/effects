(() => {
  const notice = document.getElementById("studios-notice");
  let timeout;
  for (const card of document.querySelectorAll("[data-studio]")) {
    const title = card.querySelector("h2").textContent;
    let link;
    try {
      const url = new URL(window.STUDIOS_LINKS?.[card.dataset.studio]?.trim());
      if (
        ["https:", "http:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      )
        link = url.href;
    } catch {
      /* Pendiente de publicación. */
    }
    if (link) {
      card.href = link;
      card.rel = "noopener noreferrer";
      card.target = "_blank";
      card.removeAttribute("role");
      card.setAttribute(
        "aria-label",
        "Abrir " + title + " en una pestaña nueva",
      );
      continue;
    }
    card.addEventListener("click", () => {
      clearTimeout(timeout);
      notice.textContent =
        "El enlace de " + title + " aún no está configurado.";
      notice.classList.add("show");
      timeout = setTimeout(() => notice.classList.remove("show"), 4200);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });
  }
})();
