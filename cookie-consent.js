(function () {
  var storageKey = "gutmetal-cookie-consent";
  var consentLifetime = 180 * 24 * 60 * 60 * 1000;
  var consent = readConsent();

  var banner = document.createElement("section");
  banner.className = "cookie-banner";
  banner.setAttribute("aria-label", "Preferencias de cookies");
  banner.setAttribute("aria-labelledby", "cookie-banner-title");
  banner.hidden = true;
  banner.innerHTML = '<div class="container cookie-banner-inner"><div class="cookie-banner-copy"><strong id="cookie-banner-title">Tu privacidad importa</strong><p>Google Maps solo se carga si aceptas las cookies opcionales. Puedes cambiar tu elección cuando quieras. <a href="cookies.html">Política de cookies</a>.</p></div><div class="cookie-banner-actions"><button class="button button-yellow" type="button" data-consent-accept>Aceptar Google Maps</button><button class="button cookie-reject" type="button" data-consent-reject>Rechazar</button></div></div>';
  document.body.appendChild(banner);

  function readConsent() {
    var saved;
    try {
      saved = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error("No se pudo leer la preferencia de cookies del almacenamiento local.", error);
      return null;
    }

    if (!saved) return null;

    var entry;
    try {
      entry = JSON.parse(saved);
    } catch (error) {
      if (error instanceof SyntaxError) {
        console.warn("La preferencia de cookies guardada no tiene un formato válido.");
        clearStoredConsent();
        return null;
      }
      throw error;
    }

    if (!entry || entry.version !== 1 || (entry.choice !== "accepted" && entry.choice !== "rejected") || !Number.isFinite(entry.savedAt) || entry.savedAt > Date.now()) {
      clearStoredConsent();
      return null;
    }

    if (Date.now() - entry.savedAt >= consentLifetime) {
      clearStoredConsent();
      return null;
    }
    return entry.choice;
  }

  function clearStoredConsent() {
    try {
      window.localStorage.removeItem(storageKey);
    } catch (error) {
      console.error("No se pudo borrar la preferencia de cookies caducada.", error);
    }
  }

  function saveConsent(choice) {
    consent = choice;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        version: 1,
        choice: choice,
        savedAt: Date.now()
      }));
    } catch (error) {
      console.error("No se pudo guardar la preferencia de cookies en el almacenamiento local.", error);
    }

    if (choice === "accepted") {
      loadGoogleMaps();
    } else {
      unloadGoogleMaps();
    }
    banner.hidden = true;
  }

  function loadGoogleMaps() {
    document.querySelectorAll("[data-google-map]").forEach(function (frame) {
      if (!frame.hasAttribute("src")) {
        frame.setAttribute("src", frame.getAttribute("data-src"));
      }
      frame.hidden = false;
      var placeholder = frame.parentElement.querySelector("[data-map-placeholder]");
      if (placeholder) placeholder.hidden = true;
    });
  }

  function unloadGoogleMaps() {
    document.querySelectorAll("[data-google-map]").forEach(function (frame) {
      frame.removeAttribute("src");
      frame.hidden = true;
      var placeholder = frame.parentElement.querySelector("[data-map-placeholder]");
      if (placeholder) placeholder.hidden = false;
    });
  }

  function openSettings() {
    banner.hidden = false;
    banner.querySelector("[data-consent-accept]").focus();
  }

  banner.querySelector("[data-consent-accept]").addEventListener("click", function () {
    saveConsent("accepted");
  });
  banner.querySelector("[data-consent-reject]").addEventListener("click", function () {
    saveConsent("rejected");
  });

  document.querySelectorAll("[data-open-cookie-settings]").forEach(function (button) {
    button.addEventListener("click", openSettings);
  });
  document.querySelectorAll("[data-enable-google-maps]").forEach(function (button) {
    button.addEventListener("click", function () {
      saveConsent("accepted");
    });
  });

  if (consent === "accepted") {
    loadGoogleMaps();
  } else {
    unloadGoogleMaps();
    if (consent !== "rejected") banner.hidden = false;
  }
})();
