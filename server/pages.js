const STYLE = `
:root{--ink:#17202b;--muted:#51606f;--line:#dbe2ea;--blue:#1f57c8;--soft:#eef3fc;--bubble:#7499c9}
*{box-sizing:border-box}
body{margin:0;font:16px/1.7 "Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:var(--ink);background:#fff;word-break:keep-all;overflow-wrap:break-word}
a{color:var(--blue)}
.wrap{max-width:60rem;margin:0 auto;padding:0 1.25rem}
.top{border-bottom:1px solid var(--line)}
.top .wrap{display:flex;flex-wrap:wrap;gap:.4rem 1.25rem;align-items:center;padding-top:.9rem;padding-bottom:.9rem}
.brand{font-weight:700;color:var(--ink);text-decoration:none;margin-right:auto}
.top nav,.foot nav{display:flex;flex-wrap:wrap;gap:.3rem 1.1rem}
.lang{font:inherit;font-size:.9rem;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:6px;padding:.3rem .7rem;cursor:pointer}
main{padding:2.5rem 0 4rem}
h1{font-size:clamp(1.7rem,4.5vw,2.5rem);line-height:1.28;margin:0 0 1rem;letter-spacing:-.015em}
h2{font-size:1.25rem;margin:2.4rem 0 .6rem}
p,ul{margin:0 0 1rem}ul{padding-left:1.2rem}
.text{max-width:42rem}.note{color:var(--muted)}
.hero{display:grid;grid-template-columns:1.05fr 1fr;gap:3rem;align-items:center}
.chat{border:1px solid var(--line);border-radius:14px;padding:1.4rem;display:grid;gap:1rem;font-size:.95rem}
.line{display:flex;align-items:center;gap:.6rem}.line.me{flex-direction:row-reverse}
.say{background:#eef0f2;border-radius:16px;padding:.55rem .95rem}.me .say{background:var(--bubble);color:#10203a}
.icons{display:flex;gap:.5rem;color:#5d6874}
.file{border-top:1px solid var(--line);padding-top:1rem;font:13px/1.6 ui-monospace,Consolas,"Malgun Gothic",monospace;color:var(--muted);white-space:pre-line}
.plans{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-radius:14px;margin:1.5rem 0}
.plans>div{padding:1.5rem}.plans>div+div{border-left:1px solid var(--line);background:var(--soft);border-radius:0 13px 13px 0}
.plans h2{margin-top:0}.amount{font-size:1.9rem;font-weight:700;line-height:1.3;margin:0 0 .8rem}
.button,button[type=submit],button[type=button]:not(.lang){display:inline-block;font:inherit;font-weight:600;background:var(--blue);color:#fff;border:0;border-radius:8px;padding:.65rem 1.2rem;text-decoration:none;cursor:pointer}
button:disabled{background:#dfe5ec!important;color:#4c5966!important;cursor:default!important}
input[type=email]{font:inherit;padding:.6rem .8rem;border:1px solid #aab6c3;border-radius:8px;margin:0 .5rem .5rem 0}
:focus-visible{outline:3px solid #8fb2f5;outline-offset:2px}
.foot{border-top:1px solid var(--line);padding:1.6rem 0 2.5rem;color:var(--muted);font-size:.92rem}
html[data-lang=ko] .en,html[data-lang=en] .ko{display:none}
@media(max-width:46rem){.hero,.plans{grid-template-columns:1fr;gap:2rem}.plans{gap:0}.plans>div+div{border-left:0;border-top:1px solid var(--line);border-radius:0 0 13px 13px}}
`;

const EMAIL = "connect.geniusbrain@gmail.com";
const STORE = "https://chromewebstore.google.com/detail/dot-copy-paste/ndpennnmcicncopijfkmplbmkndkcdej";
const UPDATED = { ko: "2026년 12월 28일", en: "December 28, 2026" };

export function renderPage({ path = "/", sandbox = null, live = null } = {}) {
  const pages = {
    "/": homePage(),
    "/price": pricePage(live),
    "/purchase": purchasePage(live),
    "/success": successPage(),
    "/failure": failurePage(),
    "/restore": restorePage(),
    "/restore/open": restoreOpenPage(),
    "/restore/done": restoreDonePage(),
    "/privacy": privacyPage(),
    "/terms": termsPage(),
    "/refund": refundPage(),
    "/sandbox": sandboxPage(sandbox)
  };
  return pages[path] || missingPage();
}

