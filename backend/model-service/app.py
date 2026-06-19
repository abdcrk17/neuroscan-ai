import json
import os
import tempfile
from pathlib import Path

import cv2
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from tensorflow.keras.models import model_from_json

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_DIR = BASE_DIR / "model"
CLASS_NAMES = ["glioma", "meningioma", "notumor", "pituitary"]

ADVICE = {
    "en": {
        "glioma": ["Tumor detected", "Consult a neurosurgeon", "Request a treatment plan"],
        "meningioma": ["Possible benign tumor", "Schedule a neurology visit", "Monitor its evolution"],
        "notumor": ["No tumor detected", "Medical interpretation is still required", "Continue regular follow-up"],
        "pituitary": ["Pituitary anomaly detected", "See an endocrinologist", "Request hormone tests"],
    },
    "fr": {
        "glioma": ["Tumeur détectée", "Consulter un neurochirurgien", "Planifier le traitement"],
        "meningioma": ["Tumeur potentiellement bénigne", "Consulter en neurologie", "Surveiller l'évolution"],
        "notumor": ["Aucune tumeur détectée", "Interprétation médicale requise", "Poursuivre le suivi habituel"],
        "pituitary": ["Anomalie hypophysaire détectée", "Consulter un endocrinologue", "Réaliser un bilan hormonal"],
    },
    "ar": {
        "glioma": ["تم اكتشاف ورم", "استشر جراح أعصاب", "اطلب خطة علاج"],
        "meningioma": ["ورم محتمل حميد", "حدد موعدًا مع طبيب أعصاب", "راقب تطوره"],
        "notumor": ["لم يتم اكتشاف ورم", "يبقى التفسير الطبي ضروريًا", "واصل المتابعة المعتادة"],
        "pituitary": ["تم اكتشاف خلل في الغدة النخامية", "استشر طبيب الغدد", "قم بفحوصات الهرمونات"],
    },
}

app = Flask(__name__)
CORS(app)


def load_saved_model():
    config = json.loads((MODEL_DIR / "config.json").read_text(encoding="utf-8"))
    model = model_from_json(json.dumps(config))
    model.load_weights(MODEL_DIR / "model.weights.h5")
    return model


MODEL = load_saved_model()


def predict_image(image_path):
    image = cv2.imread(str(image_path))
    if image is None:
        raise ValueError("The uploaded file is not a readable image")
    image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    image = cv2.resize(image, (224, 224)).astype(np.float32) / 255.0
    predictions = MODEL.predict(np.expand_dims(image, axis=0), verbose=0)[0]
    class_index = int(np.argmax(predictions))
    return {
        "class": class_index,
        "class_name": CLASS_NAMES[class_index],
        "confidence": float(predictions[class_index] * 100),
        "all_predictions": {
            name: float(predictions[index]) for index, name in enumerate(CLASS_NAMES)
        },
    }


@app.get("/health")
def health():
    return jsonify({"status": "ok", "model": "loaded"})


@app.post("/predict")
def predict():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        return jsonify({"error": "No image uploaded"}), 400

    suffix = Path(uploaded.filename).suffix or ".img"
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            temp_path = Path(temp_file.name)
            uploaded.save(temp_file)
        result = predict_image(temp_path)
        language = request.form.get("language", "fr")
        result["advice"] = ADVICE.get(language, ADVICE["fr"])[result["class_name"]]
        return jsonify(result)
    except Exception as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if temp_path:
            temp_path.unlink(missing_ok=True)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("MODEL_PORT", "5001")), debug=False)
