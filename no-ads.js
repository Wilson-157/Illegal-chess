document.addEventListener("DOMContentLoaded", () => {
  const adClose = document.getElementById("site-ad-close");
  const dialog = document.getElementById("no-ads-dialog");
  const close = document.getElementById("no-ads-close");
  const later = document.getElementById("no-ads-later");
  const buy = document.getElementById("no-ads-buy");
  if (!adClose || !dialog) return;

  const openOffer = () => {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else window.alert("Lifetime ad-free: US$2.99 one-time. Secure checkout is coming soon; no payment will be taken yet.");
  };
  const closeOffer = () => {
    if (typeof dialog.close === "function") dialog.close();
  };

  adClose.addEventListener("click", openOffer);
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
