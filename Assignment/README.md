# Mini Name Screening Service

A lightweight backend service that screens names against a watchlist using fuzzy semantic matching. This service is designed to handle name variations, aliases, and token reordering without requiring a database.

## 🚀 Features

* **Fuzzy Matching:** Uses Levenshtein distance to detect typos and slight spelling variations.
* **Smart Normalization:** Handles case sensitivity, punctuation, and name reordering (e.g., "Smith Alex" matches "Alex Smith").
* **Alias Support:** processes multiple aliases per request and returns the single best match.
* **Defensive I/O:** Safely handles file reading/writing and skips processing if output already exists.

## 🛠️ Tech Stack

* **Runtime:** Node.js
* **Framework:** Express.js (for the REST API)
* **Core Logic:** Native JavaScript (No external heavy libraries for similarity to demonstrate logic understanding)

## 📂 Project Structure

```text
mini-screening-service/
├── src/
│   ├── app.js              # Entry point & API controller
│   ├── services/
│   │   ├── screener.js     # Core screening logic
│   │   └── fileHandler.js  # Safe file I/O operations
│   └── utils/
│       ├── normalizer.js   # String cleaning & token sorting
│       └── similarity.js   # Levenshtein distance algorithm
├── data/                   # Input data storage
├── output/                 # Generated results
└── watchlist.json          # Source of truth for screening
```

## ⚙️ Setup & Installation
Prerequisites: Ensure you have Node.js installed (v14+ recommended).

Install Dependencies:

```bash
npm install
```

Prepare Data:

Ensure watchlist.json exists in the root.

Ensure your input file exists at: `data/{userId}/{requestId}/input/input.json`.

## 🏃‍♂️ Usage
1. Start the Server
```bash
node src/app.js
```
The server will start on port 3000.

2. Trigger Screening
Send a POST request to initiate the screening process.

Endpoint: `POST /process/:userId/:requestId`

Example (cURL):

```bash
curl -X POST http://localhost:3000/process/user123/req001
```

3. Check Results
On success, the service generates two files in the output/ directory:

* `detailed.json`: Contains normalization details and top 3 matches.
* `consolidated.json`: Contains the final decision (EXACT_MATCH, POSSIBLE_MATCH, NO_MATCH).

## 🧠 Logic & Design Decisions
### Normalization Strategy
To handle names like "Alex Jon Smyth" vs "Smyth, Alex J.", the normalizer performs:

* **Cleaning:** Lowercase conversion & punctuation removal.
* **Tokenization:** Splitting string into an array of words.
* **Sorting:** Alphabetical sorting of tokens to ensure "Smith Alex" == "Alex Smith".

### Scoring Mechanism
Matches are classified based on similarity score (0.0 - 1.0):

* `>= 0.90`: EXACT_MATCH
* `0.75 - 0.89`: POSSIBLE_MATCH
* `< 0.75`: NO_MATCH

### Assumptions
* The input JSON structure always follows the schema provided in the prompt.
* The filesystem is accessible and writable.
