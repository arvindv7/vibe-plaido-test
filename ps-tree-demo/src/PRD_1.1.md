Below is an **updated PRD (v 1.1)** that folds a **live, production‑ready voice‑input pathway** into the existing v 1.0 document.
All original numbering is preserved where possible; new/changed items are flagged **(NEW v1.1)** for quick code‑review diffs.

---

## Product Requirements Document

**GenAI Problem‑Solving Exchange – v 1.1 (Frontend Prototype with Voice Input)**

* **Version:** 1.1
* **Date:** 2025‑05‑12
* **Status:** Proposed
* **Author:** AI Assistant (updated per request)

### 1  Introduction & Purpose  **(amended)**

v 1.1 extends the v 1.0 frontend prototype by **adding a live voice‑input control to the RHS Chat pane**.
Speech is transcribed to plain text locally in the browser (no round‑trip to a backend) and is treated exactly like typed input. Where the chat shows multiple‑choice buttons, spoken utterances are matched against the visible labels so users may “say the option” instead of clicking.

### 2  Goals for v 1.1  **(additions in bold)**

* Everything from v 1.0, **plus**
* **Enable click‑to‑talk voice capture with sub‑second (“instant”) transcription.**
* **Maintain identical UX for both keyboard and voice paths—voice simply populates the same text box and auto‑fires the send cycle.**

### 3  Target Audience  (no change)

### 4  Product Overview & Core Concepts  (amended)

The RHS Chat pane now shows a **microphone icon** next to the text box.

* **Idle:** grey mic
* **Listening:** pulsing accent ring + “Listening…” tooltip
* **Processing:** spinner overlay until first interim transcript arrives (should be < 250 ms on Chromium‑based browsers)

### 5  Functional Requirements  (voice items grouped at the end for clarity)

#### 5.3  Right‑Hand Side (RHS) – Chat & Interaction  (amended)

| ID                     | Requirement                                                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **FR‑013a (NEW v1.1)** | The chat input bar SHALL include a microphone button.                                                                       |
| **FR‑014‑REV (v1.1)**  | Users MAY: <br>• Click multiple‑choice buttons<br>• Type free text<br>• **Press/hold or click the mic button to speak.**    |
| **FR‑015‑REV (v1.1)**  | On successful speech recognition, the transcript SHALL populate the input, auto‑send, and follow the normal UI update loop. |

#### 5.9  Voice Input (Live Implementation)  **(NEW SECTION)**

| ID         | Requirement                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **FR‑090** | Use the **Web Speech API‐SpeechRecognition interface** for on‑device STT. ([MDN Web Docs][1], [MDN Web Docs][2])                                                                                                                                                                                                                                       |
| **FR‑091** | Wrap SpeechRecognition with **`react‑speech‑recognition`** (NPM, MIT). Provides `useSpeechRecognition()` hook, interim/final transcripts, error events. ([GitHub][3])                                                                                                                                                                                  |
| **FR‑092** | Start listening on **mousedown** (desktop) or **touchstart** (mobile); stop on **mouseup/touchend** or after 3 s silence timeout.                                                                                                                                                                                                                      |
| **FR‑093** | Display interim transcript in the input field in light‑grey italics; commit final transcript on `"result"` event.                                                                                                                                                                                                                                      |
| **FR‑094** | **Option matching:** when the current AI message presents ≤ 6 buttons, attempt a **fuzzy match** between the final transcript and the button labels (case‑insensitive Jaro–Winkler ≥ 0.85). Use lightweight **`fuse.js`** (66 KB gzipped) for matching; if exactly one label scores above threshold, simulate the click and discard the typed message. |
| **FR‑095** | Provide graceful fallback prompt (“Voice not supported—please type”) if `window.SpeechRecognition` is undefined.                                                                                                                                                                                                                                       |
| **FR‑096** | Visual accessibility: microphone control must be keyboard‑focusable (`tabindex="0"`, `aria‑pressed` state).                                                                                                                                                                                                                                            |
| **FR‑097** | Security: request microphone permission only on explicit user action (click/press). No background listening.                                                                                                                                                                                                                                           |

### 6  Illustrative Flow  (no changes needed – speech simply replaces clicks/typing)

### 7  UI/UX Design  (additions)

* **UX‑007 (NEW v1.1):** Voice controls use the same minimalist aesthetic; listening state uses subtle pulsing outline (CSS `@keyframes` opacity 0.6 → 1).
* **UX‑008 (NEW v1.1):** Provide contextual tooltips: “Hold to talk” on hover/focus; “Listening… release to send” while active.

### 8  Non‑Functional Requirements  (amended)

| ID                     | Requirement                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **NFR‑004 (NEW v1.1)** | **Latency:** First interim transcript < 300 ms; final result within 1 s for ≤ 10‑word utterances on supported browsers. |
| **NFR‑005 (NEW v1.1)** | **Browser support:** Chrome ≥ 116, Edge ≥ 118, Opera ≥ 103. Safari and Firefox show the fallback prompt (FR‑095).       |

### 9  Out of Scope  (amended)

* Server‑side or offline STT engines (e.g., Whisper)
* Multi‑language automatic detection (default locale = browser `navigator.language`, user‑selectable in settings drawer is future scope)

### 10  Success Metrics  (amended)

* ≥ 95 % of spoken option selections correctly trigger the intended button in hallway tests (n ≥ 20 trials).
* End‑to‑end speech‑to‑tree update ≤ 2 s in 90 th percentile of trials.

### 11  Release Criteria  (amended)

* All **FR‑090–097** pass QA on Chrome/Edge.
* Fallback prompt verified on Safari 17+ and Firefox 125+.
* No console errors or uncaught promise rejections during continuous 5‑minute voice use.

---

### Implementation Quick‑Start (appendix for devs)

```bash
# 1 Add libraries
npm i react-speech-recognition fuse.js

# 2 Create hook wrapper
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
...
const { transcript, resetTranscript, listening } = useSpeechRecognition();

# 3 Start/stop in mic button handlers
const handleMicDown = () => SpeechRecognition.startListening({ continuous: true });
const handleMicUp   = () => SpeechRecognition.stopListening();

# 4 On final result, pipe `transcript` into existing sendMessage()
```

---

**This v 1.1 PRD fully supersedes v 1.0.** All other sections remain unchanged.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API?utm_source=chatgpt.com "Using the Web Speech API - Web APIs - MDN Web Docs"
[2]: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition?utm_source=chatgpt.com "SpeechRecognition - Web APIs | MDN"
[3]: https://github.com/JamesBrill/react-speech-recognition?utm_source=chatgpt.com "JamesBrill/react-speech-recognition - GitHub"
