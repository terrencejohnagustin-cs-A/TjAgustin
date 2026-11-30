// ==========================================
// FLAGQUEST MAIN JAVASCRIPT
// ==========================================


// PAGE ELEMENTS

const pages = document.querySelectorAll(".page");

const menuButton = document.getElementById("menuButton");
const closeSidebar = document.getElementById("closeSidebar");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const navButtons = document.querySelectorAll(".nav-button");


// GAME MODE POP-UP

const modeSheet = document.getElementById("modeSheet");
const modeOverlay = document.getElementById("modeOverlay");
const modeOptions = document.querySelectorAll(".mode-option");
const selectedDifficultyText = document.getElementById("selectedDifficultyText");

let selectedDifficulty = "";
let selectedMode = "";


// GAME ELEMENTS

const questionCounter = document.getElementById("questionCounter");
const scoreDisplay = document.getElementById("scoreDisplay");
const progressBar = document.getElementById("progressBar");

const questionTitle = document.getElementById("questionTitle");
const questionFlag = document.getElementById("questionFlag");
const answerArea = document.getElementById("answerArea");
const feedbackMessage = document.getElementById("feedbackMessage");
const nextButton = document.getElementById("nextButton");
const gameModeLabel = document.getElementById("gameModeLabel");

const finalScore = document.getElementById("finalScore");
const resultMessage = document.getElementById("resultMessage");


// GAME VARIABLES

let countries = [];
let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;
let gameLength = 0;


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageId) {

    pages.forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");

    navButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    window.scrollTo(0, 0);
}


navButtons.forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });

});


// ==========================================
// SIDEBAR
// ==========================================

menuButton.addEventListener("click", () => {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("show");
});

closeSidebar.addEventListener("click", closeMenu);

sidebarOverlay.addEventListener("click", closeMenu);

function closeMenu() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");
}


// ==========================================
// DIFFICULTY SELECTION
// ==========================================

const difficultyCards = document.querySelectorAll(".difficulty-card");

difficultyCards.forEach(card => {

    card.addEventListener("click", () => {

        selectedDifficulty = card.dataset.difficulty;

        selectedDifficultyText.textContent =
            card.querySelector(".difficulty-name").textContent;

        openModeSheet();

    });

});


// ==========================================
// OPEN AND CLOSE MODE POP-UP
// ==========================================

function openModeSheet() {

    modeSheet.classList.add("show");
    modeOverlay.classList.add("show");

    modeSheet.setAttribute("aria-hidden", "false");

}

function closeModeSheet() {

    modeSheet.classList.remove("show");
    modeOverlay.classList.remove("show");

    modeSheet.setAttribute("aria-hidden", "true");

}

modeOverlay.addEventListener("click", closeModeSheet);


// ==========================================
// GAME MODE SELECTION
// ==========================================

modeOptions.forEach(option => {

    option.addEventListener("click", () => {

        selectedMode = option.dataset.mode;

        closeModeSheet();

        startGame();

    });

});


// ==========================================
// GET COUNTRIES BASED ON DIFFICULTY
// ==========================================

function getCountries() {

    if (selectedDifficulty === "easy") {
        return [...easyCountries];
    }

    if (selectedDifficulty === "normal") {
        return [...normalCountries];
    }

    if (selectedDifficulty === "hard") {
        return [...hardCountries];
    }

    if (selectedDifficulty === "all") {
        return [
            ...easyCountries,
            ...normalCountries,
            ...hardCountries
        ];
    }

    return [];
}


// ==========================================
// SHUFFLE ARRAY
// ==========================================

function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const randomIndex = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[randomIndex]] =
            [shuffled[randomIndex], shuffled[i]];

    }

    return shuffled;
}


// ==========================================
// START GAME
// ==========================================

function startGame() {

    countries = shuffleArray(getCountries());

    gameLength = countries.length;

    questions = countries.slice(0, gameLength);

    currentQuestion = 0;
    score = 0;
    answered = false;

    showPage("gamePage");

    displayQuestion();

}


// ==========================================
// GET FLAG IMAGE
// ==========================================

function getFlagURL(countryCode) {

    return `https://flagcdn.com/w320/${countryCode}.png`;

}


// ==========================================
// DISPLAY QUESTION
// ==========================================

