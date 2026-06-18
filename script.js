const FLOW = [
  {
    type: "intro",
    title: "Siguiente nivel desbloqueado",
    text: [
      "Has llegado hasta aquí siguiendo las pistas.",
      "Pero la misión todavía no ha terminado.",
      "Para descubrir tu siguiente sorpresa tendrás que superar este nuevo nivel del juego."
    ],
    button: "Comenzar"
  },
  {
    type: "quiz",
    question: "¿Dónde te espera tu siguiente sorpresa?",
    options: ["Tu vecinita", "Tu amiguita la pastelera", "La rumana del vecindario"],
    correct: 1,
    success: {
      title: "Correcto.",
      text: [
        "Prueba superada.",
        "Tu siguiente sorpresa te espera donde trabaja tu amiga la pastelera."
      ],
      button: "Ya estoy aquí"
    }
  },
  {
    type: "giftChoice",
    image: "assets/concierto_pastelera.jpg",
    imageAlt: "Regalo de concierto desbloqueado",
    title: "🎵 REGALO DESBLOQUEADO",
    text: [
      "Has llegado al lugar correcto.",
      "Y por hacerlo, has desbloqueado uno de tus regalos.",
      "Nos vamos de concierto. ❤️",
      "Pero antes necesito una respuesta..."
    ],
    unlock: "Desbloquear regalo",
    accept: "LO ACEPTO",
    reject: "NO LO ACEPTO",
    error: "Respuesta incorrecta. Vuelve a intentarlo. 😏",
    success: {
      title: "Excelente decisión.",
      text: ["Puedes continuar con la misión."],
      button: "Continuar"
    }
  },
  {
    type: "quiz",
    question: "Ahora que has llegado hasta aquí... ¿dónde vamos ahora?",
    options: ["Tu vecinita", "La rumana del vecindario", "A los sopos", "A casa otra vez"],
    correct: 3,
    success: {
      title: "Correcto.",
      text: ["La misión aún no ha terminado.", "Vuelve a casa."],
      button: "Ya estoy en casa"
    }
  },
  {
    type: "quiz",
    question:
      "Al encargado de esta gincana le encantó el fin de semana que pasasteis en Toledo. ¿Te gustaría volver a vivir un finde parecido?",
    options: ["Sí, claro", "No"],
    correct: 0
  },
  {
    type: "quiz",
    question: "Entonces... ¿dónde podría ser?",
    options: ["Alemania", "Barcelona", "Bilbao", "Salamanca"],
    correct: 3
  },
  {
    type: "reward",
    image: "assets/concierto_salamanca.jpg",
    imageAlt: "Regalo de viaje y concierto en Salamanca",
    title: "🎁 REGALO DESBLOQUEADO",
    text: [
      "Correcto.",
      "Nos vamos a Salamanca.",
      "Y parece que el concierto también forma parte del plan.",
      "Pero antes necesito una respuesta..."
    ],
    accept: "LO ACEPTO",
    reject: "NO LO ACEPTO",
    error: "Respuesta incorrecta.\n\nVuelve a intentarlo. 😏",
    revealText: ["Excelente decisión.", "Aquí tienes tu siguiente regalo. ❤️"],
    button: "Continuar"
  },
  {
    type: "quiz",
    question: "¿Dónde crees que se encuentra tu sorpresa final?",
    options: ["En la habitación de Leo", "En la televisión", "En el ordenador"],
    correct: 2
  },
  {
    type: "final",
    title: "EXPEDIENTE CASI COMPLETADO",
    text: [
      "Has superado todas las pruebas y has llegado más lejos de lo que imaginabas.",
      "Pero aún queda un último paso.",
      "Busca en el escritorio una carpeta que tú misma creaste.",
      "Allí encontrarás las instrucciones para completar esta aventura."
    ],
    button: "Finalizar"
  }
];

const STORAGE_KEY = "gincana-cumpleanos-v1";
const WRONG_MESSAGES = [
  "Esa respuesta no desbloquea el siguiente paso. Inténtalo otra vez.",
  "Pista incorrecta. Respira y prueba de nuevo.",
  "Acceso denegado por ahora. La misión te da otro intento."
];

const state = {
  stepIndex: 0,
  revealed: false,
  history: [],
  locked: false,
  pendingAction: null,
  pendingTimer: null
};

const elements = {};

window.addEventListener("DOMContentLoaded", init);

function init() {
  cacheElements();
  bindEvents();
  clearStoredProgress();
  renderStep(0, { replace: true });
}

