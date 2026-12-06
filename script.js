let words = [];

// LETTER BANK

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let selectedLetters = [];

const letterBank = document.getElementById("letterBank");
const selectedDisplay = document.getElementById("selectedLetters");
const clearButton = document.getElementById("clearLetters");

// Create alphabet buttons
alphabet.split("").forEach(letter => {

    const button = document.createElement("button");

    button.textContent = letter;
    button.className = "letterButton";
    button.type = "button";

    button.addEventListener("click", () => {

        selectedLetters.push(letter.toLowerCase());

        displaySelectedLetters();

    });

    letterBank.appendChild(button);

});

// Display selected letters
function displaySelectedLetters() {

    selectedDisplay.innerHTML = "";

    if (selectedLetters.length === 0) {
        selectedDisplay.textContent = "No letters selected";
        return;
    }

    selectedLetters.forEach((letter, index) => {

        const tile = document.createElement("button");

        tile.textContent = letter.toUpperCase();
        tile.className = "selectedTile";
        tile.type = "button";

        tile.addEventListener("click", () => {

            selectedLetters.splice(index, 1);

            displaySelectedLetters();

        });

        selectedDisplay.appendChild(tile);

    });

}

// Clear selected letters
clearButton.addEventListener("click", () => {

    selectedLetters = [];

    displaySelectedLetters();

});

document.getElementById("dictionarySize").innerHTML =
    "Starting dictionary load...";

console.log("1. Starting fetch");

fetch("words.txt")
    .then(response => {

        console.log("2. Fetch completed");

        document.getElementById("dictionarySize").innerHTML =
            "Dictionary found. Reading file...";

        return response.text();
    })

    .then(data => {

        console.log("3. File read into memory");

        document.getElementById("dictionarySize").innerHTML =
            "Splitting into words...";

        words = data
            .split(/\r?\n/)
            .map(word => word.trim().toLowerCase())
            .filter(word => word.length > 0);

        console.log("4. Split completed");

        document.getElementById("dictionarySize").innerHTML =
            "Sorting dictionary...";

        words.sort();

        console.log("5. Sort completed");

        document.getElementById("dictionarySize").innerHTML =
            "Dictionary loaded: " + words.length + " words";
    })

    .catch(error => {

        console.log(error);

        document.getElementById("dictionarySize").innerHTML =
            "ERROR: " + error.name + " - " + error.message;
    });

// Check whether a word can be made from the selected letters
function canMakeWord(word, availableLetters) {

    let remaining = [...availableLetters];

    for (let letter of word) {

        let index = remaining.indexOf(letter);

        if (index === -1) {
            return false;
        }

        remaining.splice(index, 1);

    }

    return true;
}

function searchWords() {

    let start = document
        .getElementById("startLetter")
        .value
        .toLowerCase();

    let contains = document
        .getElementById("containsLetters")
        .value
        .toLowerCase();

    let length = document
        .getElementById("wordLength")
        .value;

    let pattern = document
        .getElementById("pattern")
        .value
        .toLowerCase();
  
    let maxResults = document
        .getElementById("maxResults")
        .value;

    let results = words.filter(word => {

        // Starting letter
        if (start && !word.startsWith(start)) {
            return false;
        }


        // Exact length
        if (length && word.length != length) {
            return false;
        }

        // Exclude 1, 2 and 3 letter words
        if (document.getElementById("excludeShortWords").checked) {
        if (word.length === 1 || word.length === 2 || word.length === 3) {
        return false;
          }
        }

        // Must contain letters
        for (let letter of contains) {
            if (!word.includes(letter)) {
                return false;
            }
        }

        // Check available letters
        if (selectedLetters.length > 0) {

          if (!canMakeWord(word, selectedLetters)) {
          return false;
            }
        }
      
        // Pattern matching
        if (pattern) {

          if (word.length !== pattern.length) {
            return false;
    }

          for (let i = 0; i < pattern.length; i++) {

            if (pattern[i] !== "?" &&
              pattern[i] !== word[i]) {
              return false;
            }
          }
        }

        return true;
    });

let totalResults = results.length;

if (maxResults && results.length > maxResults) {
    results = results.slice(0, maxResults);
}


// Register the service worker for offline use
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(registration => {
                console.log("Service worker registered:", registration.scope);
            })
            .catch(error => {
                console.log("Service worker registration failed:", error);
            });
    });
}

document.getElementById("count").innerHTML =
    "Showing " + results.length +
    " of " + totalResults + " words found";


document.getElementById("results").innerHTML =
    results.join("<br>");
}

