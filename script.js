const words = [
  "apple",
  "banana",
  "school",
  "garden",
  "window",
  "orange",
  "teacher",
  "pencil",
  "planet",
  "rabbit",
  "bottle",
  "morning",
  "picture",
  "blanket",
  "thunder",
  "library",
  "diamond",
  "airport",
  "captain",
  "sunshine"
];

const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const wordNumberEl = document.getElementById("wordNumber");
const promptWordEl = document.getElementById("promptWord");
const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const replayBtn = document.getElementById("replayBtn");
const restartBtn = document.getElementById("restartBtn");
const shareBtn = document.getElementById("shareBtn");
const messageEl = document.getElementById("message");

let score = 0;
let timeLeft = 10;
let timerId = null;
let currentWord = "";
let wordIndex = 0;
let roundActive = false;

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

let queue = shuffle(words);

function setMessage(text, tone = "normal") {
  messageEl.textContent = text;
  messageEl.style.color = tone === "error" ? "#b91c1c" : "#115e59";
}

function updateStats() {
  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;
  wordNumberEl.textContent = wordIndex;
}

function speakWord() {
  if (!("speechSynthesis" in window)) {
    setMessage("Speech is not available on this device. The hint stays hidden.", "error");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(currentWord);
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function endRound(message, tone = "normal") {
  roundActive = false;
  clearInterval(timerId);
  timerId = null;
  answerInput.disabled = true;
  submitBtn.disabled = true;
  setMessage(message, tone);
}

function nextWord() {
  if (queue.length === 0) {
    queue = shuffle(words);
  }

  currentWord = queue.shift();
  wordIndex += 1;
  timeLeft = 10;
  roundActive = true;
  promptWordEl.textContent = "Listen and type the word";
  answerInput.value = "";
  answerInput.disabled = false;
  submitBtn.disabled = false;
  updateStats();
  setMessage("Tap Hear Word and spell what you hear.");
  answerInput.focus();
  speakWord();

  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateStats();
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateStats();
      endRound(`Time is up. The correct spelling was "${currentWord}".`, "error");
      setTimeout(nextWord, 1300);
    }
  }, 1000);
}

function submitAnswer() {
  if (!roundActive) {
    return;
  }

  const answer = answerInput.value.trim().toLowerCase();
  if (!answer) {
    setMessage("Write the spelling first.", "error");
    return;
  }

  if (answer === currentWord) {
    score += 1;
    updateStats();
    endRound("Correct. Get ready for the next word.");
  } else {
    endRound(`Not quite. The correct spelling was "${currentWord}".`, "error");
  }

  setTimeout(nextWord, 1100);
}

function startGame() {
  score = 0;
  wordIndex = 0;
  queue = shuffle(words);
  clearInterval(timerId);
  nextWord();
}

async function shareGame() {
  const shareUrl = window.location.href;
  const shareData = {
    title: "English Spelling Trainer",
    text: "Practice English spelling with spoken words and a timer.",
    url: shareUrl
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      setMessage("Share sheet opened.");
      return;
    } catch (error) {
      if (error.name === "AbortError") {
        setMessage("Share canceled.");
        return;
      }
    }
  }

  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(shareUrl);
    setMessage("Link copied. Send it to another phone.");
    return;
  }

  setMessage("Put this app on a public website link to share it across phones.", "error");
}

submitBtn.addEventListener("click", submitAnswer);
replayBtn.addEventListener("click", () => {
  if (currentWord) {
    speakWord();
    setMessage("Word repeated. Listen carefully.");
  }
});
restartBtn.addEventListener("click", startGame);
shareBtn.addEventListener("click", () => {
  shareGame().catch(() => {
    setMessage("Sharing needs a public website link on phones.", "error");
  });
});
answerInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    submitAnswer();
  }
});

startGame();
