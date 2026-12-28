import { readEntitlement, readPurchaseStatus, statusMessageKey } from "./entitlement.js";
import { createTranslator, resolveLanguage } from "./i18n.js";
import { purchasePresentation, SALE } from "./sale.js";
import { loadSettings, normalizeSettings, saveSettings } from "./settings.js";

const EXPORT_CODES = {
  "sale-closed": "salePreparing",
  "not-purchased": "purchaseNone",
  refunded: "purchaseRefunded",
  unavailable: "purchaseUnavailable",
  "not-dot-screen": "notDotPage",
  "no-page": "noPage",
  "bad-format": "badFormat",
  "exported-loaded": "exportedLoaded",
  "exported-full": "exportedFull",
  running: "exportRunning"
};

const LOCKED = new Set(["sale-closed", "not-purchased", "unauthorized"]);

export function wirePopup(doc, { chrome, version, askPage, licenseRequest, createSession, openTab } = {}) {
  const storage = chrome.storage.local;
  const nodes = {
    version: doc.querySelector("[data-role='version']"),
    versionLabel: doc.querySelector("[data-i18n='versionLabel']"),
    enabled: doc.querySelector("[data-setting='enabled']"),
    language: doc.querySelector("[data-setting='language']"),
    exportFormat: doc.querySelector("[data-setting='export-format']"),
    exportButton: doc.querySelector("[data-action='export']"),
    exportStatus: doc.querySelector("[data-role='export-status']"),
    buy: doc.querySelector("[data-action='buy-pro']"),
    purchaseStatus: doc.querySelector("[data-role='purchase-status']")
  };

  let settings = normalizeSettings(null);
  let language = "en";
  let exporting = false;
  let owned = false;

  function t(key) {
    return createTranslator(language)(key);
  }

  function uiLanguage() {
    return chrome.i18n?.getUILanguage?.() || "en";
  }

  function paint() {
    language = resolveLanguage(settings.language, uiLanguage());
    doc.documentElement.lang = language === "ko" ? "ko" : "en";
    const purchase = purchasePresentation();
    nodes.buy.dataset.i18n = owned ? "proOwned" : purchase.labelKey;
    nodes.buy.disabled = owned || purchase.disabled;
    doc.querySelector("[data-role='badge']").dataset.i18n = owned ? "proBadge" : "freeStatus";
    const restore = doc.querySelector("[data-action='restore-purchase']");
    restore.href = SALE.statusBase ? `${SALE.statusBase}/restore` : "";
    for (const node of doc.querySelectorAll("[data-i18n]")) {
      node.textContent = t(node.dataset.i18n);
    }
    nodes.version.textContent = version;
    const origin = typeof SALE.statusBase === "string" ? SALE.statusBase.replace(/\/$/, "") : "";
    for (const link of doc.querySelectorAll("[data-guide]")) {
      link.href = origin ? `${origin}${link.dataset.guide}` : "";
    }
    nodes.enabled.checked = settings.enabled;
    nodes.language.value = language;
    for (const option of nodes.language.options) {
      if (option.value === "ko") option.textContent = t("languageKo");
      if (option.value === "en") option.textContent = t("languageEn");
    }
  }

  function showPurchase(key) {
    nodes.purchaseStatus.textContent = t(key);
  }

  async function showEntitlement({ asked = false } = {}) {
    const entitlement = await readPurchaseStatus({ storage, request: licenseRequest });
    if (owned !== (entitlement.state === "entitled")) {
      owned = !owned;
      paint();
    }
    // Someone who has not bought anything needs no message until they ask.
    const nothing = entitlement.state === "unauthorized" || entitlement.state === "not-purchased";
    if (asked || !nothing) showPurchase(nothing ? "purchaseNone" : statusMessageKey(entitlement, { saleOpen: SALE.open === true }));
    return entitlement;
  }

  nodes.enabled.addEventListener("change", async () => {
    settings = await saveSettings(storage, { ...settings, enabled: nodes.enabled.checked });
    paint();
  });

  nodes.language.addEventListener("change", async () => {
    settings = await saveSettings(storage, { ...settings, language: nodes.language.value, languageChosen: true });
    paint();
    if (nodes.purchaseStatus.textContent) await showEntitlement();
  });

  // The page that takes the payment gets this browser's id, so Pro opens here without a code to copy.
  async function buy() {
    if (nodes.buy.disabled) return;
    nodes.buy.disabled = true;
    try {
      const entitlement = await showEntitlement();
      if (entitlement.state === "entitled") return;
      const stored = (await storage.get("licenseSession"))?.licenseSession;
      let session = entitlement.state === "not-purchased" && stored?.accountId && stored?.token ? stored : null;
      if (!session) {
        session = await createSession?.();
        if (!/^[a-f0-9]{32}$/.test(session?.accountId || "") || !/^[a-f0-9]{64}$/.test(session?.token || "")) throw new Error("session");
        await storage.set({ licenseSession: { accountId: session.accountId, token: session.token } });
      }
      await openTab?.(`${SALE.statusBase}/purchase#${session.accountId}.${session.token}`);
    } catch {
      showPurchase("buyFailed");
    } finally {
      nodes.buy.disabled = owned;
    }
  }

  nodes.buy.addEventListener("click", buy);

  doc.querySelector("[data-action='restore-purchase']").addEventListener("click", (event) => {
    const href = event.currentTarget.getAttribute("href") || "";
    if (href.startsWith("https://")) return;
    event.preventDefault();
    showEntitlement({ asked: true });
  });

  doc.querySelector("[data-action='purchase-status']").addEventListener("click", () => {
    showEntitlement({ asked: true });
  });

  const ask = (message) => (typeof askPage === "function" ? askPage(message) : Promise.resolve({ ok: false, code: "no-page" }));

  function setExporting(running) {
    exporting = running;
    nodes.exportButton.dataset.i18n = running ? "exportStop" : "exportAction";
    nodes.exportButton.textContent = t(nodes.exportButton.dataset.i18n);
  }

  function showExportResult(result) {
    const lines = [t(EXPORT_CODES[result?.code] || "exportFailed")];
    if (result?.ok && result.report) {
      const { total, user, dot, images } = result.report;
      lines.push(t("exportCounts").replace("{total}", total).replace("{user}", user).replace("{dot}", dot));
      if (images > 0) lines.push(t("exportImages").replace("{images}", images));
    }
    nodes.exportStatus.textContent = lines.join("\n");
  }

  // The export runs in the page, so closing the popup does not stop it; reopening picks it up again.
  async function followExport() {
    setExporting(true);
    for (;;) {
      const state = await ask({ type: "dcp-export-state" });
      if (!state?.running) {
        setExporting(false);
        showExportResult(state?.result || state);
        return;
      }
      nodes.exportStatus.textContent = t("exportProgress").replace("{count}", state.count);
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  nodes.exportButton.addEventListener("click", async () => {
    if (exporting) {
      await ask({ type: "dcp-export-stop" });
      return;
    }
    const entitlement = await readEntitlement({ storage, request: licenseRequest });
    if (entitlement.state !== "entitled") {
      nodes.exportStatus.textContent = LOCKED.has(entitlement.state) ? t("exportLocked") : t(statusMessageKey(entitlement));
      return;
    }
    const format = nodes.exportFormat.value === "markdown" ? "markdown" : "txt";
    const started = ask({ type: "dcp-export", format });
    const state = await ask({ type: "dcp-export-state" });
    if (state?.running) await followExport();
    else showExportResult(await started);
  });

  return {
    async init() {
      settings = await loadSettings(storage);
      paint();
      await showEntitlement();
      const entitlement = await readEntitlement({ storage, request: licenseRequest });
      if (entitlement.state !== "entitled") {
        nodes.exportStatus.textContent = LOCKED.has(entitlement.state) ? t("exportLocked") : "";
        return;
      }
      const state = await ask({ type: "dcp-export-state" });
      if (state?.running) await followExport();
      else if (state?.result) showExportResult(state.result);
    }
  };
}
