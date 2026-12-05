
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // ==========================================
  // STORY NAVIGATION
  // ==========================================

  const screens = Array.from(
    document.querySelectorAll(".story-screen")
  );

  const previousButton = document.getElementById("previousScreen");
  const nextButton = document.getElementById("nextScreen");
  const screenIndicator = document.getElementById("screenIndicator");

  const beginButton = document.getElementById("beginStory");
  const restartButton = document.getElementById("restartExperience");

  let currentScreen = 0;
  let transitionLocked = false;
  let transitionTimer = null;

  function updateNavigation() {
    previousButton.disabled = currentScreen === 0;
    nextButton.disabled = currentScreen === screens.length - 1;

    screenIndicator.textContent =
      `${String(currentScreen + 1).padStart(2, "0")} / ` +
      `${String(screens.length).padStart(2, "0")}`;

    if (currentScreen === screens.length - 2) {
      nextButton.textContent = "Final Chapter →";
    } else {
      nextButton.textContent = "Next →";
    }
  }

  function goToScreen(index) {
    if (transitionLocked) return;
    if (index < 0 || index >= screens.length) return;
    if (index === currentScreen) return;

    transitionLocked = true;

    const outgoing = screens[currentScreen];
    const incoming = screens[index];

    outgoing.classList.add("screen-exit");

    transitionTimer = window.setTimeout(() => {
      outgoing.classList.remove("active", "screen-exit");

      incoming.classList.add("active");

      currentScreen = index;
      updateNavigation();

      transitionLocked = false;
      transitionTimer = null;

      if (currentScreen === 7) {
        launchFireworks();
      }

      if (currentScreen === 0) {
        clearFireworks();
      }
    }, 280);
  }

  previousButton.addEventListener("click", () => {
    goToScreen(currentScreen - 1);
  });

  nextButton.addEventListener("click", () => {
    goToScreen(currentScreen + 1);
  });

  beginButton.addEventListener("click", () => {
    goToScreen(1);
  });

  restartButton.addEventListener("click", () => {
    resetExperience();
  });

  updateNavigation();

  // Keyboard navigation
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;

    if (
      target instanceof HTMLElement &&
      (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)
      )
    ) {
      return;
    }

    if (event.key === "ArrowRight") {
      goToScreen(currentScreen + 1);
    }

    if (event.key === "ArrowLeft") {
      goToScreen(currentScreen - 1);
    }
  });

  // ==========================================
  // SURPRISE MESSAGE
  // ==========================================

  const revealButton = document.getElementById("revealMessage");
  const hiddenMessage = document.getElementById("hiddenMessage");

  revealButton.addEventListener("click", () => {
    const willReveal = hiddenMessage.classList.contains("hidden");

    hiddenMessage.classList.toggle("hidden");

    revealButton.textContent = willReveal
      ? "Hide My Message ♥"
      : "Reveal My Message 💌";

    if (willReveal) {
      createHeartBurst();
    }
  });

  // ==========================================
  // ANNIVERSARY QUIZ
  // ==========================================

  const questions = [
    {
      question: "Ek marriage ko saalon tak strong kya banaye rakhta hai?",
      options: [
        "Sirf grand celebrations",
        "Pyaar, patience aur ek-doosre ko samajhna",
        "Kabhi disagreements na hona",
        "Expensive gifts"
      ],
      answer: 1,
      message: "Pyaar patience, respect aur understanding se aur gehra hota hai. ❤️"
    },
    {
      question: "Parents apne bachchon ko sabse precious gifts mein se kya dete hain?",
      options: [
        "Sirf paise aur cheezein",
        "Apna pyaar, time aur guidance",
        "Challenges se bhari-free life",
        "Har baat ka perfect answer"
      ],
      answer: 1,
      message: "Unka pyaar humari personality ka hissa ban jaata hai. 💗"
    },
    {
      question: "Kisi memory ko truly special kya banata hai?",
      options: [
        "Woh log jinke saath hum us moment ko share karte hain",
        "Us moment ki cost",
        "Har cheez perfectly planned hona",
        "Sirf photograph"
      ],
      answer: 0,
      message: "Apne log ordinary moments ko unforgettable bana dete hain. ✨"
    },
    {
      question: "Wedding anniversary humein kis baat ki yaad dilati hai?",
      options: [
        "Sirf guzarte saalon ki",
        "Saath ka journey, promises aur pyaar",
        "Milne wale gifts",
        "Celebration ke alawa kuch nahi"
      ],
      answer: 1,
      message: "Saath ka har saal unki love story ka ek aur beautiful chapter hai. 💍"
    },
    {
      question: "Mom aur Dad ke liye sabse sweet wish kya hai?",
      options: [
        "Aur arguments",
        "Aur stress",
        "Zindagi bhar saath khush rehna",
        "Kam memories"
      ],
      answer: 2,
      message: "Dua hai har aane wala saal unke liye aur happiness laaye. 🥹"
    }
  ];

  const questionCounter = document.getElementById("questionCounter");
  const questionHeading = document.getElementById("quizQuestion");
  const optionsContainer = document.getElementById("quizOptions");
  const feedback = document.getElementById("quizFeedback");
  const nextQuestionButton = document.getElementById("nextQuestion");
  const resultContainer = document.getElementById("quizResult");
  const quizRestartButton = document.getElementById("quizRestart");

  let questionIndex = 0;
  let score = 0;
  let answered = false;
  let quizFinished = false;

  function renderQuestion() {
    const question = questions[questionIndex];

    answered = false;
    quizFinished = false;

    questionCounter.textContent =
      `Question ${questionIndex + 1} of ${questions.length}`;

    questionHeading.textContent = question.question;
    optionsContainer.innerHTML = "";
    feedback.textContent = "";

    questionHeading.classList.remove("hidden");
    questionCounter.classList.remove("hidden");
    optionsContainer.classList.remove("hidden");
    feedback.classList.remove("hidden");
    resultContainer.classList.add("hidden");
    quizRestartButton.classList.add("hidden");

    nextQuestionButton.classList.remove("hidden");
    nextQuestionButton.disabled = true;

    nextQuestionButton.textContent =
      questionIndex === questions.length - 1
        ? "See My Result ✨"
        : "Next Question →";

    question.options.forEach((option, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "quiz-option";
      button.textContent = option;

      button.addEventListener("click", () => {
        chooseAnswer(index);
      });

      optionsContainer.appendChild(button);
    });
  }

  function chooseAnswer(selectedIndex) {
    if (answered || quizFinished) return;

    answered = true;

    const question = questions[questionIndex];
    const buttons = Array.from(
      optionsContainer.querySelectorAll(".quiz-option")
    );

    buttons.forEach((button, index) => {
      button.disabled = true;

      if (index === question.answer) {
        button.classList.add("correct");
      }

      if (index === selectedIndex && index !== question.answer) {
        button.classList.add("incorrect");
      }
    });

    if (selectedIndex === question.answer) {
      score++;
      feedback.textContent = "Correct! " + question.message;
    } else {
      feedback.textContent = "Lovely try! " + question.message;
    }

    nextQuestionButton.disabled = false;
  }

  function showQuizResult() {
    quizFinished = true;

    questionHeading.classList.add("hidden");
    questionCounter.classList.add("hidden");
    optionsContainer.classList.add("hidden");
    feedback.classList.add("hidden");
    nextQuestionButton.classList.add("hidden");

    resultContainer.classList.remove("hidden");
    quizRestartButton.classList.remove("hidden");

    const heading = document.createElement("h3");
    heading.textContent = "A little love quiz completed! 💖";

    const paragraph = document.createElement("p");
    paragraph.textContent =
      `Your score: ${score} / ${questions.length}. ` +
      "No matter the score, the most beautiful answer is wishing " +
      "Mom and Dad a lifetime of happiness.";

    resultContainer.replaceChildren(heading, paragraph);

    createHeartBurst();
  }

  nextQuestionButton.addEventListener("click", () => {
    if (!answered || quizFinished) return;

    if (questionIndex < questions.length - 1) {
      questionIndex++;
      renderQuestion();
    } else {
      showQuizResult();
    }
  });

  function resetQuiz() {
    questionIndex = 0;
    score = 0;
    answered = false;
    quizFinished = false;

    renderQuestion();
  }

  quizRestartButton.addEventListener("click", resetQuiz);

  // ==========================================
  // PETAL ANIMATION
  // ==========================================

  const petalsContainer = document.getElementById("petals");
  let petalTimer = null;

  function createPetal() {
    if (document.hidden) return;

    const petal = document.createElement("span");
    petal.className = "petal";

    const size = 8 + Math.random() * 10;

    petal.style.left = `${Math.random() * 100}%`;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.5}px`;
    petal.style.animationDuration = `${8 + Math.random() * 8}s`;
    petal.style.opacity = `${0.25 + Math.random() * 0.45}`;

    petalsContainer.appendChild(petal);

    window.setTimeout(() => petal.remove(), 17000);
  }

  function startPetals() {
    if (petalTimer) return;

    petalTimer = window.setInterval(createPetal, 850);
  }

  function stopPetals() {
    if (!petalTimer) return;

    window.clearInterval(petalTimer);
    petalTimer = null;
  }

  startPetals();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopPetals();
    } else {
      startPetals();
    }
  });

  // ==========================================
  // FIREWORKS
  // ==========================================

  const fireworksContainer = document.getElementById("fireworks");
  let fireworksTimeouts = [];

  function burst(x, y, count = 30) {
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");
      particle.className = "firework-particle";

      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 140;

      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      const colors = [
        "#bd657a",
        "#c49a58",
        "#e8a8b6",
        "#f0d4a5",
        "#81394d"
      ];

      particle.style.left = `${x}%`;
      particle.style.top = `${y}%`;
      particle.style.background =
        colors[Math.floor(Math.random() * colors.length)];

      particle.style.setProperty("--tx", `${tx}px`);
      particle.style.setProperty("--ty", `${ty}px`);

      fireworksContainer.appendChild(particle);

      window.setTimeout(() => particle.remove(), 1300);
    }
  }

  function launchFireworks() {
    clearFireworks();

    burst(25, 30, 32);
    burst(75, 25, 32);
    burst(50, 65, 26);

    fireworksTimeouts.push(
      window.setTimeout(() => burst(50, 35, 36), 700)
    );
  }

  function createHeartBurst() {
    burst(50, 50, 22);
  }

  function clearFireworks() {
    fireworksTimeouts.forEach(window.clearTimeout);
    fireworksTimeouts = [];
    fireworksContainer.innerHTML = "";
  }

  // ==========================================
  // GALLERY FALLBACK
  // ==========================================

  document.querySelectorAll(".photo-card img").forEach((image) => {
    image.addEventListener("error", () => {
      image.style.display = "none";

      const card = image.closest(".photo-card");

      if (card) {
        card.style.background =
          "linear-gradient(135deg, #f3d9d7, #fff1df)";
      }
    });
  });

  // ==========================================
  // RESET EXPERIENCE
  // ==========================================

  function resetExperience() {
    if (transitionTimer) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    transitionLocked = false;

    screens.forEach((screen) => {
      screen.classList.remove("active", "screen-exit");
    });

    screens[0].classList.add("active");
    currentScreen = 0;

    updateNavigation();

    hiddenMessage.classList.add("hidden");
    revealButton.textContent = "Reveal My Message 💌";

    resetQuiz();
    clearFireworks();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Initial state
  renderQuestion();
});