function displayQuestion() {

    if (currentQuestion >= questions.length) {
        showResults();
        return;
    }

    answered = false;

    nextButton.disabled = true;
    feedbackMessage.textContent = "";
    answerArea.innerHTML = "";

    const country = questions[currentQuestion];

    questionCounter.textContent =
        `Question ${currentQuestion + 1} / ${gameLength}`;

    scoreDisplay.textContent = `Score: ${score}`;

    progressBar.style.width =
        `${(currentQuestion / gameLength) * 100}%`;

    questionFlag.style.display = "block";

    questionFlag.src = getFlagURL(country.code);
    questionFlag.alt = "Country flag";

    gameModeLabel.textContent = getModeName();

    if (selectedMode === "country") {
        renderCountryQuestion(country);
    }

    else if (selectedMode === "flag") {
        renderFlagQuestion(country);
    }

    else if (selectedMode === "type") {
        renderTypeQuestion(country);
    }

    else if (selectedMode === "flip") {
        renderFlipQuestion(country);
    }

    else if (selectedMode === "spell") {
        renderSpellQuestion(country);
    }

}


// ==========================================
// GET GAME MODE NAME
// ==========================================

function getModeName() {

    const names = {
        country: "Guess the Country",
        flag: "Guess the Flag",
        type: "Type It",
        flip: "Flip It",
        spell: "Spell It"
    };

    return names[selectedMode] || "FlagQuest";

}


// ==========================================
// GET RANDOM ANSWER CHOICES
// ==========================================

function getRandomChoices(correctCountry) {

    const otherCountries = countries.filter(country =>
        country.code !== correctCountry.code
    );

    const randomChoices = shuffleArray(otherCountries).slice(0, 3);

    randomChoices.push(correctCountry);

    return shuffleArray(randomChoices);

}


// ==========================================
// CHECK ANSWER
// ==========================================

function checkAnswer(selectedAnswer, correctAnswer, button) {

    if (answered) return;

    answered = true;

    const buttons = answerArea.querySelectorAll(".answer-option");

    buttons.forEach(answerButton => {
        answerButton.disabled = true;
    });

    if (selectedAnswer === correctAnswer) {

        score++;

        feedbackMessage.textContent = "Correct answer!";
        feedbackMessage.style.color = "#32b879";

        if (button) {
            button.classList.add("correct");
        }

    } else {

        feedbackMessage.textContent =
            `Incorrect! The answer is ${correctAnswer}.`;

        feedbackMessage.style.color = "#e45d69";

        if (button) {
            button.classList.add("incorrect");
        }

        buttons.forEach(answerButton => {

            if (answerButton.dataset.answer === correctAnswer) {
                answerButton.classList.add("correct");
            }

        });

    }

    scoreDisplay.textContent = `Score: ${score}`;

    nextButton.disabled = false;

}


// ==========================================
// MODE 1: GUESS THE COUNTRY
// ==========================================

function renderCountryQuestion(country) {

    questionTitle.textContent =
        "What country does this flag belong to?";

    questionFlag.style.display = "block";

    const choices = getRandomChoices(country);

    choices.forEach(choice => {

        const button = document.createElement("button");

        button.className = "answer-option";
        button.textContent = choice.name;
        button.dataset.answer = choice.name;

        button.addEventListener("click", () => {
            checkAnswer(choice.name, country.name, button);
        });

        answerArea.appendChild(button);

    });

}


// ==========================================
// MODE 2: GUESS THE FLAG
// ==========================================

function renderFlagQuestion(country) {

    questionTitle.textContent =
        `Which flag belongs to ${country.name}?`;

    questionFlag.style.display = "none";

    const choices = getRandomChoices(country);

    choices.forEach(choice => {

        const button = document.createElement("button");

        button.className = "answer-option";
        button.dataset.answer = choice.name;

        const flagImage = document.createElement("img");

        flagImage.src = getFlagURL(choice.code);
        flagImage.alt = "Flag";
        flagImage.className = "answer-flag";

        button.appendChild(flagImage);

        button.addEventListener("click", () => {
            checkAnswer(choice.name, country.name, button);
        });

        answerArea.appendChild(button);

    });

}


// ==========================================
// MODE 3: TYPE IT
// ==========================================

function renderTypeQuestion(country) {

    questionTitle.textContent =
        "Type the name of this country.";

    questionFlag.style.display = "block";

    const input = document.createElement("input");

    input.type = "text";
    input.className = "answer-input";
    input.placeholder = "Enter country name";
    input.autocomplete = "off";

    const submitButton = document.createElement("button");

    submitButton.className = "primary-button";
    submitButton.textContent = "Submit Answer";

    submitButton.addEventListener("click", () => {

        const userAnswer = input.value.trim();

        if (userAnswer === "") {
            feedbackMessage.textContent = "Please enter an answer.";
            feedbackMessage.style.color = "#e45d69";
            return;
        }

        const isCorrect =
            userAnswer.toLowerCase() === country.name.toLowerCase();

        checkTypedAnswer(isCorrect, country.name);

    });

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            submitButton.click();
        }

    });

    answerArea.appendChild(input);
    answerArea.appendChild(submitButton);

}


// ==========================================
// MODE 4: FLIP IT
// ==========================================