function cacheElements() {
  elements.app = document.querySelector("#app");
  elements.progressLabel = document.querySelector("#progressLabel");
  elements.progressPercent = document.querySelector("#progressPercent");
  elements.progressBar = document.querySelector("#progressBar");
  elements.progressTrack = document.querySelector(".progress-track");
  elements.dialog = document.querySelector("#successDialog");
  elements.dialogTitle = document.querySelector("#dialogTitle");
  elements.dialogMessage = document.querySelector("#dialogMessage");
  elements.dialogButton = document.querySelector("#dialogButton");
  elements.confettiCanvas = document.querySelector("#confettiCanvas");
  elements.heartLayer = document.querySelector("#heartLayer");
}

function bindEvents() {
  elements.dialogButton.addEventListener("click", closeDialogAndContinue);
}

function renderStep(index, options = {}) {
  clearPendingTimer();
  state.stepIndex = clamp(index, 0, FLOW.length - 1);
  state.revealed = Boolean(options.revealed);
  state.locked = false;
  updateProgress();

  const step = FLOW[state.stepIndex];

  if (step.type === "intro") {
    renderIntro(step);
  }

  if (step.type === "quiz") {
    renderQuiz(step);
  }

  if (step.type === "giftChoice") {
    renderGiftChoice(step, state.revealed);
  }

  if (step.type === "reward") {
    renderReward(step, state.revealed);
  }

  if (step.type === "final") {
    renderFinal(step);
  }
}

function renderIntro(step) {
  elements.app.className = "mission-card";
  transitionTo(`
    <section class="screen intro-screen">
      <div class="mission-orbit" aria-hidden="true">
        <div class="mission-emblem">🔐</div>
      </div>
      <h1>${escapeHtml(step.title)}</h1>
      <div class="copy">${formatParagraphs(step.text)}</div>
      <button id="startButton" class="primary-button" type="button">
        ${escapeHtml(step.button)}
        <span aria-hidden="true">→</span>
      </button>
    </section>
  `, () => {
    document.querySelector("#startButton").addEventListener("click", advanceStep);
  });
}

function renderQuiz(step) {
  elements.app.className = "mission-card";
  transitionTo(`
    <section class="screen question-screen">
      ${backButtonMarkup()}
      <h1 class="question-title">${escapeHtml(step.question)}</h1>
      <div class="answer-list">
        ${step.options
          .map(
            (option, index) => `
              <button class="answer-button" type="button" data-answer="${index}">
                <span class="answer-letter">${String.fromCharCode(65 + index)}</span>
                <span>${escapeHtml(option)}</span>
                <span class="answer-arrow" aria-hidden="true">›</span>
              </button>
            `
          )
          .join("")}
      </div>
      <p id="feedback" class="feedback" aria-live="assertive"></p>
    </section>
  `, () => {
    document.querySelectorAll("[data-answer]").forEach((button) => {
      button.addEventListener("click", () => handleQuizAnswer(step, Number(button.dataset.answer), button));
    });
  });
}

function renderGiftChoice(step, revealed = false) {
  elements.app.className = "mission-card";
  transitionTo(`
    <section class="screen reward-screen">
      ${backButtonMarkup()}
      <h1>${escapeHtml(step.title)}</h1>
      <div class="body-copy">${formatParagraphs(step.text)}</div>
      <div id="giftChoices" class="choice-list">
        <button id="acceptGiftButton" class="choice-button accept" type="button">
          ${escapeHtml(step.accept)}
        </button>
        <button id="rejectGiftButton" class="choice-button" type="button">
          ${escapeHtml(step.reject)}
        </button>
      </div>
      <div id="giftReveal" class="gift-reveal" aria-hidden="true">
        <div class="gift-image-wrapper">
          <img class="gift-image" src="${escapeHtml(step.image)}" alt="${escapeHtml(step.imageAlt)}" />
        </div>
        <button id="giftContinueButton" class="primary-button" type="button">
          ${escapeHtml(step.success.button)}
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <p id="feedback" class="feedback" aria-live="assertive"></p>
    </section>
  `, () => {
    document.querySelector("#acceptGiftButton").addEventListener("click", (event) => {
      event.currentTarget.classList.add("is-correct");
      const feedback = document.querySelector("#feedback");
      feedback.textContent = "";
      feedback.classList.remove("is-visible");
      revealGift();
    });

    document.querySelector("#rejectGiftButton").addEventListener("click", (event) => {
      const button = event.currentTarget;
      button.classList.remove("is-wrong");
      void button.offsetWidth;
      button.classList.add("is-wrong");
      showFeedback(step.error);
      window.setTimeout(() => button.classList.remove("is-wrong"), 650);
    });

    document.querySelector("#giftContinueButton").addEventListener("click", advanceStep);

    if (revealed) {
      revealGift({ pushHistory: false, scroll: false });
    }
  });
}

