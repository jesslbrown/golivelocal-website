(() => {
  const CONTACT_ENDPOINT = "https://golivelocal-contact.jesslb087.workers.dev";
  const FALLBACK_EMAIL = "hello@golivelocal.ca";

  const header = document.querySelector(".hero-nav, .site-header");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const tabs = document.querySelectorAll("[data-tab]");
  const panels = document.querySelectorAll("[data-panel]");
  const activateTab = (id) => {
    tabs.forEach((item) => item.setAttribute("aria-selected", String(item.getAttribute("data-tab") === id)));
    panels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.getAttribute("data-panel") === id);
    });
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.getAttribute("data-tab")));
  });
  document.querySelectorAll("[data-inspect]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      activateTab(card.getAttribute("data-inspect"));
      document.querySelector("#inspect")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll(".accordion-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".accordion-item");
      const open = item.classList.contains("is-open");
      document.querySelectorAll(".accordion-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".accordion-btn")?.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  const planSelect = document.querySelector("#plan");
  const applyPlan = (plan) => {
    if (!planSelect || !plan) return;
    const match = Array.from(planSelect.options).find(
      (option) => option.value.toLowerCase() === plan.toLowerCase()
    );
    if (match) planSelect.value = match.value;
  };

  const params = new URLSearchParams(window.location.search);
  applyPlan(params.get("plan"));

  document.querySelectorAll("[data-plan]").forEach((link) => {
    link.addEventListener("click", () => applyPlan(link.getAttribute("data-plan")));
  });

  const fillPreviewForm = ({ trade, city, business }) => {
    const tradeField = document.querySelector("#trade");
    const cityField = document.querySelector("#city");
    const businessField = document.querySelector("#business");
    if (trade && tradeField) tradeField.value = trade;
    if (city && cityField) cityField.value = city;
    if (business && businessField) businessField.value = business;
  };

  const heroForm = document.querySelector("#hero-start");
  if (heroForm) {
    heroForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(heroForm);
      fillPreviewForm({
        trade: String(data.get("trade") || "").trim(),
        city: String(data.get("city") || "").trim(),
        business: String(data.get("business") || "").trim(),
      });
      document.querySelector("#preview")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector("#email")?.focus();
    });
  }

  const form = document.querySelector("#preview-form");
  if (!form) return;

  const status = document.querySelector("#form-status");
  const submitBtn = form.querySelector("button[type='submit']");

  const setStatus = (type, html) => {
    status.className = `form-status ${type || ""}`.trim();
    status.innerHTML = html;
  };

  const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (String(data.get("company_website") || "").trim()) {
      setStatus("success", "Thanks — your preview request is in.");
      form.reset();
      return;
    }

    const business = String(data.get("business") || "").trim();
    const trade = String(data.get("trade") || "").trim();
    const city = String(data.get("city") || "").trim();
    const current = String(data.get("current") || "").trim();
    const email = String(data.get("email") || "").trim();
    const plan = String(data.get("plan") || "").trim();
    const notes = String(data.get("notes") || "").trim();

    if (!business || !trade || !city || !email) {
      setStatus("error", "Please add your business name, trade, city, and email.");
      return;
    }
    if (!validEmail(email)) {
      setStatus("error", "Please enter a valid email address.");
      return;
    }

    const message = [
      "Free private preview request",
      `Business name: ${business}`,
      `Trade / service: ${trade}`,
      `City: ${city}`,
      `Current website or Google Business Profile: ${current || "Not provided"}`,
      `Preferred plan: ${plan || "Not selected"}`,
      `Notes: ${notes || "None"}`,
    ].join("\n");

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending request…";
    setStatus("", "");

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: business,
          email,
          message,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "Request failed");
      }
      form.reset();
      applyPlan(params.get("plan"));
      setStatus(
        "success",
        "Request received. We’ll send your private preview details to the email you provided."
      );
    } catch (error) {
      const mailto = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(
        "Free preview request"
      )}&body=${encodeURIComponent(message)}`;
      setStatus(
        "error",
        `We couldn’t send the form just now. Email <a href="${mailto}">${FALLBACK_EMAIL}</a> and we’ll pick it up from there.`
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Request Your Free Preview";
    }
  });
})();