// Both languages are in the page; the script shows the browser's language and the button switches it.
function documentPage(title, body) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="Dot Copy Paste copies ChatGPT dot messages and saves a whole dot conversation to your computer."><style>${STYLE}</style>
<script>(function(){var l=/^ko/i.test(navigator.language||"")?"ko":"en";try{l=localStorage.getItem("dcp_lang")||l}catch(e){}document.documentElement.dataset.lang=l;document.documentElement.lang=l})()</script></head><body>
<header class="top"><div class="wrap"><a class="brand" href="/">Dot Copy Paste</a>
<nav>${link("/price", "가격", "Pricing")}${link("/terms", "이용약관", "Terms")}${link("/refund", "환불", "Refunds")}${link("/privacy", "개인정보", "Privacy")}</nav>
<button class="lang" type="button" onclick="var h=document.documentElement,l=h.dataset.lang==='ko'?'en':'ko';h.dataset.lang=l;h.lang=l;try{localStorage.setItem('dcp_lang',l)}catch(e){}"><span class="ko" lang="en">English</span><span class="en" lang="ko">한국어</span></button></div></header>
<main><div class="wrap">${body}</div></main>
<footer class="foot"><div class="wrap">${both("<p>Dot Copy Paste는 지니어스 브레인(Genius Brain)이 만들고 운영합니다. OpenAI나 Google의 공식 제품이 아닙니다.</p>", "<p>Dot Copy Paste is made and operated by Genius Brain (지니어스 브레인). It is not an official OpenAI or Google product.</p>")}
<nav>${link("/price", "가격", "Pricing")}${link("/terms", "이용약관", "Terms and Conditions")}${link("/refund", "환불 정책", "Refund Policy")}${link("/privacy", "개인정보처리방침", "Privacy Policy")}${link("/restore", "구매 복원", "Restore a purchase")}<a href="mailto:${EMAIL}">${EMAIL}</a></nav></div></footer></body></html>`;
}

function link(href, ko, en) {
  return `<a href="${href}"><span class="ko">${ko}</span><span class="en">${en}</span></a>`;
}

function both(ko, en) {
  return `<div class="ko" lang="ko">${ko}</div><div class="en" lang="en">${en}</div>`;
}

const COPY_ICONS = `<span class="icons" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M9.5 1.5H3A1.5 1.5 0 0 0 1.5 3v6.5"/><rect x="4" y="4" width="10.5" height="10.5" rx="1.5"/></svg><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M9.5 1.5H3A1.5 1.5 0 0 0 1.5 3v6.5"/><rect x="4" y="4" width="10.5" height="10.5" rx="1.5"/><path stroke-width="1.1" d="M5.9 11.9V7.1l1.5 2.3 1.5-2.3v4.8M10.3 7.1v4.8h.7a1.6 2.4 0 0 0 0-4.8z"/></svg></span>`;

function example(question, answer, file) {
  return `<div class="chat"><div class="line me"><span class="say">${question}</span>${COPY_ICONS}</div><div class="line"><span class="say">${answer}</span>${COPY_ICONS}</div><div class="file">${file}</div></div>`;
}

function homePage() {
  return documentPage("Dot Copy Paste", both(`
    <div class="hero"><div>
      <h1>ChatGPT 닷과 나눈 대화를 복사하고, 통째로 저장하세요</h1>
      <p>Dot Copy Paste는 ChatGPT 닷 대화 화면에서 쓰는 크롬 확장 프로그램입니다. 메시지 복사는 무료이고, 대화 전체를 파일로 저장하는 기능은 4,900원 한 번 결제로 씁니다.</p>
      <p><a class="button" href="/price">가격 보기</a></p>
      <p class="note"><a href="${STORE}">Chrome 웹 스토어에서 무료로 설치</a></p>
    </div>${example("회의 내용 정리해 줘", "세 가지로 정리했어요.", "1. 사용자\n시간: 2026년 12월 28일 오전 9:35\n회의 내용 정리해 줘\n\n2. 닷\n세 가지로 정리했어요.")}</div>
    <div class="text"><h2>무료로 되는 것</h2><p>메시지를 글자 그대로 또는 마크다운으로 복사합니다. 목록, 표, 코드 모양이 유지됩니다.</p>
    <h2>Pro로 되는 것</h2><p>대화 맨 위까지 자동으로 올라가며 메시지를 모아 TXT나 마크다운 파일 하나로 저장합니다. 누가 언제 쓴 글인지 함께 적힙니다. 사진과 첨부파일은 저장하지 않고, 있던 자리만 표시합니다.</p>
    <h2>대화는 컴퓨터 밖으로 나가지 않습니다</h2><p>복사와 저장은 사용자의 브라우저 안에서 이루어집니다. 대화 내용은 저희 서버로 보내지 않습니다.</p></div>`, `
    <div class="hero"><div>
      <h1>Copy your ChatGPT dot messages, and save the whole conversation</h1>
      <p>Dot Copy Paste is a Chrome extension for ChatGPT dot conversations. Copying messages is free. Saving a whole conversation to a file is a one-time purchase of KRW 4,900.</p>
      <p><a class="button" href="/price">See pricing</a></p>
      <p class="note"><a href="${STORE}">Install free from the Chrome Web Store</a></p>
    </div>${example("Sum up the meeting notes", "Here are the three main points.", "1. User\nTime: December 28, 2026 at 9:35 AM\nSum up the meeting notes\n\n2. Dot\nHere are the three main points.")}</div>
    <div class="text"><h2>What is free</h2><p>Copy any message as plain text or Markdown. Lists, tables, and code keep their shape.</p>
    <h2>What Pro adds</h2><p>Pro scrolls to the top of the conversation by itself, collects the messages, and saves them as one TXT or Markdown file with the author and time of each message. Pictures and attachments are not saved; the file marks where they were.</p>
    <h2>Your conversation stays on your computer</h2><p>Copying and saving happen inside your browser. Conversation text is not sent to our server.</p></div>`));
}

function pricePage(live) {
  return documentPage("Dot Copy Paste 가격 · Pricing", both(`
    <h1>가격</h1>
    <div class="plans"><div><h2>무료</h2><p class="amount">0원</p><ul><li>메시지를 텍스트로 복사</li><li>메시지를 마크다운으로 복사</li><li>한국어와 영어 지원</li></ul><p><a href="${STORE}">Chrome 웹 스토어에서 설치</a></p></div>
    <div><h2>Pro</h2><p class="amount">4,900원</p><ul><li>무료 기능 전부</li><li>대화 전체 내보내기 (TXT, 마크다운)</li><li>메시지마다 작성자와 시간 표시</li></ul><p>한 번만 결제합니다. 월 구독과 자동 갱신은 없습니다.</p>${live ? `<p><a class="button" href="/purchase">Pro 구매</a></p>` : `<p><button type="button" disabled>판매 준비 중</button></p>`}</div></div>
    <div class="text">${live ? "" : "<p>결제 창은 아직 열리지 않았습니다. 지금은 이 페이지에서 결제가 시작되지 않습니다.</p>"}
    <p>결제와 영수증은 공식 재판매사인 Paddle이 처리합니다. 결제가 확인되면 그 브라우저의 확장 프로그램에서 Pro가 바로 열립니다. 구매일부터 14일 안에는 이유와 상관없이 <a href="/refund">환불</a>받을 수 있습니다.</p></div>`, `
    <h1>Pricing</h1>
    <div class="plans"><div><h2>Free</h2><p class="amount">KRW 0</p><ul><li>Copy a message as plain text</li><li>Copy a message as Markdown</li><li>English and Korean</li></ul><p><a href="${STORE}">Install from the Chrome Web Store</a></p></div>
    <div><h2>Pro</h2><p class="amount">KRW 4,900</p><ul><li>Everything in Free</li><li>Export a whole conversation (TXT or Markdown)</li><li>Author and time on every message</li></ul><p>Pay once. There is no subscription and no automatic renewal.</p>${live ? `<p><a class="button" href="/purchase">Buy Pro</a></p>` : `<p><button type="button" disabled>Sale in preparation</button></p>`}</div></div>
    <div class="text">${live ? "" : "<p>Checkout is not open yet, so this page does not start a payment now.</p>"}
    <p>Payment and receipts are handled by Paddle, our online reseller. Pro unlocks in that browser's extension as soon as the payment is confirmed. You can get a <a href="/refund">refund</a> for any reason within 14 days of purchase.</p></div>`));
}