function renderFlipQuestion(country) {

    questionTitle.textContent =
        "Look at the flag and reveal the country name.";

    questionFlag.style.display = "block";

    const revealButton = document.createElement("button");

    revealButton.className = "primary-button";
    revealButton.textContent = "Reveal Answer";

    revealButton.addEventListener("click", () => {

        if (answered) return;

        answered = true;

        feedbackMessage.textContent =
            `The country is ${country.name}.`;

        feedbackMessage.style.color = "var(--accent)";

        const correctButton = document.createElement("button");

        correctButton.className = "answer-option";
        correctButton.textContent = "I knew it";
        correctButton.addEventListener("click", () => {

            score++;
            scoreDisplay.textContent = `Score: ${score}`;

            feedbackMessage.textContent = "Point awarded!";
            correctButton.disabled = true;
            incorrectButton.disabled = true;

            nextButton.disabled = false;

        });

        const incorrectButton = document.createElement("button");

        incorrectButton.className = "answer-option";
        incorrectButton.textContent = "I didn't know";
        incorrectButton.addEventListener("click", () => {

            feedbackMessage.textContent =
                `The correct answer is ${country.name}.`;

            correctButton.disabled = true;
            incorrectButton.disabled = true;

            nextButton.disabled = false;

        });

        answerArea.appendChild(correctButton);
        answerArea.appendChild(incorrectButton);

    });

    answerArea.appendChild(revealButton);

}


// ==========================================
// MODE 5: SPELL IT
// ==========================================

function renderSpellQuestion(country) {

    questionTitle.textContent =
        "Spell the name of the country.";

    questionFlag.style.display = "block";

    const input = document.createElement("input");

    input.type = "text";
    input.className = "answer-input";
    input.placeholder = "Spell the country name";
    input.autocomplete = "off";

    const submitButton = document.createElement("button");

    submitButton.className = "primary-button";
    submitButton.textContent = "Check Spelling";

    submitButton.addEventListener("click", () => {

        const userAnswer = input.value.trim();

        if (userAnswer === "") {
            feedbackMessage.textContent = "Please enter your answer.";
            feedbackMessage.style.color = "#e45d69";
            return;
        }

        const normalize = value =>
            value.toLowerCase().replace(/[^a-z]/g, "");

        const isCorrect =
            normalize(userAnswer) === normalize(country.name);

        checkTypedAnswer(isCorrect, country.name);

    });

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            submitButton.click();
        }

    });

    answerArea.appendChild(input);
    answerArea.appendChild(submitButton);

}


// ==========================================
// CHECK TYPED ANSWERS
// ==========================================

function checkTypedAnswer(isCorrect, correctAnswer) {

    if (answered) return;

    answered = true;

    if (isCorrect) {

        score++;

        feedbackMessage.textContent = "Correct answer!";
        feedbackMessage.style.color = "#32b879";

    } else {

        feedbackMessage.textContent =
            `Incorrect! The answer is ${correctAnswer}.`;

        feedbackMessage.style.color = "#e45d69";

    }

    scoreDisplay.textContent = `Score: ${score}`;

    const input = answerArea.querySelector("input");
    const button = answerArea.querySelector("button");

    if (input) input.disabled = true;
    if (button) button.disabled = true;

    nextButton.disabled = false;

}


// ==========================================
// NEXT QUESTION
// ==========================================

nextButton.addEventListener("click", () => {

    if (!answered) return;

    currentQuestion++;

    displayQuestion();

});


// ==========================================
// SHOW RESULTS
// ==========================================

function showResults() {

    showPage("resultsPage");

    finalScore.textContent = `${score} / ${gameLength}`;

    const percentage = (score / gameLength) * 100;

    if (percentage >= 80) {
        resultMessage.textContent = "Excellent work!";
    }

    else if (percentage >= 50) {
        resultMessage.textContent = "Good job! Keep practicing.";
    }

    else {
        resultMessage.textContent = "Keep learning and try again!";
    }

}


// ==========================================
// PLAY AGAIN
// ==========================================

document.getElementById("playAgainButton").addEventListener("click", () => {
    startGame();
});


// ==========================================
// BACK TO HOME
// ==========================================

document.getElementById("backToHome").addEventListener("click", () => {
    showPage("homePage");
});

document.getElementById("resultHomeButton").addEventListener("click", () => {
    showPage("homePage");
});


// ==========================================
// LIGHT MODE SETTING
// ==========================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(isLight) {

    document.body.classList.toggle("light-mode", isLight);

    themeToggle.checked = isLight;

    localStorage.setItem("flagQuestLightMode", isLight);

}

const savedTheme = localStorage.getItem("flagQuestLightMode");

applyTheme(savedTheme === "true");

themeToggle.addEventListener("change", () => {

    applyTheme(themeToggle.checked);

});