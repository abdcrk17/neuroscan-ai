import base64
import json
import os
import tempfile
from pathlib import Path

import cv2
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from tensorflow.keras.models import load_model, model_from_json

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_DIR = BASE_DIR / os.getenv("MODEL_DIRECTORY", "model upgraded")
SECONDARY_MODEL_PATH = BASE_DIR / "model2" / "neuroscan_model_inference.keras"
DEFAULT_CLASS_NAMES = ["glioma", "meningioma", "notumor", "pituitary"]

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

# The upgraded classifier's class order, supplied with the trained model.
UPGRADED_CLASS_ADVICE = {
    "abscess": "Suspicion d'abcès cérébral : évaluation médicale urgente requise.",
    "cyst": "Aspect compatible avec un kyste cérébral : avis neurologique recommandé.",
    "ependymoma": "Aspect compatible avec un épendymome : avis neurochirurgical recommandé.",
    "glioma": "Aspect compatible avec un gliome : avis neurochirurgical recommandé.",
    "meningioma": "Aspect compatible avec un méningiome : avis spécialisé recommandé.",
    "neurocytoma": "Aspect compatible avec un neurocytome : avis neurochirurgical recommandé.",
    "no_tumor": "Aucune tumeur détectée par le modèle. L'interprétation médicale reste nécessaire.",
    "oligodendroglioma": "Aspect compatible avec un oligodendrogliome : bilan spécialisé recommandé.",
    "pituitary": "Aspect compatible avec une tumeur hypophysaire : bilan endocrinologique recommandé.",
    "schwannoma": "Aspect compatible avec un schwannome : avis spécialisé recommandé.",
}

app = Flask(__name__)
CORS(app)


def load_class_names(expected_count):
    """Load the ordered output labels stored beside a model.

    Keras weight files only preserve the number of output neurons, not the
    class names used during training.  Keeping labels in a separate file
    prevents an output index from being shown as the wrong diagnosis.
    """
    labels_path = MODEL_DIR / "labels.json"
    if labels_path.is_file():
        labels = json.loads(labels_path.read_text(encoding="utf-8"))
    elif MODEL_DIR.name == "model":
        labels = DEFAULT_CLASS_NAMES
    else:
        raise RuntimeError(
            f"{labels_path} is required for this model. It must contain the "
            "ordered class names used during training."
        )

    if not isinstance(labels, list) or not all(
        isinstance(label, str) and label.strip() for label in labels
    ):
        raise RuntimeError(f"{labels_path} must be a JSON array of non-empty strings")
    if len(labels) != expected_count:
        raise RuntimeError(
            f"{labels_path} has {len(labels)} labels, but the model has "
            f"{expected_count} outputs."
        )
    return labels


def load_saved_model():
    config = json.loads((MODEL_DIR / "config.json").read_text(encoding="utf-8"))
    model = model_from_json(json.dumps(config))
    model.load_weights(MODEL_DIR / "model.weights.h5")
    output_count = int(model.output_shape[-1])
    has_input_multiplier = any(
        layer.get("class_name") == "Multiply"
        for layer in config.get("config", {}).get("layers", [])
    )
    return model, load_class_names(output_count), has_input_multiplier


MODEL, CLASS_NAMES, NORMALIZE_INPUT = load_saved_model()
SECONDARY_MODEL = load_model(SECONDARY_MODEL_PATH, compile=False)


def advice_for_role(class_name, language, user_role):
    if class_name in UPGRADED_CLASS_ADVICE:
        base_advice = UPGRADED_CLASS_ADVICE[class_name]
        if user_role == "patient":
            return [
                base_advice,
                "Votre médecin examinera ce résultat avec vous avant toute décision.",
            ]
        return [
            base_advice,
            "Corréler avec l'interprétation IRM, les séquences complémentaires et l'histoire clinique.",
            "Une confirmation spécialisée est nécessaire avant toute décision thérapeutique.",
        ]
    localized_advice = ADVICE.get(language, ADVICE["fr"]).get(class_name)
    if not localized_advice:
        localized_advice = {
            "fr": [
                f"Classe détectée : {class_name}",
                "Une interprétation médicale est requise.",
                "Discutez du résultat avec un professionnel de santé.",
            ],
            "en": [
                f"Detected class: {class_name}",
                "Medical interpretation is required.",
                "Discuss this result with a healthcare professional.",
            ],
            "ar": [
                f"الفئة المكتشفة: {class_name}",
                "التفسير الطبي مطلوب.",
                "ناقش هذه النتيجة مع مختص في الرعاية الصحية.",
            ],
        }.get(language, [
            f"Classe détectée : {class_name}",
            "Une interprétation médicale est requise.",
            "Discutez du résultat avec un professionnel de santé.",
        ])
    if user_role == "patient":
        return [
            localized_advice[0],
            {
                "fr": "Votre médecin examinera ce résultat avec vous.",
                "en": "Your clinician will review this result with you.",
                "ar": "سيقوم طبيبك بمراجعة هذه النتيجة معك.",
            }.get(language, "Votre médecin examinera ce résultat avec vous."),
        ]
    return localized_advice


