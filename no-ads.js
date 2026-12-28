document.addEventListener("DOMContentLoaded", () => {
  const adCloses = document.querySelectorAll(".site-ad-close");
  const dialog = document.getElementById("no-ads-dialog");
  const close = document.getElementById("no-ads-close");
  const later = document.getElementById("no-ads-later");
  const buy = document.getElementById("no-ads-buy");
  if (!dialog) return;

  const openOffer = () => {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else {
      const price = window.illegalChessPricing?.format(0.99, window.illegalChessPricing.country) || "US$0.99";
      window.alert("Lifetime ad-free: " + price + " one-time estimated local price. Secure checkout is coming soon; no payment will be taken yet.");
    }
  };
  const closeOffer = () => {
    if (typeof dialog.close === "function") dialog.close();
  };

  adCloses.forEach(button => {
    button.addEventListener("click", () => {
      const rail = button.closest(".side-ad-rail");
      if (rail) { rail.classList.add("is-closed"); rail.dataset.userClosedAd = "true"; }
      const slot = button.closest(".site-ad-slot");
      if (slot) { slot.hidden = true; slot.dataset.userClosedAd = "true"; }
      openOffer();
    });
  });
  close?.addEventListener("click", closeOffer);
  later?.addEventListener("click", closeOffer);
  buy?.addEventListener("click", () => {
    const status = document.getElementById("no-ads-status");
    if (status) status.textContent = "Secure checkout is not connected yet. No payment has been taken.";
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeOffer();
  });
});