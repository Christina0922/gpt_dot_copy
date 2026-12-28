# Chrome 웹스토어 소개 (한국어)

이 패키지: 0.4.0

ChatGPT 닷과 나눈 대화를 복사하고, 통째로 저장하세요.

■ 무료
• 메시지 옆 아이콘을 누르면 글자 그대로 복사합니다.
• 마크다운으로도 복사할 수 있습니다. 제목, 목록, 링크, 표, 코드 모양이 유지됩니다.
• 아이콘은 메시지에 마우스를 올렸을 때만 보입니다.

■ Pro (한 번 결제 4,900원)
• 대화 맨 위까지 자동으로 올라가며 메시지를 모아 TXT나 마크다운 파일 하나로 저장합니다.
• 메시지마다 누가 언제 썼는지 함께 적습니다.
• 월 구독과 자동 갱신이 없습니다. 구매 후 14일 안에는 이유와 상관없이 환불됩니다.
• 사진과 첨부파일은 저장하지 않고, 있던 자리만 표시합니다.

■ 개인정보
대화 내용은 서버로 보내지 않습니다. 복사와 저장은 이 브라우저 안에서 끝납니다.

■ 안내
Chrome에서 chatgpt.com의 닷 대화 화면에서만 작동합니다. ChatGPT 데스크톱 앱과 모바일 앱은 지원하지 않습니다. 결제는 Paddle이 처리하며 Google 결제가 아닙니다. OpenAI의 공식 제품이 아닙니다.

문의: connect.geniusbrain@gmail.com

## Single purpose

Copy messages from a ChatGPT dot conversation, and save that conversation to a file.

## Permission justifications

- storage: The extension stores the on/off setting, the language choice, and a token that confirms a purchase in this browser.
- Host permission (chatgpt.com content script): The extension adds copy icons to dot conversations and reads the messages the user chooses to copy or export. It runs only on this site.
- Host permission (dot-copy-paste.vercel.app): The extension asks our license server whether Pro was purchased in this browser. It sends only a purchase token and never sends conversation text.
- Remote code: No remote code is used.

Privacy policy: https://dot-copy-paste.vercel.app/privacy
