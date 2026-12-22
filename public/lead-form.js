// Lead form (#248). Served as an external file so the CSP does not need inline scripts.
(() => {
  const form = document.querySelector("form[data-endpoint]");
  if (!form) return;
  const button = form.querySelector("button[type=submit]");
  const status = form.querySelector("[role=status]");
  const show = (key) => {
    status.textContent = key ? form.dataset[key] : "";
  };
  let widget;

  // Turnstile is only requested when the visitor gets close to the form.
  const load = () => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () => {
      widget = window.turnstile.render(form.querySelector(".turnstile"), {
        sitekey: form.dataset.sitekey,
        action: "lead",
        language: document.documentElement.lang,
        size: "flexible",
      });
      button.disabled = false;
    };
    script.onerror = () => {
      script.remove();
      show("loaderror");
    };
    document.head.append(script);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      load();
    },
    { rootMargin: "600px" },
  );
  observer.observe(form);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const token = window.turnstile.getResponse(widget);
    if (!token) return show("check");

    const fields = new FormData(form);
    const body = { lang: document.documentElement.lang, news: fields.has("news"), token };
    for (const name of ["name", "email", "org", "type", "message"]) body[name] = fields.get(name);

    button.disabled = true;
    show("sending");
    try {
      const res = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 201) {
        form.reset();
        show("sent");
      } else {
        show(res.status === 400 ? "invalid" : "error");
      }
    } catch {
      show("error");
    } finally {
      // A token can only be used once.
      window.turnstile.reset(widget);
      button.disabled = false;
    }
  });
})();
