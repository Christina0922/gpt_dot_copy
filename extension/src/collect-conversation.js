import { extractMarkdown } from "./extract-markdown.js";
import { extractPlainText } from "./extract-text.js";
import { readConfirmedTime, readConversationTitle } from "./export-conversation.js";

// The page loads older messages while scrolling up and may unload newer ones, so windows are merged by message id.
export function mergeWindow(order, ids) {
  let conflicts = 0;
  let last = -1;
  for (const id of ids) {
    const at = order.indexOf(id);
    if (at === -1) continue;
    if (at < last) conflicts += 1;
    last = Math.max(last, at);
  }
  for (let i = ids.length - 1; i >= 0; i -= 1) {
    if (order.includes(ids[i])) continue;
    const next = ids.slice(i + 1).find((id) => order.includes(id));
    if (next) { order.splice(order.indexOf(next), 0, ids[i]); continue; }
    const prev = ids.slice(0, i).reverse().find((id) => order.includes(id));
    if (prev) { order.splice(order.indexOf(prev) + 1, 0, ids[i]); continue; }
    order.unshift(ids[i]);
  }
  return conflicts;
}
export function findScroller(root) {
  const view = root.ownerDocument.defaultView;
  const scrolls = (el) => /auto|scroll|overlay/.test(view.getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 4;
  for (let el = root; el; el = el.parentElement) if (scrolls(el)) return el;
  for (const el of root.querySelectorAll("*")) if (scrolls(el)) return el;
  return root;
}
function scrollTo(scroller, top) {
  if (typeof scroller.scrollTo === "function") scroller.scrollTo({ top, behavior: "instant" });
  else scroller.scrollTop = Math.max(0, top);
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
export async function collectAll(adapter, doc, { onProgress = () => {}, stopped = () => false, wait = 350, patience = 20 } = {}) {
  if (!adapter.detect(doc).active) return { ok: false, code: "not-dot-screen" };
  const root = adapter.getObserverRoot(doc);
  const scroller = findScroller(root);
  const order = [];
  const found = new Map();
  let conflicts = 0; let duplicateNodes = 0; let gaps = 0;
  const read = ({ final = false } = {}) => {
    const ids = [];
    for (const node of adapter.messagesIn(root)) {
      const id = node.getAttribute("data-message-id");
      if (ids.includes(id)) { duplicateNodes += 1; continue; }
      ids.push(id);
      const body = adapter.getBodyElement(node);
      const item = {
        author: adapter.getAuthor(node) || "unknown",
        state: "complete",
        time: readConfirmedTime(node),
        text: body ? extractPlainText(body) : "",
        markdown: body ? extractMarkdown(body) : "",
        attachmentOmitted: Boolean(node.querySelector("img, video, audio, a[download]"))
      };
      const old = found.get(id);
      if (!old || item.text.length >= old.text.length) found.set(id, item);
    }
    if (!final && order.length && ids.length && !ids.some((id) => order.includes(id))) gaps += 1;
    conflicts += mergeWindow(order, ids);
    onProgress(order.length);
  };
  scrollTo(scroller, scroller.scrollHeight);
  await pause(wait);
  read();
  let still = 0;
  let reachedTop = false;
  while (!stopped()) {
    const before = { top: scroller.scrollTop, height: scroller.scrollHeight, count: order.length };
    scrollTo(scroller, scroller.scrollTop - Math.max(200, scroller.clientHeight * 0.7));
    await pause(wait);
    read();
    const moved = Math.abs(scroller.scrollTop - before.top) > 1 || scroller.scrollHeight !== before.height || order.length !== before.count;
    still = moved ? 0 : still + 1;
    if (still >= patience) { reachedTop = true; break; }
  }
  scrollTo(scroller, scroller.scrollHeight);
  await pause(wait);
  if (reachedTop) read({ final: true });
  const messages = order.map((id) => found.get(id));
  return {
    ok: true, messages, title: readConversationTitle(doc),
    report: {
      total: messages.length,
      user: messages.filter((m) => m.author === "user").length,
      dot: messages.filter((m) => m.author === "dot").length,
      unknown: messages.filter((m) => m.author === "unknown").length,
      empty: messages.filter((m) => !m.text.trim()).length,
      images: messages.filter((m) => m.attachmentOmitted).length,
      duplicateNodes, conflicts, gaps, reachedTop
    }
  };
}