function purchasePage(live) {
  if (!live) {
    return documentPage("구매 · Buy Pro", `<div class="text">${both(`
      <h1>Pro 구매</h1><p>대화 전체 내보내기, 한 번 결제 4,900원입니다.</p><p><strong>판매 준비 중</strong>입니다. 지금은 결제가 시작되지 않습니다.</p><p><button type="button" disabled>판매 준비 중</button></p>`, `
      <h1>Buy Pro</h1><p>Whole-conversation export, a one-time payment of KRW 4,900.</p><p>The sale is <strong>in preparation</strong>. No payment starts now.</p><p><button type="button" disabled>Sale in preparation</button></p>`)}</div>`);
  }
  return documentPage("구매 · Buy Pro", `<div class="text">${both(`
    <h1>Pro 구매</h1><p>ChatGPT 닷 대화 전체를 TXT나 마크다운 파일로 저장합니다. 4,900원을 한 번만 결제하고, 월 구독은 없습니다.</p>`, `
    <h1>Buy Pro</h1><p>Save a whole ChatGPT dot conversation as a TXT or Markdown file. Pay KRW 4,900 once, with no subscription.</p>`)}
    <form id="buy" hidden>
      <p><label for="buy-email">${span("결제할 이메일", "Your email")}</label><br><input id="buy-email" type="email" autocomplete="email" required maxlength="254"></p>
      ${both("<p class=\"note\">다른 컴퓨터에서 Pro를 복원할 때 이 이메일을 씁니다.</p>", "<p class=\"note\">You will use this email to restore Pro on another computer.</p>")}
      <p><button type="submit" id="buy-button">${span("4,900원 결제하기", "Pay KRW 4,900")}</button></p>
      ${both(`<p class="note">결제하면 <a href="/terms">이용약관</a>과 <a href="/refund">환불 정책</a>에 동의하는 것으로 봅니다. 14일 안에는 이유와 상관없이 환불됩니다. 원화가 아닌 돈으로 결제하면 결제 창에 표시된 금액이 청구됩니다.</p>`, `<p class="note">By paying you agree to the <a href="/terms">Terms</a> and <a href="/refund">Refund Policy</a>. You can get a refund for any reason within 14 days. If you pay in another currency, you are charged the amount shown at checkout.</p>`)}
    </form>
    <div id="state" role="status">
      <div data-state="install" hidden>${both(`<p>Pro는 컴퓨터의 크롬에서 <a href="${STORE}">Dot Copy Paste 확장 프로그램</a>과 함께 씁니다. 확장 프로그램을 설치한 이 브라우저에서 결제해 주세요. 결제하면 바로 Pro가 열립니다.</p>`, `<p>Pro works with the <a href="${STORE}">Dot Copy Paste extension</a> in Chrome on a computer. Pay in the browser where the extension is installed, and Pro opens there right away.</p>`)}</div>
      <div data-state="waiting" hidden>${both("<p><strong>결제를 확인하고 있습니다.</strong> 보통 1분 안에 끝납니다. 이 창을 그대로 두세요.</p>", "<p><strong>Confirming your payment.</strong> This usually takes less than a minute. Keep this page open.</p>")}</div>
      <div data-state="done" hidden>${both("<p><strong>Pro가 열렸습니다.</strong> 닷 대화 화면으로 돌아가 확장 프로그램에서 <strong>대화 내보내기</strong>를 누르세요.</p>", "<p><strong>Pro is ready.</strong> Go back to your dot conversation and press <strong>Export conversation</strong> in the extension.</p>")}</div>
      <div data-state="late" hidden>${both(`<p>결제는 접수됐지만 확인이 늦어지고 있습니다. 다시 결제하지 마시고, 잠시 뒤 확장 프로그램에서 <strong>구매 상태 확인</strong>을 눌러 주세요. 계속 안 되면 ${EMAIL} 으로 알려 주세요.</p>`, `<p>Your payment went through, but confirmation is taking longer than usual. Do not pay again. Press <strong>Check purchase status</strong> in the extension a little later. If it still does not work, write to ${EMAIL}.</p>`)}</div>
      <div data-state="problem" hidden>${both("<p>결제 창을 열지 못했습니다. 잠시 뒤 확장 프로그램에서 <strong>Pro 구매</strong>를 다시 눌러 주세요.</p>", "<p>Checkout could not open. Press <strong>Buy Pro</strong> in the extension again in a moment.</p>")}</div>
    </div></div>
    <script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>
    <script>(function(){
      var form=document.getElementById("buy"),button=document.getElementById("buy-button"),paid=false;
      var found=/^#([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(location.hash);
      if(found){try{sessionStorage.setItem("dcp_buy",location.hash)}catch(e){}history.replaceState(null,"",location.pathname)}
      else{try{found=/^#([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(sessionStorage.getItem("dcp_buy")||"")}catch(e){}}
      function show(name){document.querySelectorAll("[data-state]").forEach(function(n){n.hidden=n.dataset.state!==name});form.hidden=name!=="form"&&name!=="install"}
      function status(){return fetch("/api/status",{headers:found?{authorization:"Bearer "+found[2]}:{},cache:"no-store"}).then(function(r){return r.json()})}
      function wait(left){status().catch(function(){return{}}).then(function(b){if(b.entitled===true){show("done");return}if(left<=0){show("late");return}setTimeout(function(){wait(left-1)},3000)})}
      if(typeof Paddle==="undefined"){show("problem");return}
      Paddle.Initialize({token:${JSON.stringify(live.clientToken)},eventCallback:function(event){
        if(!event)return;
        if(event.name==="checkout.completed"&&!paid){paid=true;show("waiting");wait(40)}
        if(event.name==="checkout.closed"){button.disabled=false;if(paid)return}
      }});
      status().then(function(b){show(b.entitled===true?"done":!found?"install":b.state==="not-purchased"?"form":"problem")}).catch(function(){show("problem")});
      form.addEventListener("submit",function(event){
        event.preventDefault();
        if(button.disabled||paid)return;
        button.disabled=true;
        var email=document.getElementById("buy-email").value.trim().toLowerCase();
        var ready=found?Promise.resolve():fetch("/api/session",{method:"POST",body:"web=1"}).then(function(r){return r.json()}).then(function(s){if(!s.accountId||!s.token)throw new Error("session");found=["",s.accountId,s.token];try{sessionStorage.setItem("dcp_buy","#"+s.accountId+"."+s.token)}catch(e){}});
        ready.then(function(){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(email))}).then(function(raw){
          var hash=Array.from(new Uint8Array(raw)).map(function(b){return b.toString(16).padStart(2,"0")}).join("");
          Paddle.Checkout.open({items:[{priceId:${JSON.stringify(live.priceId)},quantity:1}],customer:{email:email},customData:{accountId:found[1],emailHash:hash},settings:{displayMode:"overlay",allowLogout:false,locale:document.documentElement.dataset.lang}});
        }).catch(function(){button.disabled=false;show("problem")});
      });
    })()</script>`);
}