function renderReward(step, revealed = false) {
  elements.app.className = "mission-card";
  transitionTo(`
    <section class="screen reward-screen">
      ${backButtonMarkup()}
      <h1>${escapeHtml(step.title)}</h1>
      <div class="body-copy">${formatParagraphs(step.text)}</div>
      <div id="giftChoices" class="choice-list">
        <button id="acceptGiftButton" class="choice-button accept" type="button">
          ${escapeHtml(step.accept)}
        </button>
        <button id="rejectGiftButton" class="choice-button" type="button">
          ${escapeHtml(step.reject)}
        </button>
      </div>
      <div id="giftReveal" class="gift-reveal" aria-hidden="true">
        <div class="gift-image-wrapper">
          <img class="gift-image" src="${escapeHtml(step.image)}" alt="${escapeHtml(step.imageAlt)}" />
        </div>
        <div class="body-copy">${formatParagraphs(step.revealText)}</div>
        <button id="rewardContinueButton" class="primary-button" type="button">
          ${escapeHtml(step.button)}
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <p id="feedback" class="feedback" aria-live="assertive"></p>
    </section>
  `, () => {
    document.querySelector("#acceptGiftButton").addEventListener("click", (event) => {
      event.currentTarget.classList.add("is-correct");
      const feedback = document.querySelector("#feedback");
      feedback.textContent = "";
      feedback.classList.remove("is-visible");
      revealGift();
    });

    document.querySelector("#rejectGiftButton").addEventListener("click", (event) => {
      const button = event.currentTarget;
      button.classList.remove("is-wrong");
      void button.offsetWidth;
      button.classList.add("is-wrong");
      showFeedback(step.error);
      window.setTimeout(() => button.classList.remove("is-wrong"), 650);
    });

    document.querySelector("#rewardContinueButton").addEventListener("click", advanceStep);

    if (revealed) {
      revealGift({ pushHistory: false, scroll: false });
    }
  });
}

