import assert from "node:assert/strict";
import test from "node:test";
import { createController } from "../extension/src/controller.js";
import { liveAdapter } from "../extension/src/live-adapter.js";
import { createClipboard, loadDom } from "./helpers/dom.js";

const dotHtml = `
  <div data-role="messages-scroll">
    <article data-message-id="u1">
      <div data-markdown-text-style="assistant-message"><p>사용자 문장</p></div>
      <time>1:00 AM</time>
      <button type="button" data-action="reply">Reply</button>
      <button type="button" data-action="toggle-reaction-picker">Choose a reaction</button>
    </article>
    <article data-message-id="d1">
      <div data-markdown-text-style="assistant-message">
        <p>닷 문장</p>
        <pre><code>function hello() {\n  return 1;\n}</code></pre>
      </div>
      <time>1:01 AM</time>
      <button type="button" data-action="toggle-reaction-picker">Choose a reaction</button>
      <button type="button" data-action="reply">Reply</button>
    </article>
    <article data-message-id="img1">
      <button type="button" data-action="open-image">Expand image.png</button>
      <img alt="">
    </article>
  </div>
  <div data-role="composer">
    <div contenteditable="true" role="textbox" aria-label="Message"></div>
    <button type="button" aria-label="Send">Send</button>
  </div>
`;

test("confirmed Dot landmarks activate copy buttons and leave image-only messages alone", async () => {
  const dom = loadDom(dotHtml, "https://chatgpt.com/dots/home");
  const doc = dom.window.document;
  assert.equal(liveAdapter.detect(doc).active, true);
  const controller = createController({
    adapter: liveAdapter,
    document: doc,
    window: dom.window,
    clipboard: createClipboard(),
    getLanguage: () => "ko"
  });
  controller.start();
  assert.equal(doc.querySelectorAll("[data-dcp-copy='text']").length, 2);
  assert.equal(doc.querySelector("[data-message-id='img1'] [data-dcp-copy='text']"), null);
  assert.equal(doc.querySelector("[data-message-id='u1'] [data-dcp-copy='text']").getAttribute("aria-label"), "텍스트로 복사");
  const userSlot = doc.querySelector("[data-message-id='u1'] .dcp-copy-slot");
  assert.equal(userSlot.closest("p"), null);
  assert.equal(doc.querySelector("[data-dcp-paste]"), null);
  const added = doc.createElement("p");
  added.textContent = "이어진 문장";
  doc.querySelector("[data-message-id='u1'] [data-markdown-text-style]").append(added);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(doc.querySelectorAll("[data-message-id='u1'] [data-dcp-copy='text']").length, 1);
});

test("a normal ChatGPT path does not receive Dot buttons", () => {
  const dom = loadDom(`<textarea id="prompt"></textarea><article><p>일반 대화</p></article>`, "https://chatgpt.com/c/abc");
  const controller = createController({
    adapter: liveAdapter,
    document: dom.window.document,
    window: dom.window,
    clipboard: createClipboard(),
    getLanguage: () => "en"
  });
  assert.equal(controller.start().active, false);
  assert.equal(dom.window.document.querySelector("[data-dcp-ui]"), null);
  assert.equal(dom.window.document.getElementById("prompt").value, "");
});