function span(ko, en) {
  return `<span class="ko">${ko}</span><span class="en">${en}</span>`;
}

function successPage() {
  return documentPage("결제 화면이 끝났습니다", `
    <h1>결제 화면이 끝났습니다</h1>
    <p>이 화면은 Pro를 활성화하지 않습니다. 구매 권한은 서명된 결제 알림을 서버가 확인한 뒤에만 기록됩니다.</p>
    <p>결제에 실패했거나 취소된 경우에는 권한이 생기지 않습니다.</p>
    <p><a href="/restore">구매 상태 복원</a></p>`);
}

function failurePage() {
  return documentPage("결제가 완료되지 않았습니다", `
    <h1>결제가 완료되지 않았습니다</h1>
    <p>실패한 결제나 취소된 결제는 구매 권한을 만들지 않습니다. 이 화면도 권한을 만들지 않습니다.</p>
    <p><a href="/purchase">구매 안내</a></p>`);
}

function restorePage() {
  return documentPage("구매 복원", `
    <h1>구매 복원</h1>
    <p>결제에 사용한 이메일로 일회용 링크를 보냅니다. 링크는 15분 동안 한 번만 사용할 수 있습니다. 이메일을 입력하거나 로그인하는 것만으로 권한이 생기지 않습니다.</p>
    <p>같은 주소로 짧은 시간에 여러 번 요청하면 잠시 멈춥니다. 그 경우에는 메일을 보내지 않습니다.</p>
    <form method="post" action="/api/restore">
      <label>이메일 <input name="email" type="email" autocomplete="email" required maxlength="254"></label>
      <button type="submit">복원 링크 요청</button>
    </form>
    <p id="restore-result"></p>`);
}

