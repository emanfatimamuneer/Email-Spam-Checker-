<p align="center">
  <img src="preview.jpg" alt="Email Spam Checker preview" width="600">
</p>
<p align="center">
  <img src="preview-1.jpg" alt="Email Spam Checker Result" width="800">
</p>
<h1 align="center">Email Spam Checker</h1>

<p align="center">
  <em>Check whether a message looks safe or suspicious using machine learning.</em>
</p>

<p align="center">
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.x-3776AB.svg?logo=python&logoColor=white" alt="Python"></a>
  <a href="https://flask.palletsprojects.com/"><img src="https://img.shields.io/badge/Flask-3.1-000000.svg?logo=flask&logoColor=white" alt="Flask"></a>
  <a href="https://scikit-learn.org/"><img src="https://img.shields.io/badge/scikit--learn-1.9-F7931E.svg?logo=scikit-learn&logoColor=white" alt="Scikit-learn"></a>
  <a href="https://www.nltk.org/"><img src="https://img.shields.io/badge/NLTK-3.10-154F5C.svg" alt="NLTK"></a>
</p>

---

Email Spam Checker is a Flask-based web application that classifies a submitted email or message as **Spam** or **Not Spam** using a trained **Multinomial Naive Bayes** model and a **TF-IDF vectorizer**.

The application combines machine-learning prediction with lightweight message analysis to present the result through a modern, responsive interface.

## Features

- **Spam classification** — Predicts whether submitted text is Spam or Not Spam.
- **TF-IDF text representation** — Converts preprocessed text into numerical features before prediction.
- **Multinomial Naive Bayes** — Uses the trained classification model stored in `models/model.pkl`.
- **Text preprocessing** — Lowercases text, removes non-letter characters, removes English stopwords, and applies Porter stemming.
- **Spam score** — Converts the predicted spam probability into a simple 0–10 score for the interface.
- **Message analysis** — Displays lightweight indicators for trigger words, formatting suspicion, and links.
- **Unknown-word heuristic** — Flags highly unfamiliar text with a conservative spam-probability adjustment.
- **Interactive UI** — Submit a message and receive the prediction without reloading the page.
- **Animated interface** — Includes a Three.js visual in the hero section.

## How it works

The application follows this prediction pipeline:

```text
User enters a message
        ↓
Flask receives the message
        ↓
Text preprocessing
        ↓
TF-IDF vectorization
        ↓
Multinomial Naive Bayes
        ↓
Spam probability
        ↓
Spam / Not Spam
        ↓
Result displayed in the web interface
```

### 1. Text preprocessing

Before prediction, the message is:

1. Converted to lowercase
2. Stripped of non-letter characters
3. Split into tokens
4. Filtered using English stopwords
5. Stemmed using `PorterStemmer`

### 2. Feature extraction

The processed message is transformed using the saved `TfidfVectorizer`.

The project vectorizer was configured with a maximum vocabulary of **3,000 features** and word-level unigram features.

### 3. Classification

The transformed text is passed to the trained `MultinomialNB` classifier.

The application uses the model's probability for the spam class to calculate:

- Classification label
- Spam probability
- Spam score from 0 to 10

## Project structure

```text
spam-detector/
│
├── models/
│   ├── model.pkl
│   └── vectorizer.pkl
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── script.js
│       └── three.min.js
│
├── templates/
│   └── index.html
│
├── spam.csv
├── app.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Dataset

The repository contains `spam.csv`, which has **5,572 records**.

The dataset uses:

| Column | Description |
|---|---|
| `v1` | Message class: `ham` or `spam` |
| `v2` | Message text |

The remaining columns in the original CSV are unused/empty metadata columns.

## Installation

### Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd spam-detector
```

### Create a virtual environment

Windows:

```powershell
python -m venv .venv
.venv\Scripts\activate
```

macOS / Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Install dependencies

```bash
pip install -r requirements.txt
```

## NLTK setup

The application uses the English NLTK stopword corpus.

If the stopwords resource is not already installed, run:

```python
import nltk
nltk.download("stopwords")
```

## Quick start

Start the Flask application:

```bash
python app.py
```

The application will start locally. Open the address shown by Flask in your browser.

The main page is available at:

```text
/
```

Prediction requests are handled by:

```text
POST /predict
```

The endpoint accepts JSON in this format:

```json
{
  "message": "Your message goes here"
}
```

A successful response contains:

```json
{
  "label": "Not Spam",
  "spam_probability": 0.1234,
  "spam_score": 1.23,
  "message_length": 25,
  "unknown_word_ratio": 0.12
}
```

## Model

The trained classifier is:

```text
MultinomialNB
```

The text representation is:

```text
TfidfVectorizer
```

The saved model files are:

```text
models/model.pkl
models/vectorizer.pkl
```

The application loads both files when Flask starts.

> **Note:** The serialized model and vectorizer should be used with compatible versions of scikit-learn. The project's `requirements.txt` pins scikit-learn to `1.9.0`.

## Result interpretation

The application uses the spam probability to determine the final label:

```text
spam probability >= 0.50
        ↓
      Spam

spam probability < 0.50
        ↓
    Not Spam
```

The UI also converts the probability into a score:

```text
spam probability × 10 = spam score
```

For example:

```text
0.04 → 0.4 / 10
0.75 → 7.5 / 10
0.95 → 9.5 / 10
```

## Message indicators

In addition to the ML prediction, the frontend provides three visual indicators:

| Indicator | What it checks |
|---|---|
| Spam Trigger Words | Presence of predefined suspicious words/phrases |
| Formatting Suspicion | Amount of uppercase text |
| Link Analysis | Presence of URLs |

These indicators are **UI-level heuristics** and are separate from the trained classifier's prediction.

## API

### `GET /`

Returns the main Email Spam Checker interface.

### `POST /predict`

Accepts a message and returns the classification result.

Example:

```bash
curl -X POST http://127.0.0.1:5000/predict ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"Congratulations! You won a free prize. Click here now!\"}"
```

## Development

The main Flask application is located in:

```text
app.py
```

Frontend files are located in:

```text
templates/index.html
static/css/style.css
static/js/script.js
```

The machine-learning artifacts are located in:

```text
models/
```

To modify the prediction logic, edit the `/predict` route and the preprocessing functions in `app.py`.

To modify the interface, edit the HTML, CSS, and JavaScript files.

## Deployment

The application is structured as a Flask web application and can be deployed to a Python-compatible hosting service.

For production deployment, use a production WSGI server instead of Flask's development server.

For example, a typical production command can be configured as:

```bash
gunicorn app:app
```

Make sure your deployment environment has:

- Python installed
- Dependencies from `requirements.txt`
- `models/model.pkl`
- `models/vectorizer.pkl`
- NLTK English stopwords available

## Future improvements

- [ ] Add confidence/explanation details for individual predictions
- [ ] Improve handling of multilingual messages
- [ ] Add URL/domain analysis
- [ ] Add email header analysis
- [ ] Add model comparison and evaluation dashboard
- [ ] Add automated tests
- [ ] Add production deployment configuration
- [ ] Add a dedicated model-training pipeline
- [ ] Add prediction history for users

## License

No license file is currently included in the project. Add a `LICENSE` file and update this section if you decide to publish the project under a specific open-source license.
