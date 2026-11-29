# Email Spam Checker Web Application
import os
import pickle
import re
import nltk
from flask import Flask, jsonify, render_template, request
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

nltk.download("stopwords", quiet=True)
app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "models", "model.pkl"), "rb") as f:
    model = pickle.load(f)
with open(os.path.join(BASE_DIR, "models", "vectorizer.pkl"), "rb") as f:
    vectorizer = pickle.load(f)

STOPWORDS = set(stopwords.words("english"))
STEMMER = PorterStemmer()

# Class 1 is spam, class 0 is ham (confirmed from the trained model)
SPAM_CLASS = int(model.classes_.tolist().index(1))


def preprocess(text):
    text = text.lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    tokens = [t for t in text.split() if t and t not in STOPWORDS]
    tokens = [STEMMER.stem(t) for t in tokens]
    return " ".join(tokens)


UNKNOWN_WORD_THRESHOLD = 0.7
MIN_GIBBERISH_LENGTH = 8


def unknown_word_ratio(message):
    tokens = preprocess(message).split()
    if not tokens:
        return 0.0
    vocab = vectorizer.vocabulary_
    unknown = sum(1 for t in tokens if t not in vocab)
    return unknown / len(tokens)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True)
    message = ""
    if data:
        message = str(data.get("message", "")).strip()
    else:
        message = str(request.form.get("message", "")).strip()

    if not message:
        return jsonify({"error": "Please paste some text to check."}), 400

    features = vectorizer.transform([preprocess(message)])
    probabilities = model.predict_proba(features)[0]
    spam_probability = float(probabilities[SPAM_CLASS])

    ratio = unknown_word_ratio(message)
    if len(message) >= MIN_GIBBERISH_LENGTH and ratio >= UNKNOWN_WORD_THRESHOLD:
        spam_probability = max(spam_probability, 0.95)

    label = "Spam" if spam_probability >= 0.5 else "Not Spam"

    return jsonify(
        {
            "label": label,
            "spam_probability": round(spam_probability, 4),
            "spam_score": round(spam_probability * 10, 2),
            "message_length": len(message),
            "unknown_word_ratio": round(ratio, 2),
        }
    )


if __name__ == "__main__":
     port = int(os.environ.get("PORT", 5000))
     app.run(host="0.0.0.0", port=port, debug=True)
