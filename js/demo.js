(() => {
  const form = document.querySelector("#demo-quote");
  if (!form) return;
  const status = document.querySelector("#demo-status");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = String(new FormData(form).get("name") || "").trim();
    if (!name) {
      status.textContent = "Add a name so this example form can show the confirmation state.";
      return;
    }
    form.reset();
    status.textContent =
      "Example only — this preview does not send a real request. On a live site, this quote would reach the business.";
  });
})();