def estimate_tumor_region(image, pixel_spacing_mm=0.796):
    """Estimate and annotate the brightest suspected region."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, brain_mask = cv2.threshold(gray, 10, 255, cv2.THRESH_BINARY)
    kernel_big = np.ones((15, 15), np.uint8)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_CLOSE, kernel_big)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_OPEN, kernel_big)
    brain_contours, _ = cv2.findContours(
        brain_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    if not brain_contours:
        return {"status": "unavailable", "reason": "Brain contour not found"}, None

    brain_contour = max(brain_contours, key=cv2.contourArea)
    brain_area_px = float(cv2.contourArea(brain_contour))
    if brain_area_px <= 0:
        return {"status": "unavailable", "reason": "Brain area is empty"}, None

    brain_only = cv2.bitwise_and(gray, gray, mask=brain_mask)
    blurred = cv2.GaussianBlur(brain_only, (15, 15), 0)
    _, max_value, _, _ = cv2.minMaxLoc(blurred)
    if max_value <= 0:
        return {"status": "unavailable", "reason": "No measurable intensity"}, None

    _, tumor_mask = cv2.threshold(
        blurred, max_value * 0.80, 255, cv2.THRESH_BINARY
    )
    tumor_mask = cv2.bitwise_and(tumor_mask, brain_mask)
    kernel = np.ones((7, 7), np.uint8)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_CLOSE, kernel)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_OPEN, kernel)
    tumor_contours, _ = cv2.findContours(
        tumor_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    if not tumor_contours:
        return {"status": "unavailable", "reason": "Suspected region not found"}, None

    tumor_contour = max(tumor_contours, key=cv2.contourArea)
    tumor_area_px = float(cv2.contourArea(tumor_contour))
    tumor_area_mm2 = tumor_area_px * (pixel_spacing_mm**2)
    ratio_percent = (tumor_area_px / brain_area_px) * 100

    annotated = image.copy()
    cv2.drawContours(annotated, [tumor_contour], -1, (0, 0, 255), 3)
    (center_x, center_y), radius = cv2.minEnclosingCircle(tumor_contour)
    cv2.circle(
        annotated,
        (int(center_x), int(center_y)),
        max(int(radius), 6),
        (0, 0, 255),
        2,
    )
    label = f"NeuroScan: {tumor_area_mm2:.1f} mm2"
    cv2.putText(
        annotated,
        label,
        (12, 28),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.65,
        (0, 0, 255),
        2,
        cv2.LINE_AA,
    )
    encoded, buffer = cv2.imencode(
        ".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 92]
    )
    annotated_base64 = (
        base64.b64encode(buffer).decode("ascii") if encoded else None
    )

    return {
        "status": "estimated",
        "tumor_area_px": tumor_area_px,
        "brain_area_px": brain_area_px,
        "tumor_area_mm2": tumor_area_mm2,
        "brain_area_mm2": brain_area_px * (pixel_spacing_mm**2),
        "ratio_percent": ratio_percent,
        "pixel_spacing_mm": pixel_spacing_mm,
        "method": "NeuroScan region estimation",
    }, annotated_base64


def predict_image(image_path):
    image_bgr = cv2.imread(str(image_path))
    if image_bgr is None:
        raise ValueError("The uploaded file is not a readable image")
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    image = cv2.resize(image_rgb, (224, 224)).astype(np.float32)
    if NORMALIZE_INPUT:
        image /= 255.0
    batch = np.expand_dims(image, axis=0)

    predictions = MODEL.predict(batch, verbose=0)[0]
    class_index = int(np.argmax(predictions))
    binary_probability = float(SECONDARY_MODEL.predict(batch, verbose=0)[0][0])
    tumor_detected = binary_probability > 0.5
    binary_confidence = (
        binary_probability if tumor_detected else 1.0 - binary_probability
    )
    if tumor_detected:
        measurement, annotated_image = estimate_tumor_region(image_bgr)
    else:
        measurement, annotated_image = {"status": "not_run"}, None

    return {
        "class": class_index,
        "class_name": CLASS_NAMES[class_index],
        "confidence": float(predictions[class_index] * 100),
        "all_predictions": {
            name: float(predictions[index]) for index, name in enumerate(CLASS_NAMES)
        },
        "binary_detection": {
            "tumor_detected": tumor_detected,
            "tumor_probability": binary_probability,
            "confidence": binary_confidence * 100,
        },
        "measurement": measurement,
        "annotated_image": (
            {"mime_type": "image/jpeg", "data": annotated_image}
            if annotated_image
            else None
        ),
        "models": {
            "classification": f"{MODEL_DIR.name} ({len(CLASS_NAMES)} classes)",
            "detection": "model2 binary CNN",
        },
    }


@app.get("/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "models": {
                "classification": "loaded",
                "binary_detection": "loaded",
            },
            "classification_model": MODEL_DIR.name,
            "classification_classes": CLASS_NAMES,
        }
    )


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
        user_role = request.form.get("user_role", "medecin")
        if user_role not in {"medecin", "patient"}:
            return jsonify({"error": "user_role must be medecin or patient"}), 400
        result["advice"] = advice_for_role(
            result["class_name"], language, user_role
        )
        return jsonify(result)
    except Exception as error:
        return jsonify({"error": str(error)}), 500
    finally:
        if temp_path:
            temp_path.unlink(missing_ok=True)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("MODEL_PORT", "5001")), debug=False)
