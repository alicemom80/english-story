// 영어 단어 카드놀이: 영어 앱 4종의 단어 4묶음(decks.js)을 모두 합쳐서, 열리면 바로 섞어서 시작해요.
//   단어 하나마다 화면 3장: 그림(영어로 읽어 줘요) → 한글(한글로 읽어 줘요) → 영어 글자(영어로 읽어 줘요)
// 공용 모듈 cardplay.js(공용/카드놀이의 복사본)를 써요. 순서는 열 때마다 섞여요.
// 지금 소리는 브라우저 기본 음성이에요. 녹음 파일(mp3)이 생기면 speak() 만 바꾸면 돼요.
import { isInApp, openOutside } from "./js/outside.js";
import { DECKS } from "./decks.js";

const EN = "en-US";
const KO = "ko-KR";
const SPEECH_RATE = { [EN]: 0.8, [KO]: 0.85 };   // 아이가 따라 하기 쉽게 조금 천천히
const config = window.PLAYGROUND_CONFIG ?? {};

// 묶음 하나를 카드 목록으로 바꾼다
function cardsOf(key, deck) {
  return deck.words.map(([id, en, ko, say, theme]) => ({
    id,
    meta: theme,
    steps: [
      { type: "image", src: `images/${key}/${id}.webp`, alt: en, say: { text: say, lang: EN } },
      { type: "text", text: ko, say: { text: ko, lang: KO } },
      { type: "text", text: en, say: { text: say, lang: EN }, tone: 2 },
    ],
  }));
}

const voices = {};
function pickVoices() {
  if (!("speechSynthesis" in window)) return;
  const all = speechSynthesis.getVoices();
  [EN, KO].forEach((lang) => {
    const prefix = lang.slice(0, 2);
    voices[lang] = all.find((v) => v.lang.replace("_", "-") === lang)
      ?? all.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(prefix)) ?? null;
  });
}
pickVoices();
if ("speechSynthesis" in window) speechSynthesis.addEventListener("voiceschanged", pickVoices);

// spec: { text, lang }
function speak(spec) {
  if (!("speechSynthesis" in window) || !spec?.text) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(spec.text);
  utterance.lang = spec.lang;
  utterance.rate = SPEECH_RATE[spec.lang] ?? 0.85;
  if (voices[spec.lang]) utterance.voice = voices[spec.lang];
  speechSynthesis.speak(utterance);
}
const stopSpeech = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function homeButton() {
  const bar = document.createElement("div");
  bar.className = "cards__bar";
  const link = document.createElement("a");
  link.className = "btn";
  link.href = "index.html";
  link.setAttribute("aria-label", "처음으로");
  link.textContent = "🏠";
  link.addEventListener("click", stopSpeech);
  bar.append(link);
  return bar;
}

// 영어 앱 4종의 단어 4묶음을 모두 합쳐서 섞어 보여 줘요
const allCards = Object.entries(DECKS).flatMap(([key, deck]) => cardsOf(key, deck));

function play() {
  const root = document.getElementById("cardplay");
  document.getElementById("cards-start").hidden = true;
  root.hidden = false;
  window.CardPlay.start({
    root,
    cards: allCards,
    speak,
    stopSpeech,
    header: homeButton(),
    onExit: () => { location.href = "index.html"; },
    labels: { exit: "🏠 처음으로", doneSub: "Great job!", doneSay: { text: "Great job!", lang: EN } },
  });
}

document.getElementById("copyright").textContent =
  `© ${config.COPYRIGHT_YEAR ?? new Date().getFullYear()} alicemom80. All rights reserved.`;

// 열리면 바로 시작한다. 카카오톡 같은 앱 안 브라우저에서는 소리가 안 나올 수 있어서,
// 그때만 시작 화면을 보여 주고 누르면 기본 브라우저로 연다
if (isInApp()) {
  document.getElementById("cards-start").hidden = false;
  document.getElementById("cards-go").addEventListener("click", () => {
    openOutside(location.href, (message) => window.alert(message));
  });
} else {
  play();
}
