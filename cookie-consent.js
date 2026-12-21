(() => {
  const storageKey = "bioalternativa.cookie-preferences.v1";
  let preferences;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (typeof saved?.analytics === "boolean" && typeof saved.marketing === "boolean") {
      preferences = saved;
    }
  } catch {
    // When storage is unavailable, the choice applies to the current page.
  }

  const banner = document.createElement("section");
  banner.className = "cookie-banner";
  banner.setAttribute("aria-labelledby", "cookie-banner-title");
  banner.hidden = Boolean(preferences);
  banner.innerHTML = `
    <h2 id="cookie-banner-title">Настройки cookie</h2>
    <p>Мы сохраняем ваш выбор в браузере. Аналитические и маркетинговые cookie относятся к необязательным категориям.</p>
    <div class="cookie-actions">
      <button type="button" class="cookie-choice" data-accept>Принять всё</button>
      <button type="button" class="cookie-choice" data-reject>Отклонить всё</button>
      <button type="button" data-settings>Настроить cookie</button>
    </div>
    <div class="cookie-links">
      <a href="/cookies/">Положение об обработке cookie</a>
      <a href="/privacy/">Политика обработки персональных данных</a>
    </div>`;

  const settings = document.createElement("dialog");
  settings.className = "cookie-dialog";
  settings.setAttribute("aria-labelledby", "cookie-dialog-title");
  settings.innerHTML = `
    <form method="dialog">
      <h2 id="cookie-dialog-title">Настройки cookie</h2>
      <fieldset>
        <legend>Категории cookie</legend>
        <label><input type="checkbox" name="all"> Разрешить всё</label>
        <label><input type="checkbox" checked disabled> Технические (всегда включены)</label>
        <label><input type="checkbox" name="analytics"> Аналитические</label>
        <label><input type="checkbox" name="marketing"> Маркетинговые</label>
      </fieldset>
      <div class="cookie-actions">
        <button type="submit" class="cookie-choice" value="save">Сохранить настройки</button>
        <button type="submit" value="cancel">Отмена</button>
      </div>
    </form>`;
  document.body.append(banner, settings);

  const reopen = document.createElement("button");
  reopen.type = "button";
  reopen.className = "cookie-footer-settings";
  reopen.textContent = "Настройки cookie";
  document.querySelector(".footer-layout").append(reopen);

  const settingsButton = banner.querySelector("[data-settings]");
  const fields = settings.querySelector("form").elements;
  const all = fields.namedItem("all");
  const analytics = fields.namedItem("analytics");
  const marketing = fields.namedItem("marketing");

  function syncAll() {
    all.checked = analytics.checked && marketing.checked;
    all.indeterminate = analytics.checked !== marketing.checked;
  }

  function openSettings() {
    analytics.checked = preferences?.analytics ?? false;
    marketing.checked = preferences?.marketing ?? false;
    syncAll();
    settings.returnValue = "";
    settings.showModal();
  }

  function save(allowAnalytics, allowMarketing) {
    preferences = { analytics: allowAnalytics, marketing: allowMarketing };
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
      // The banner can still be dismissed for this page.
    }
    const moveFocus = banner.contains(document.activeElement);
    banner.hidden = true;
    if (moveFocus) reopen.focus({ preventScroll: true });
  }

  settingsButton.addEventListener("click", openSettings);
  reopen.addEventListener("click", openSettings);
  banner.querySelector("[data-accept]").addEventListener("click", () => save(true, true));
  banner.querySelector("[data-reject]").addEventListener("click", () => save(false, false));
  all.addEventListener("change", () => {
    analytics.checked = all.checked;
    marketing.checked = all.checked;
    syncAll();
  });
  analytics.addEventListener("change", syncAll);
  marketing.addEventListener("change", syncAll);
  settings.addEventListener("close", () => {
    if (settings.returnValue === "save") save(analytics.checked, marketing.checked);
  });
})();
