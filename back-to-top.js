(function () {
  var button = document.createElement("button");
  button.className = "back-to-top";
  button.type = "button";
  button.setAttribute("aria-label", "Volver arriba");
  button.title = "Volver arriba";
  button.innerHTML = '<span aria-hidden="true">↑</span>';
  button.hidden = true;
  document.body.appendChild(button);

  function updateVisibility() {
    button.hidden = window.scrollY <= 320;
    var cookieBanner = document.querySelector(".cookie-banner");
    if (!button.hidden && cookieBanner && !cookieBanner.hidden) {
      button.style.bottom = (cookieBanner.getBoundingClientRect().height + 16) + "px";
    } else {
      button.style.bottom = "";
    }
  }

  button.addEventListener("click", function () {
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
  window.addEventListener("scroll", updateVisibility, { passive: true });
  var cookieBanner = document.querySelector(".cookie-banner");
  if (cookieBanner) {
    new MutationObserver(updateVisibility).observe(cookieBanner, { attributes: true, attributeFilter: ["hidden"] });
  }
  updateVisibility();
})();