function restoreOpenPage() {
  return documentPage("구매 복원 확인", `
    <h1>구매 복원 확인</h1>
    <p>이 페이지를 연 것만으로는 로그인되지 않습니다. 메일 보안 검사가 링크를 미리 열어도 링크는 그대로 남습니다.</p>
    <p>Opening this page does not sign you in. A mail security check that previews the link does not use it.</p>
    <form method="post" action="/api/consume">
      <input id="restore-token" name="token" type="hidden" value="">
      <button type="submit">이 브라우저에서 확인 · Confirm in this browser</button>
    </form>
    <p id="restore-open-state">링크가 없으면 확인할 수 없습니다. The link is missing.</p>
    <script>
      const field = document.querySelector("#restore-token");
      const state = document.querySelector("#restore-open-state");
      const hash = location.hash.startsWith("#") ? location.hash.slice(1) : "";
      const query = new URLSearchParams(location.search).get("token") || "";
      const token = /^[a-f0-9]{64}$/.test(hash) ? hash : (/^[a-f0-9]{64}$/.test(query) ? query : "");
      if (token) {
        field.value = token;
        state.textContent = "확인 버튼을 누르면 이 브라우저에서 구매 기록을 조회합니다. Press confirm to check the purchase in this browser.";
      }
      if (location.hash || location.search) history.replaceState(null, "", location.pathname);
    </script>`);
}

function restoreDonePage() {
  return documentPage("복원 링크를 확인했습니다", `
    <h1>이 브라우저에서 구매 기록을 확인합니다</h1>
    <p>링크 확인은 새 결제를 만들지 않습니다. 이미 서버에 기록된 구매만 이 브라우저의 확장프로그램이 조회할 수 있습니다.</p>
    <p>닷 대화 화면에서 확장프로그램을 열면 구매한 기능을 쓸 수 있습니다. Open the extension on your dot conversation to use what you bought.</p>`);
}

