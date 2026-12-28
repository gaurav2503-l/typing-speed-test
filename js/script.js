
console.log("JavaScript is connected!");

// STEP 1: Access HTML elements

const passageElement = document.getElementById("passage");
const typingInput = document.getElementById("typing-input");
const restartButton = document.getElementById("restart-btn");
const timerElement = document.getElementById("timer");

const durationButtons = document.querySelectorAll(".time-btn");
const historyList = document.getElementById("history-list");

const clearHistoryButton = document.getElementById("clear-history");


// STEP 2: Store original passage

let originalText = passageElement.innerText;

// Collection of passages

const passages = [

    "The quick brown fox jumps over the lazy dog.",

    "Technology has changed the way people communicate and learn.",

    "Success comes through consistent effort and continuous improvement.",

    "Programming teaches us how to solve problems logically.",

    "Practice makes a person perfect and improves confidence."

];


// STEP 3: Timer variables

let selectedDuration = 30;
let timeLeft = 30;
let timerInterval = null;
let testStarted = false;


// STEP 4: Display individual characters


function displayPassage() {

    passageElement.innerHTML = "";

    for (let i = 0; i < originalText.length; i++) {

        const span = document.createElement("span");

        span.innerText = originalText[i];

        span.classList.add("char");

        passageElement.appendChild(span);

    }

} // displayPassage ends here


function changePassage() {

    const randomIndex = Math.floor(
        Math.random() * passages.length
    );

    originalText = passages[randomIndex];

    passageElement.innerText = originalText;

    displayPassage();

} // changePassage ends here


displayPassage();


displayPassage();


// STEP 5: Countdown timer

function startTimer() {

    timerInterval = setInterval(function() {

        timeLeft--;

        timerElement.innerText = timeLeft;

        if (timeLeft <= 0) {

            timeLeft = 0;

            timerElement.innerText = 0;

            finishTest();

        }

    }, 1000);

}



// STEP 6: Detect user typing

typingInput.addEventListener("input", function() {

    const typedText = typingInput.value;

    // Start timer on first character

    if (!testStarted && typedText.length > 0) {

        testStarted = true;

        startTimer();

    }

    const characters = passageElement.querySelectorAll(".char");

    for (let i = 0; i < characters.length; i++) {

        characters[i].classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (i < typedText.length) {

            if (typedText[i] === originalText[i]) {

                characters[i].classList.add("correct");

            } else {

                characters[i].classList.add("incorrect");

            }

        } else if (i === typedText.length) {

            characters[i].classList.add("current");

        }

    }
    if (typedText.length >= originalText.length) {

    finishTest();

}

});


// STEP 7: Reset test


function resetTest() {

    clearInterval(timerInterval);

    timeLeft = selectedDuration;

    timerElement.innerText = timeLeft;

    testStarted = false;

    typingInput.value = "";

    typingInput.disabled = false;

    // Hide previous results
    resultsElement.hidden = true;

    // Clear previous results
    wpmElement.innerText = "0";

    accuracyElement.innerText = "0%";

    errorsElement.innerText = "0";

    mistypedKeysElement.innerHTML = "";

    displayPassage();

}


// STEP 8: Duration buttons

durationButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedDuration = Number(button.dataset.time);

        resetTest();

    });

});


// STEP 9: Restart button
restartButton.addEventListener("click", function() {

    changePassage();

    resetTest();

});

const resultsElement = document.getElementById("results");

const wpmElement = document.getElementById("wpm");

const accuracyElement = document.getElementById("accuracy");

const errorsElement = document.getElementById("errors");

const mistypedKeysElement = document.getElementById("mistyped-keys");

function finishTest() {

    // Stop countdown
    clearInterval(timerInterval);

    // Prevent further typing
    typingInput.disabled = true;

    // Get typed text
    const typedText = typingInput.value;

    // Calculate elapsed time
    const elapsedSeconds = Math.max(
        1,
        selectedDuration - timeLeft
    );

    // Count correct characters
    let correctCharacters = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (
            i < originalText.length &&
            typedText[i] === originalText[i]
        ) {
            correctCharacters++;
        }
    }

    // Calculate WPM
    const timeInMinutes = elapsedSeconds / 60;

    const wpm = Math.round(
        correctCharacters / 5 / timeInMinutes
    );

    // Calculate accuracy
    const accuracy = typedText.length === 0
        ? 0
        : (correctCharacters / typedText.length) * 100;

    // Calculate errors
    const errors = typedText.length - correctCharacters;

    // Display results
    wpmElement.innerText = wpm;

    accuracyElement.innerText = accuracy.toFixed(2) + "%";

    errorsElement.innerText = errors;
    saveResult(wpm, accuracy, errors);

displayHistory();


    // Find frequently mistyped keys

    const mistakes = {};

    for (let i = 0; i < typedText.length; i++) {

        if (
            i >= originalText.length ||
            typedText[i] !== originalText[i]
        ) {

            const key = typedText[i] === " "
                ? "Space"
                : typedText[i].toLowerCase();

            mistakes[key] = (mistakes[key] || 0) + 1;

        }
    }

    // Sort mistakes by frequency

    const sortedMistakes = Object.entries(mistakes)
        .sort((a, b) => b[1] - a[1]);

    // Display top five mistakes

    mistypedKeysElement.innerHTML = "";

    if (sortedMistakes.length === 0) {

        mistypedKeysElement.innerText = "No mistakes!";

    } else {

        sortedMistakes.slice(0, 5).forEach(function(item) {

            const p = document.createElement("p");

            p.innerText = item[0] + " : " + item[1] + " mistakes";

            mistypedKeysElement.appendChild(p);

        });

    }

    // Show results section

    resultsElement.hidden = false;

}
function saveResult(wpm, accuracy, errors) {

    let history = JSON.parse(
        localStorage.getItem("typingHistory")
    ) || [];

    const result = {

        wpm: wpm,

        accuracy: accuracy,

        errors: errors,

        duration: selectedDuration,

        passage: originalText,

        date: new Date().toLocaleString()

    };

    history.push(result);

    localStorage.setItem(
        "typingHistory",
        JSON.stringify(history)
    );

}
function displayHistory() {

    let history = JSON.parse(
        localStorage.getItem("typingHistory")
    ) || [];

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerText = "No previous tests yet.";

        return;

    }

    history.forEach(function(result) {

        const div = document.createElement("div");

        div.classList.add("history-item");

        const p = document.createElement("p");

        p.innerText =
            "WPM: " + result.wpm +
            " | Accuracy: " + result.accuracy.toFixed(2) +
            "% | Errors: " + result.errors +
            " | Duration: " + result.duration +
            " seconds | Date: " + result.date;

        div.appendChild(p);

        historyList.appendChild(div);

    });

}clearHistoryButton.addEventListener("click", function() {

    localStorage.removeItem("typingHistory");

    displayHistory();

});displayHistory();