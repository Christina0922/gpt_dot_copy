import { createController } from "./controller.js";
import { handleExportRequest, saveTextFile } from "./export-action.js";
import { liveAdapter } from "./live-adapter.js";
import { normalizeSettings, readStoredSettings } from "./settings.js";
import { resolveLanguage } from "./i18n.js";

// When a page is still waiting for the Dot landmarks, a line is logged at each of these times.
const STILL_WAITING_MS = [3000, 10000, 30000];

export function startApp({
  chrome,
  window: view,
  document: doc,
  adapter = liveAdapter,
  clipboard = view.navigator.clipboard,
  build = "dev"
}) {
  let controller = null;
  let settings = normalizeSettings(null);
  let storedSettings = null;
  let generation = 0;
  const version = chrome.runtime?.getManifest?.()?.version || "unknown";

  function log(event, detail) {
    console.info("[Dot Copy Paste]", event, { version, build, ...detail });
  }

  function startController() {
    const result = controller.start();
    if (result.active) {
      const waitedMs = waitStartedAt === null ? 0 : Math.round(now() - waitStartedAt);
      stopWatching();
      waitStartedAt = null;
      console.info("[Dot Copy Paste]", "started", {
        version,
        build,
        reason: result.reason,
        language: resolveLanguage(settings.language, uiLanguage()),
        storedSettings,
        waitedMs
      });
    } else if (result.reason === "dot-landmarks-missing") {
      if (!landmarkObserver) {
        waitStartedAt = now();
        log("waiting", { reason: result.reason, missing: missingLandmarks() });
        watchForDotLandmarks();
      }
    } else {
      stopWatching();
      waitStartedAt = null;
    }
    return result;
  }

  function uiLanguage() {
    return chrome.i18n?.getUILanguage?.() || view.navigator?.language || "en";
  }

  function now() {
    return typeof view.performance?.now === "function" ? view.performance.now() : Date.now();
  }

  function missingLandmarks() {
    try {
      return adapter.detect(doc).missing || [];
    } catch {
      return ["detect-failed"];
    }
  }

  async function restart(reason) {
    // Navigation events can fire back to back; only the newest restart may create a controller.
    const current = ++generation;
    stopWatching();
    controller?.stop(reason);
    controller = null;
    const stored = await readStoredSettings(chrome.storage?.local);
    if (current !== generation) return { active: false, reason: "superseded" };
    storedSettings = stored;
    settings = normalizeSettings(stored);
    if (!settings.enabled) {
      doc.querySelectorAll("[data-dcp-ui]").forEach((node) => node.remove());
      log("stopped", { reason: "disabled" });
      return { active: false, reason: "disabled" };
    }
    controller = createController({
      adapter,
      document: doc,
      window: view,
      clipboard,
      getLanguage: () => resolveLanguage(settings.language, uiLanguage())
    });
    return startController();
  }

  let landmarkObserver = null;
  let landmarkPending = false;
  let waitStartedAt = null;
  let waitTimers = [];

  function stopWatching() {
    landmarkObserver?.disconnect();
    landmarkObserver = null;
    landmarkPending = false;
    waitTimers.forEach((timer) => view.clearTimeout(timer));
    waitTimers = [];
  }

  function watchForDotLandmarks() {
    stopWatching();
    const root = doc.documentElement;
    if (!root || typeof view.MutationObserver !== "function") return;
    landmarkObserver = new view.MutationObserver(() => {
      if (landmarkPending || !landmarkObserver) return;
      landmarkPending = true;
      // Next frame, or a timer when frames do not run (background tab).
      let done = false;
      const check = () => {
        if (done) return;
        done = true;
        view.clearTimeout(timer);
        landmarkPending = false;
        if (!landmarkObserver || !controller || !adapter.detect(doc).active) return;
        startController();
      };
      const timer = view.setTimeout(check, 500);
      if (typeof view.requestAnimationFrame === "function") view.requestAnimationFrame(check);
    });
    // Attributes too: the composer can turn editable after it is inserted, which adds no child nodes.
    landmarkObserver.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["contenteditable", "role", "data-role"]
    });
    // A page that never shows the landmarks stays waiting; these lines say what is still missing.
    waitTimers = STILL_WAITING_MS.map((delay) => view.setTimeout(() => {
      if (!landmarkObserver) return;
      const detection = adapter.detect(doc);
      if (detection.active) {
        startController();
        return;
      }
      log("still-waiting", { reason: detection.reason, missing: detection.missing || [], waitedMs: delay, path: doc.location?.pathname || "" });
    }, delay));
  }

  // One export at a time. It keeps running when the popup closes, and a reopened popup reads this state.
  const exporting = { running: false, stop: false, count: 0, result: null };

  chrome.runtime?.onMessage?.addListener((message, _sender, sendResponse) => {
    if (message?.type === "dcp-export-state") {
      sendResponse({ running: exporting.running, count: exporting.count, result: exporting.result });
      return;
    }
    if (message?.type === "dcp-export-stop") {
      exporting.stop = true;
      sendResponse({});
      return;
    }
    if (message?.type !== "dcp-export") return;
    if (exporting.running) {
      sendResponse({ ok: false, code: "running" });
      return;
    }
    Object.assign(exporting, { running: true, stop: false, count: 0, result: null });
    handleExportRequest({
      doc,
      adapter,
      format: message.format,
      language: resolveLanguage(settings.language, uiLanguage()),
      storage: chrome.storage?.local,
      request: ({ token }) => chrome.runtime.sendMessage({ type: "dcp-status", token }),
      saveFile: (file) => saveTextFile(doc, file),
      onProgress: (count) => {
        exporting.count = count;
      },
      stopped: () => exporting.stop
    }).then((result) => ({ ok: result.ok === true, code: result.code, count: result.count || 0, report: result.report || null }))
      .catch(() => ({ ok: false, code: "unavailable" }))
      .then((result) => {
        exporting.running = false;
        exporting.result = result;
        sendResponse(result);
      });
    return true;
  });

  chrome.storage?.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.settings) return;
    restart("settings");
  });

  if (view.navigation && typeof view.navigation.addEventListener === "function") {
    view.navigation.addEventListener("navigatesuccess", () => restart("navigation"));
  }
  view.addEventListener("popstate", () => restart("navigation"));
  view.addEventListener("pagehide", () => {
    stopWatching();
    controller?.stop("pagehide");
  });

  return restart("load");
}