function privacyPage() {
  return documentPage("개인정보처리방침 · Privacy Policy", `<div class="text">${both(`
    <h1>개인정보처리방침</h1><p class="note">시행일: ${UPDATED.ko}</p>
    <p>Dot Copy Paste를 운영하는 지니어스 브레인(Genius Brain, 대한민국 개인사업자)이 개인정보를 어떻게 다루는지 설명합니다. 개인정보 처리 책임은 지니어스 브레인에 있습니다.</p>
    <h2>수집하지 않는 것</h2><p>확장프로그램은 대화 내용, 클립보드, 첨부파일을 서버로 보내지 않습니다. 복사와 파일 저장은 사용자의 브라우저 안에서 끝납니다. 광고나 방문 분석 도구를 쓰지 않습니다.</p>
    <h2>브라우저 안에서만 다루는 것</h2><p>복사나 내보내기를 누르면 확장프로그램이 열려 있는 닷 대화의 글을 읽어 클립보드나 파일에 넣습니다. 켜기와 언어 설정, 구매를 확인하는 토큰은 이 브라우저에 저장합니다. 구매를 확인할 때는 이 토큰만 서버로 보냅니다.</p><h2>구매할 때 저장하는 것과 이유</h2><ul><li>결제 이메일의 해시, 계정 식별자, 주문 번호, 결제 알림 번호, 상품, 금액, 통화, 권한 상태: 구매를 확인하고 복원하며 환불을 반영하기 위해 (계약 이행)</li><li>로그인 토큰의 해시와 만료 시각: 구매한 브라우저를 알아보기 위해 (계약 이행)</li><li>짧게 보관하는 요청 횟수 기록: 복원 요청 남용을 막기 위해 (정당한 이익)</li></ul>
    <p>이메일 원문은 구매 기록에 저장하지 않습니다. 구매 복원을 요청하면 링크를 보내는 데에만 사용합니다. 카드 정보는 Paddle이 직접 받으며 저희는 보거나 저장하지 않습니다.</p>
    <h2>함께 처리하는 곳</h2><ul><li>Paddle: 결제, 세금, 영수증, 환불 (판매 책임자, Merchant of Record)</li><li>서버와 데이터베이스, 복원 메일 발송을 맡은 업체</li><li>법에 따라 요구받은 경우의 관계 기관</li></ul><p>이 업체들의 서버는 대한민국 밖에 있을 수 있습니다. 개인정보를 팔거나 광고에 쓰지 않습니다.</p>
    <h2>보관 기간</h2><p>구매하지 않은 브라우저의 기록은 30일 뒤, 구매한 브라우저의 로그인은 마지막으로 확인한 날부터 1년 뒤 만료됩니다. 구매 기록은 구매를 확인하고 복원해 드리는 동안 보관하며, 삭제를 요청하면 법에 따라 보관해야 하는 기록을 빼고 지웁니다.</p>
    <h2>쿠키</h2><p>이 사이트에서 결제하거나 구매 복원 링크를 확인하면 로그인을 유지하는 필수 쿠키 하나를 최대 1년 동안 씁니다. 언어 선택은 이 브라우저에만 저장합니다.</p>
    <h2>안전 조치</h2><p>모든 통신은 암호화된 연결을 쓰고, 이메일과 토큰은 원문 대신 해시로 저장합니다.</p>
    <h2>요청할 수 있는 것</h2><p>자신의 개인정보를 열람, 정정, 삭제하거나 처리 중지를 요청할 수 있습니다. 해당하는 법에 따라 처리 제한, 이동, 이의 제기와 감독 기관 신고도 할 수 있습니다. ${EMAIL} 으로 요청하면 한 달 안에 답합니다.</p>`, `
    <h1>Privacy Policy</h1><p class="note">Effective ${UPDATED.en}</p>
    <p>This policy explains how Genius Brain (지니어스 브레인), a sole proprietorship in the Republic of Korea that operates Dot Copy Paste, handles personal data. Genius Brain is the data controller.</p>
    <h2>What we do not collect</h2><p>The extension does not send conversation text, clipboard contents, or attachments to a server. Copying and saving finish inside your browser. We use no advertising or visitor analytics tools.</p>
    <h2>What stays in your browser</h2><p>When you press copy or export, the extension reads the open dot conversation and puts the text on the clipboard or in a file. The on/off and language settings, and a token that confirms your purchase, are stored in this browser. Only that token is sent to our server when the extension checks a purchase. The extension uses data only for these features and follows the Chrome Web Store User Data Policy, including the Limited Use requirements.</p><h2>What we store for a purchase, and why</h2><ul><li>A hash of the payment email, an account ID, the order number, the payment notice ID, the product, amount, currency, and access status: to confirm and restore the purchase and apply refunds (performance of a contract)</li><li>A hash of the sign-in token and its expiry time: to recognize the browser that made the purchase (performance of a contract)</li><li>A short-lived request counter: to prevent abuse of restore requests (legitimate interest)</li></ul>
    <p>The email address itself is not kept in the purchase record. When you ask to restore a purchase, it is used only to send the link. Paddle collects card details directly; we never see or store them.</p>
    <h2>Who processes data with us</h2><ul><li>Paddle: payment, tax, receipts, and refunds, as Merchant of Record</li><li>Providers that run our server and database and deliver restore emails</li><li>Authorities, where the law requires it</li></ul><p>These providers may use servers outside your country. We do not sell personal data or use it for advertising.</p>
    <h2>How long we keep it</h2><p>The record of a browser without a purchase expires after 30 days. A purchased browser stays signed in for one year after its last check. Purchase records are kept while we need them to confirm and restore your purchase. If you ask us to delete them, we do so except for records the law requires us to keep.</p>
    <h2>Cookies</h2><p>Paying on this website or confirming a restore link sets one necessary cookie that keeps you signed in for up to one year. Your language choice is stored only in this browser.</p>
    <h2>Security</h2><p>Connections are encrypted, and emails and tokens are stored as hashes instead of plain text.</p>
    <h2>Your rights</h2><p>You can ask to access, correct, or delete your data, or to stop its processing. Depending on the law that applies to you, you can also ask for restriction or portability, object, withdraw consent, and complain to a supervisory authority. Write to ${EMAIL} and we will answer within one month.</p>`)}</div>`);
}

