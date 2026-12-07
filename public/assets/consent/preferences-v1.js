// Loaded by the storefront and the native checkout. Only the preference is shared.
(() => {
  const root = document.querySelector("[data-ms-cookie-panel]");
  if (!root) return;
  const checkout = root.hasAttribute("data-checkout");
  const host = location.hostname;
  const domain = ["medicinasagrada.com.br", "www.medicinasagrada.com.br", "checkout.medicinasagrada.com.br"].includes(host)
    ? "; Domain=medicinasagrada.com.br" : "";
  const secure = location.protocol === "https:" ? "; Secure" : "";
  const cookie = "ms_cookie_preferences";
  const read = () => document.cookie.match(/(?:^|;\s*)ms_cookie_preferences=(v1\.[01][01])(?:;|$)/)?.[1] || "";
  const write = value => { document.cookie = cookie + "=" + value + "; Max-Age=15552000; Path=/; SameSite=Lax" + secure + domain; };
  const policy = checkout ? "https://medicinasagrada.com.br/politica-de-cookies/" : "/politica-de-cookies/";
  root.innerHTML = `<section aria-label="Preferências de cookies" class="measurement-consent" hidden>
    <p>Usamos cookies para manter a sacola e concluir sua compra. Você pode escolher se permite medição da navegação e da origem dos pedidos ou publicidade. <a href="${policy}">Política de Cookies</a></p>
    <button type="button" data-choice="all">Aceitar todos</button>
    <button type="button" data-choice="none">Recusar opcionais</button>
    <button type="button" aria-expanded="false" data-choice="options">Personalizar</button>
    <fieldset hidden><legend>Cookies opcionais</legend>
      <label><input type="checkbox" name="measurement"> Medição da navegação e da origem dos pedidos</label>
      <label><input type="checkbox" name="marketing"> Publicidade e acompanhamento de campanhas de anúncios</label>
      <button type="button" data-choice="save">Salvar preferências</button>
    </fieldset>
    <p role="status"></p></section>`;
  const panel = root.querySelector("section"), options = root.querySelector("fieldset");
  if (checkout) {
    const note = document.createElement("p");
    note.textContent = "Ao mudar a preferência, esta página será atualizada. A sacola será mantida.";
    panel.insertBefore(note, panel.querySelector("button"));
  }
  const measurement = options.querySelector("[name=measurement]"), marketing = options.querySelector("[name=marketing]");
  let trigger;
  function show(details) {
    const value = read();
    measurement.checked = value[3] === "1";
    marketing.checked = value[4] === "1";
    options.hidden = !details;
    root.querySelector("[data-choice=options]").setAttribute("aria-expanded", String(details));
    panel.hidden = false;
  }
  function cleanup(value) {
    const names = document.cookie.split(";").map(field => field.split("=")[0].trim());
    if (value[3] !== "1") {
      try { localStorage.removeItem("ms-order-visits-v1"); } catch { /* Storage is optional. */ }
    }
    for (const name of names) {
      const stats = /^(?:_ga(?:_|$)|_gid$|_gat|sbjs_|(?:last_)?pys(?:_|TrafficSource))/.test(name);
      const ads = /^(?:_fb[pc]$|_gcl_|pbid$|mailchimp_landing_site$)/.test(name);
      if ((stats && value[3] !== "1") || (ads && value[4] !== "1")) {
        for (const scope of ["", domain]) document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax" + secure + scope;
      }
    }
  }
  // Give an existing preference precedence over the older storefront-only decision.
  try {
    const old = localStorage.getItem("ms-analytics-consent-v2");
    if (!read() && (old === "accepted" || old === "declined")) write(old === "accepted" ? "v1.10" : "v1.00");
    if (read()) localStorage.removeItem("ms-analytics-consent-v2");
  } catch { /* Default to essential cookies when storage is unavailable. */ }
  let previous = read();
  function sync() {
    const value = read();
    cleanup(value);
    if (!value) show(false);
    else if (value !== previous) panel.hidden = true;
    if (value !== previous) {
      previous = value;
      window.dispatchEvent(new Event("ms-cookie-choice"));
      if (checkout) location.reload();
    }
  }
  root.addEventListener("click", event => {
    const action = event.target.closest("button")?.dataset.choice;
    if (!action) return;
    if (action === "options") { show(options.hidden); if (!options.hidden) measurement.focus(); return; }
    const value = action === "all" ? "v1.11" : action === "none" ? "v1.00" : "v1." + Number(measurement.checked) + Number(marketing.checked);
    write(value);
    if (read() !== value) {
      root.querySelector("[role=status]").textContent = "Seu navegador bloqueou a preferência. Você pode continuar comprando.";
      return;
    }
    panel.hidden = true;
    trigger?.focus();
    sync();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-ms-cookie-settings]");
    if (!button) return;
    trigger = button;
    show(true);
    measurement.focus();
  });
  window.addEventListener("focus", sync);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  sync();
  window.dispatchEvent(new Event("ms-cookie-choice"));
})();