function revealGift(options = {}) {
  const { pushHistory = true, scroll = true } = options;
  const unlockButton = document.querySelector("#unlockGiftButton");
  const giftChoices = document.querySelector("#giftChoices");
  const giftReveal = document.querySelector("#giftReveal");

  if (state.revealed && pushHistory) {
    return;
  }

  if (pushHistory) {
    state.history.push(currentView());
  }

  state.revealed = true;

  if (unlockButton) {
    unlockButton.hidden = true;
    unlockButton.style.display = "none";
  }

  if (giftChoices) {
    giftChoices.hidden = true;
    giftChoices.style.display = "none";
  }

  giftReveal.classList.add("is-visible");
  giftReveal.setAttribute("aria-hidden", "false");
  if (scroll) {
    giftReveal.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function renderFinal(step) {
  elements.app.className = "mission-card";
  transitionTo(`
    <section class="screen final-screen">
      ${backButtonMarkup()}
      <div class="final-emblem" aria-hidden="true">📁</div>
      <h1>${escapeHtml(step.title)}</h1>
      <div class="body-copy">${formatParagraphs(step.text)}</div>
      <button class="primary-button" type="button">
        ${escapeHtml(step.button)}
      </button>
      <button id="restartMissionButton" class="reset-mission-button" type="button">
        Reiniciar misión
      </button>
    </section>
  `, () => {
    document.querySelector("#restartMissionButton").addEventListener("click", restartMission);
  });
}

function handleQuizAnswer(step, selectedIndex, selectedButton) {
  if (state.locked) {
    return;
  }

  if (selectedIndex !== step.correct) {
    selectedButton.classList.remove("is-wrong");
    void selectedButton.offsetWidth;
    selectedButton.classList.add("is-wrong");
    showFeedback(randomWrongMessage());
    window.setTimeout(() => selectedButton.classList.remove("is-wrong"), 650);
    return;
  }

  state.locked = true;
  selectedButton.classList.add("is-correct");
  document.querySelectorAll("[data-answer]").forEach((button) => {
    button.disabled = true;
  });
  launchCelebration();

  if (step.success) {
    schedulePendingAction(() => openSuccessDialog(step.success, advanceStep), 280);
    return;
  }

  schedulePendingAction(advanceStep, 850);
}

function openSuccessDialog(success, action) {
  state.pendingAction = action;
  elements.dialogTitle.textContent = success.title;
  elements.dialogMessage.innerHTML = formatParagraphs(success.text);
  elements.dialogButton.innerHTML = `
    ${escapeHtml(success.button)}
    <span aria-hidden="true">→</span>
  `;

  elements.dialog.classList.add("is-visible");
  elements.dialog.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  launchCelebration();
  window.setTimeout(() => elements.dialogButton.focus(), 150);
}

function closeDialogAndContinue() {
  if (!state.pendingAction) {
    return;
  }

  const action = state.pendingAction;
  state.pendingAction = null;
  elements.dialog.classList.remove("is-visible");
  elements.dialog.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  window.setTimeout(action, 180);
}

function advanceStep() {
  if (state.stepIndex >= FLOW.length - 1) {
    return;
  }

  state.history.push(currentView());
  renderStep(state.stepIndex + 1);
}

function goBack() {
  clearPendingTimer();
  const previousView = state.history.pop();

  if (!previousView) {
    return;
  }

  renderStep(previousView.stepIndex, {
    replace: true,
    revealed: previousView.revealed
  });
}

function restartMission() {
  clearStoredProgress();
  clearPendingTimer();
  state.history = [];
  state.revealed = false;
  state.pendingAction = null;
  state.locked = false;
  renderStep(0, { replace: true });
}

function currentView() {
  return {
    stepIndex: state.stepIndex,
    revealed: state.revealed
  };
}

function backButtonMarkup() {
  return `<button class="back-button" type="button" data-back-button>← Atrás</button>`;
}

function bindBackButton() {
  const button = document.querySelector("[data-back-button]");

  if (button) {
    button.addEventListener("click", goBack);
  }
}

function schedulePendingAction(action, delay) {
  clearPendingTimer();
  state.pendingTimer = window.setTimeout(() => {
    state.pendingTimer = null;
    action();
  }, delay);
}

function clearPendingTimer() {
  if (state.pendingTimer) {
    window.clearTimeout(state.pendingTimer);
    state.pendingTimer = null;
  }
}

function showFeedback(message) {
  const feedback = document.querySelector("#feedback");
  if (!feedback) {
    return;
  }

  feedback.innerHTML = `<span class="feedback-symbol">×</span><span>${escapeHtml(message).replace(/\n/g, "<br>")}</span>`;
  feedback.classList.add("is-visible");
}

function updateProgress() {
  const total = FLOW.length - 1;
  const progress = Math.round((state.stepIndex / total) * 100);

  elements.progressLabel.textContent = `Nivel ${state.stepIndex} de ${total}`;
  elements.progressPercent.textContent = `${progress}%`;
  elements.progressBar.style.width = `${progress}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(progress));
}

function clearStoredProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("No se pudo limpiar el progreso.", error);
  }
}

function transitionTo(markup, afterRender = () => {}) {
  const current = elements.app.querySelector(".screen");
  if (!current) {
    elements.app.innerHTML = markup;
    bindBackButton();
    afterRender();
    return;
  }

  current.classList.add("is-leaving");
  window.setTimeout(() => {
    elements.app.innerHTML = markup;
    bindBackButton();
    afterRender();
    elements.app.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 180);
}

function launchCelebration() {
  launchHearts(14);
  launchConfetti(115);
}

function launchHearts(amount) {
  elements.heartLayer.innerHTML = "";

  for (let index = 0; index < amount; index += 1) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = index % 4 === 0 ? "💛" : "♥";
    heart.style.setProperty("--x", `${-170 + Math.random() * 340}px`);
    heart.style.setProperty("--y", `${-170 - Math.random() * 280}px`);
    heart.style.setProperty("--r", `${-80 + Math.random() * 160}deg`);
    heart.style.setProperty("--size", `${16 + Math.random() * 20}px`);
    heart.style.animationDelay = `${Math.random() * 0.3}s`;
    elements.heartLayer.appendChild(heart);
  }

  window.setTimeout(() => {
    elements.heartLayer.innerHTML = "";
  }, 2200);
}

function launchConfetti(amount) {
  const canvas = elements.confettiCanvas;
  const context = canvas.getContext("2d");
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const colors = ["#ff4f8b", "#ff8db6", "#ffc75f", "#793a91", "#ffffff"];

  canvas.width = window.innerWidth * pixelRatio;
  canvas.height = window.innerHeight * pixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const pieces = Array.from({ length: amount }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 90,
    y: window.innerHeight * 0.42,
    velocityX: (Math.random() - 0.5) * 15,
    velocityY: -5 - Math.random() * 11,
    gravity: 0.22 + Math.random() * 0.08,
    rotation: Math.random() * Math.PI,
    rotationSpeed: (Math.random() - 0.5) * 0.25,
    width: 5 + Math.random() * 7,
    height: 3 + Math.random() * 4,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  let frame = 0;

  function draw() {
    frame += 1;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    pieces.forEach((piece) => {
      piece.velocityY += piece.gravity;
      piece.x += piece.velocityX;
      piece.y += piece.velocityY;
      piece.rotation += piece.rotationSpeed;

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      context.restore();
    });

    if (frame < 150 && pieces.some((piece) => piece.y < window.innerHeight + 30)) {
      window.requestAnimationFrame(draw);
    } else {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  draw();
}

function formatParagraphs(paragraphs) {
  return paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
}

function randomWrongMessage() {
  return WRONG_MESSAGES[Math.floor(Math.random() * WRONG_MESSAGES.length)];
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value);
  return element.innerHTML;
}

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}