function termsPage() {
  return documentPage("이용약관 · Terms and Conditions", `<div class="text">${both(`
    <h1>이용약관</h1><p class="note">시행일: ${UPDATED.ko}</p>
    <p>이 약관은 Dot Copy Paste를 운영하는 지니어스 브레인(Genius Brain, 대한민국 개인사업자)과 사용자 사이의 약속입니다. 확장프로그램이나 이 사이트를 계속 이용하면 약관에 동의한 것으로 봅니다.</p>
    <h2>제품</h2><p>Dot Copy Paste는 ChatGPT 닷 대화 화면에서 메시지를 복사하고, Pro에서는 대화를 파일로 저장하는 크롬 확장프로그램입니다. OpenAI나 Google이 만들거나 보증한 제품이 아닙니다. 복사는 무료이고, Pro는 일회성 4,900원입니다. 이후에 나올 모든 기능이 Pro에 포함된다고 약속하지는 않습니다.</p>
    <h2>결제</h2><p>주문은 온라인 재판매사 Paddle.com이 처리합니다. Paddle.com은 모든 주문의 판매 책임자(Merchant of Record)이며, 결제 문의와 환불을 처리합니다. 결제, 세금, 환불에는 <a href="https://www.paddle.com/legal/checkout-buyer-terms">Paddle 구매자 약관</a>이 함께 적용됩니다. 월 구독과 자동 갱신은 없습니다.</p>
    <h2>환불</h2><p>구매일부터 14일 안에는 이유와 상관없이 환불받을 수 있습니다. 방법은 <a href="/refund">환불 정책</a>에 있습니다.</p>
    <h2>하면 안 되는 일</h2><ul><li>법을 어기거나 사기, 스팸에 이용하는 일</li><li>다른 사람의 저작권이나 개인정보를 침해하는 일</li><li>악성 코드 유포, 취약점 탐색, 무단 수집처럼 서비스의 보안을 해치는 일</li></ul><p>ChatGPT의 이용 조건을 지키고, 저장한 대화를 알맞게 쓰는 책임은 사용자에게 있습니다.</p>
    <h2>권리</h2><p>확장프로그램과 이 사이트의 권리는 지니어스 브레인에 있습니다. 사용자의 대화는 사용자의 것이며, 저희는 권리를 주장하지 않습니다.</p>
    <h2>서비스 상태</h2><p>항상 중단이나 오류 없이 작동한다고 보장하지는 않습니다. ChatGPT 화면이 바뀌면 고칠 때까지 일부 기능이 멈출 수 있습니다. 대화 전체를 모았는지 확인하지 못하면 저장한 파일과 화면에 그 사실을 알립니다.</p>
    <h2>이용 중지</h2><p>약관을 심하게 또는 반복해서 어기거나, 대금을 내지 않거나, 보안 위험이나 부정 결제가 확인되면 Pro 이용을 중지할 수 있습니다.</p>
    <h2>책임의 범위</h2><p>법이 허용하는 범위에서, 지니어스 브레인은 제품 이용으로 생긴 간접 손해를 책임지지 않습니다. 법으로 보장된 소비자의 권리는 이 약관으로 줄어들지 않습니다.</p>
    <h2>문의</h2><p>${EMAIL}</p>`, `
    <h1>Terms and Conditions</h1><p class="note">Effective ${UPDATED.en}</p>
    <p>These terms are an agreement between you and Genius Brain (지니어스 브레인), a sole proprietorship in the Republic of Korea that operates Dot Copy Paste. By continuing to use the extension or this website, you agree to these terms.</p>
    <h2>The product</h2><p>Dot Copy Paste is a Chrome extension that copies messages in ChatGPT dot conversations and, with Pro, saves a conversation to a file. It is not made or endorsed by OpenAI or Google. Copying is free. Pro is a one-time purchase of KRW 4,900. We do not promise that every later feature will be part of Pro.</p>
    <h2>Payment</h2><p>Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle answers payment questions and handles refunds. The <a href="https://www.paddle.com/legal/checkout-buyer-terms">Paddle buyer terms</a> also apply to payment, tax, and refunds. There is no subscription and no automatic renewal.</p>
    <h2>Refunds</h2><p>You can get a refund for any reason within 14 days of purchase. The <a href="/refund">Refund Policy</a> explains how.</p>
    <h2>What is not allowed</h2><ul><li>Unlawful use, fraud, or spam</li><li>Infringing another person's intellectual property or privacy</li><li>Interfering with security, including spreading malware, probing for weaknesses, or scraping</li></ul><p>You are responsible for following ChatGPT's own terms and for how you use the conversations you save.</p>
    <h2>Ownership</h2><p>Genius Brain keeps ownership of the extension, this website, and their intellectual property. Your conversations are yours, and we claim no rights to them.</p>
    <h2>Service level</h2><p>We do not guarantee uninterrupted or error-free service. When ChatGPT changes its pages, some features may stop until we fix them. If the extension cannot confirm that it collected the whole conversation, it says so on screen and in the file.</p>
    <h2>Suspension</h2><p>We may suspend or end access to Pro for a serious or repeated breach of these terms, non-payment, or a security or fraud risk.</p>
    <h2>Liability</h2><p>To the extent the law allows, Genius Brain is not liable for indirect loss from using the product. Nothing here limits consumer rights that the law protects.</p>
    <h2>Contact</h2><p>${EMAIL}</p>`)}</div>`);
}

