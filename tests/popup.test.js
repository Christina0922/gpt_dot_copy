import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { wirePopup } from "../extension/src/popup-controller.js";

function popupDom() {
  const html = readFileSync(new URL("../extension/popup/popup.html", import.meta.url), "utf8");
  const dom = new JSDOM(html, { url: "chrome-extension://test/popup/popup.html", runScripts: "outside-only" });
  return dom.window.document;
}

function fakeChrome() {
  const calls = [];
  let allowed = false;
  const listeners = [];
  const storage = {
    settings: { enabled: true, language: "auto" }
  };
  return {
    calls,
    permissions: {
      async contains() {
        return allowed;
      },
      async request() {
        calls.push("request");
        allowed = true;
        return true;
      },
      async remove() {
        calls.push("remove");
        allowed = false;
        return true;
      },
      onRemoved: { addListener(fn) { listeners.push(fn); } }
    },
    storage: {
      local: {
        async get() {
          return { settings: storage.settings };
        },
        async set(value) {
          storage.settings = value.settings;
        }
      }
    },
    storageState: storage
  };
}

test("popup has no clipboard permission menu and does not start a payment", async () => {
  const doc = popupDom();
  const chrome = fakeChrome();
  let asked = 0;
  const popup = wirePopup(doc, {
    chrome,
    version: "0.4.0",
    askPage() {
      asked += 1;
      return { ok: true, code: "exported-full" };
    },
    licenseRequest() {
      return { source: "server", entitled: false, state: "not-purchased", productId: "dot-copy-paste-export" };
    }
  });
  await popup.init();
  assert.equal(doc.querySelector("[data-action='allow-clipboard']"), null);
  assert.equal(doc.querySelector("[data-action='revoke-clipboard']"), null);
  assert.equal(doc.querySelector("[data-i18n='clipboardExplain']"), null);
  assert.equal(doc.querySelector("input[type='email']"), null);
  assert.equal(chrome.calls.includes("request"), false);
  assert.equal(chrome.calls.includes("remove"), false);
  assert.equal(doc.querySelector("[data-i18n='exportShort']").textContent, "Scrolls to the top by itself and saves the whole conversation to this computer.");
  assert.equal(doc.querySelector("[data-i18n='proShort']").textContent, "Pro one-time KRW 4,900 · no automatic renewal");
  assert.equal(doc.querySelector("[data-i18n='freeStatus']").textContent, "Free");
  assert.equal(doc.querySelector("details").open, false);
  assert.equal(doc.querySelector("[data-i18n='domUnverified']").textContent, "Copy buttons appear only on a ChatGPT dot conversation page.");
  assert.equal(doc.querySelector("[data-role='version']").textContent, "0.4.0");
  assert.equal(doc.querySelector("[data-action='buy-pro']").disabled, false);
  assert.equal(doc.querySelector("[data-action='buy-pro']").textContent, "Buy Pro for KRW 4,900");
  assert.equal(doc.querySelector("[data-role='purchase-status']").textContent, "");
  assert.equal(doc.querySelector("[data-action='restore-purchase']").getAttribute("href"), "https://dot-copy-paste.vercel.app/restore");
  assert.equal(asked, 0);
  doc.querySelector("[data-action='export']").click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(asked, 0);
  assert.equal(doc.querySelector("[data-role='export-status']").textContent, "This is a Pro feature. Buy Pro once below and use it right away.");
  assert.equal(doc.querySelector("[data-setting='enabled']").checked, true);
  assert.equal(chrome.storageState.settings.enabled, true);
});

test("a missing login session asks for sign-in and does not export", async () => {
  const doc = popupDom();
  const chrome = fakeChrome();
  let asked = 0;
  const popup = wirePopup(doc, {
    chrome,
    version: "0.4.0",
    askPage() {
      asked += 1;
      return { ok: true, code: "exported-full" };
    },
    licenseRequest() {
      return { source: "server", entitled: false, state: "unauthorized" };
    }
  });
  await popup.init();
  assert.equal(doc.querySelector("[data-role='purchase-status']").textContent, "");
  doc.querySelector("[data-action='export']").click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(asked, 0);
});

function buyer(states, saved = {}) {
  const doc = popupDom();
  const chrome = fakeChrome();
  const store = { ...saved };
  chrome.storage.local.get = async (key) => (key === "licenseSession" ? { licenseSession: store.licenseSession } : { settings: {}, licenseSession: store.licenseSession });
  chrome.storage.local.set = async (value) => Object.assign(store, value);
  const opened = [];
  let made = 0;
  let at = 0;
  const popup = wirePopup(doc, {
    chrome,
    version: "0.4.0",
    licenseRequest: async () => ({ source: "server", ...states[Math.min(at++, states.length - 1)] }),
    createSession: async () => {
      made += 1;
      return { accountId: "a".repeat(32), token: "b".repeat(64) };
    },
    openTab: async (url) => opened.push(url)
  });
  return { doc, popup, store, opened, made: () => made, tick: () => new Promise((resolve) => setTimeout(resolve, 5)) };
}

test("Buy Pro opens the purchase page for this browser and keeps an unfinished order's id", async () => {
  const first = buyer([{ state: "unauthorized" }]);
  await first.popup.init();
  first.doc.querySelector("[data-action='buy-pro']").click();
  await first.tick();
  assert.deepEqual(first.opened, [`https://dot-copy-paste.vercel.app/purchase#${"a".repeat(32)}.${"b".repeat(64)}`]);
  assert.equal(first.store.licenseSession.token, "b".repeat(64));

  const saved = { licenseSession: { accountId: "c".repeat(32), token: "d".repeat(64) } };
  const again = buyer([{ state: "not-purchased" }], saved);
  await again.popup.init();
  again.doc.querySelector("[data-action='buy-pro']").click();
  await again.tick();
  assert.equal(again.made(), 0);
  assert.match(again.opened[0], /#c{32}\.d{64}$/);

  const refunded = buyer([{ state: "refunded" }], saved);
  await refunded.popup.init();
  refunded.doc.querySelector("[data-action='buy-pro']").click();
  await refunded.tick();
  assert.equal(refunded.made(), 1);
});

test("a confirmed purchase turns the badge to Pro and closes the buy button", async () => {
  const own = buyer([{ state: "entitled", entitled: true, productId: "dot-copy-paste-export", amount: 4900, currency: "KRW" }]);
  await own.popup.init();
  assert.equal(own.doc.querySelector("[data-role='badge']").textContent, "Pro");
  assert.equal(own.doc.querySelector("[data-action='buy-pro']").disabled, true);
});
