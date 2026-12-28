import { SALE } from "./src/sale.js";

// The dot page cannot call the license server itself, so its export request asks here.
// Only the purchase status is fetched; no conversation text passes through.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "dcp-status" || sender.id !== chrome.runtime.id) return;
  readStatus(message.token).then(sendResponse, () => sendResponse(null));
  return true;
});

async function readStatus(token) {
  const headers = /^[a-f0-9]{64}$/.test(token || "") ? { authorization: `Bearer ${token}` } : {};
  const response = await fetch(`${SALE.statusBase}/api/status`, { headers, credentials: "include", cache: "no-store" });
  return response.json();
}