function refundPage() {
  return documentPage("환불 정책 · Refund Policy", `<div class="text">${both(`
    <h1>환불 정책</h1><p class="note">시행일: ${UPDATED.ko}</p>
    <p><strong>구매일부터 14일 안에는 이유와 상관없이 전액 환불받을 수 있습니다.</strong></p>
    <h2>환불 요청하기</h2><p><a href="https://paddle.net">paddle.net</a>에서 결제한 이메일로 주문을 찾아 환불을 요청해 주세요. 결제를 처리한 Paddle이 환불도 처리합니다. 어려우면 ${EMAIL} 으로 연락해 주시면 도와드립니다.</p>
    <h2>환불된 뒤에는</h2><p>전액 환불이 끝나면 Pro 내보내기는 꺼집니다. 무료 복사 기능과 이미 저장한 파일은 그대로 쓸 수 있습니다.</p>
    <p>이 정책은 법으로 보장된 소비자의 권리를 줄이지 않습니다.</p>`, `
    <h1>Refund Policy</h1><p class="note">Effective ${UPDATED.en}</p>
    <p><strong>You can get a full refund for any reason within 14 days of purchase.</strong></p>
    <h2>How to request a refund</h2><p>Go to <a href="https://paddle.net">paddle.net</a>, find your order with the email you used to pay, and request a refund. Paddle processed the payment and also handles the refund. If you need help, write to ${EMAIL}.</p>
    <h2>After a refund</h2><p>Once a full refund is complete, Pro export turns off. Free copying and the files you already saved keep working.</p>
    <p>This policy does not reduce any consumer rights that the law gives you.</p>`)}</div>`);
}

function sandboxPage(sandbox) {
  const connected = Boolean(sandbox?.clientToken && sandbox?.priceId && sandbox.environment === "sandbox");
  const setup = connected
    ? `<p>Sandbox 상품과 일회성 4,900원 가격이 연결되어 있습니다. 이 화면은 실결제 계정이 아닙니다.</p>
       <p id="sandbox-tax">세금 포함 여부와 한국 구매자 최종 청구액은 결제 화면의 합계로 확인합니다.</p>
       <p id="sandbox-state">session=none</p>
       <button type="button" id="sandbox-pay">Sandbox 테스트 결제</button>
       <button type="button" id="sandbox-status">Sandbox 권한 확인</button>
       <script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>
       <script>
         Paddle.Environment.set("sandbox");
         Paddle.Initialize({ token: ${JSON.stringify(sandbox.clientToken)}, checkout: { settings: { displayMode: "overlay", successUrl: ${JSON.stringify(sandbox.successUrl)} } } });
         const stateNode = document.querySelector("#sandbox-state");
         async function showSandboxState() {
           const token = sessionStorage.getItem("dcp_sandbox_session") || "";
           if (!/^[a-f0-9]{64}$/.test(token)) {
             stateNode.textContent = "session=none";
             return;
           }
           const response = await fetch("/api/status", { headers: { authorization: "Bearer " + token } });
           const body = await response.json();
           stateNode.textContent = ["state", "channel", "entitled", "exportVerify", "amount", "currency", "productId"].map((name) => name + "=" + (body[name] ?? "")).join(" ");
         }
         document.querySelector("#sandbox-status").addEventListener("click", showSandboxState);
         document.querySelector("#sandbox-pay").addEventListener("click", async () => {
           const session = await fetch("/api/session", { method: "POST" }).then((response) => response.json());
           if (!session.accountId || !/^[a-f0-9]{64}$/.test(session.token || "")) return;
           sessionStorage.setItem("dcp_sandbox_session", session.token);
           Paddle.Checkout.open({ items: [{ priceId: ${JSON.stringify(sandbox.priceId)}, quantity: 1 }], customData: { accountId: session.accountId } });
         });
         showSandboxState();
       </script>`
    : `<p>Sandbox 상품이 아직 연결되지 않았습니다. 실결제처럼 처리하지 않습니다.</p>`;
  return documentPage("Sandbox 결제", `<h1>Sandbox 결제</h1>${setup}<p><a href="/purchase">공개 구매 화면은 판매 준비 중으로 유지됩니다.</a></p>`);
}

function missingPage() {
  return documentPage("페이지 없음", `<h1>페이지 없음</h1><p><a href="/price">가격</a></p>`);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[character]));
}
