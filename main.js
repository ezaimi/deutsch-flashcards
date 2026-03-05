let allWords = [];
let words = [];
let currentIndex = 0;
let flipped = false;
let mode = "DE-EN";

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

async function loadWords(file) {
  const module = await import(`./${file}`);
  allWords = [...module.words];
  applyFilter();
}

function applyFilter() {
  const typeSelect = document.getElementById("type-select");
  const type = typeSelect ? typeSelect.value : "all";

  if (type === "all") {
    words = [...allWords];
  } else {
    words = allWords.filter(w => w.type === type);
  }

  shuffleArray(words);
  currentIndex = 0;
  showCard();
}

function showCard() {
  if (!words.length) return;

  const cardText = document.getElementById("card-text");
  const example = document.getElementById("example");
  const input = document.getElementById("card-input");
  const feedback = document.getElementById("feedback");

  feedback.innerText = "";
  document.getElementById("user-answer").value = "";

  flipped = false;
  document.querySelector(".card").classList.remove("flipped");
  input.style.display = mode === "EN-DE" ? "block" : "none";

  if (mode === "DE-EN") {
    cardText.innerHTML = words[currentIndex].de;
    example.innerText = "";
  } else {
    cardText.innerHTML = words[currentIndex].en;
    example.innerText = "";
  }
}

function flipCard() {
  if (!words.length) return;

  
  if (mode === "EN-DE") return;

  const card = document.querySelector(".card");
  const cardText = document.getElementById("card-text");
  const example = document.getElementById("example");

  flipped = !flipped;
  card.classList.toggle("flipped");

  if (flipped) {
    cardText.innerHTML = words[currentIndex].en;
    example.innerText = words[currentIndex].example || "";
  } else {
    cardText.innerHTML = words[currentIndex].de;
    example.innerText = "";
  }
}

function nextCard() {
  if (!words.length) return;
  currentIndex = (currentIndex + 1) % words.length;
  showCard();
}

function previousCard() {
  if (!words.length) return;
  currentIndex = (currentIndex - 1 + words.length) % words.length;
  showCard();
}

function toggleMode() {
  mode = mode === "DE-EN" ? "EN-DE" : "DE-EN";
  showCard();
}

function playSound() {
  if (!words.length) return;
  const utterance = new SpeechSynthesisUtterance(words[currentIndex].de);
  utterance.lang = "de-DE";
  speechSynthesis.speak(utterance);
}

document.addEventListener("DOMContentLoaded", () => {
  const userInput = document.getElementById("user-answer");
  const select = document.getElementById("category-select");
  const typeSelect = document.getElementById("type-select");

  select.addEventListener("change", (e) => {
    loadWords(e.target.value);
  });

  if (typeSelect) {
    typeSelect.addEventListener("change", () => {
      applyFilter();
    });
  }

  userInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      const answer = this.value.trim().toLowerCase();
      const correct = words[currentIndex].de.toLowerCase();

      if (answer === correct) {
        document.getElementById("feedback").innerText = "✅ Correct!";
        setTimeout(nextCard, 500);
      } else {
        document.getElementById("feedback").innerText = "❌ Try again.";
      }
    }
  });

  window.flipCard = flipCard;
  window.nextCard = nextCard;
  window.previousCard = previousCard;
  window.toggleMode = toggleMode;
  window.playSound = playSound;

  loadWords(select.value);
});