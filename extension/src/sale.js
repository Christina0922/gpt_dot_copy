// Checkout itself opens only while the server's sale switch is on; until then the purchase page says so.
export const PRODUCT_ID = "dot-copy-paste-export";

export const SALE = Object.freeze({
  open: true,
  fullExportVerified: true,
  provider: "paddle",
  apiBase: "https://dot-copy-paste.vercel.app",
  statusBase: "https://dot-copy-paste.vercel.app",
  productId: PRODUCT_ID,
  amount: 4900,
  currency: "KRW",
  interval: "one-time"
});

export function purchasePresentation(sale = SALE) {
  const ready = sale?.open === true && sale.fullExportVerified === true && typeof sale.apiBase === "string" && sale.apiBase !== "";
  if (!ready) return { state: "preparing", labelKey: "salePreparing", disabled: true };
  return { state: "open", labelKey: "buyPro", disabled: false };
}
