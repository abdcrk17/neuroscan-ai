# NeuroScan AI

React/Redux frontend, Express/MongoDB API, and a Python Keras inference worker.

## Requirements

- Node.js 18+
- MongoDB on `mongodb://localhost:27017`
- Python 3.10 or 3.11

## Run the application

Open three terminals:

```powershell
# 1. Model service
cd C:\neuroscan-ai\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r model-service\requirements.txt
npm run model
```

```powershell
# 2. Express API
cd C:\neuroscan-ai\backend
npm install
npm start
```

```powershell
# 3. React frontend
cd C:\neuroscan-ai\Frontend
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:5173`.

The Express API runs on port `5051`; the model worker runs on port `5001`.
The inference service runs two models:

- `model/config.json` + `model/model.weights.h5`: four-class tumor classification.
- `model2/neuroscan_model_inference.keras`: binary tumor confirmation.

### Switching to the upgraded model

The upgraded model has **10 output classes**, whereas the original model has
four. Keras does not save the class names inside the weights, so copy
`model upgraded/labels.json.example` to `model upgraded/labels.json` and replace
each placeholder with the class name at the same index used during training.
Then add this to `backend/.env` and restart the model worker:

```env
MODEL_DIRECTORY=model upgraded
```

The model worker validates that exactly ten labels are present before starting.
This prevents a prediction from being assigned an incorrect clinical label.
The API also forwards the authenticated user role to the model service; patient
responses are phrased for patients and clinician responses retain the detailed
recommendations.

When the second model detects a tumor, OpenCV also estimates the bright suspected
region's area and its ratio to the brain mask. This measurement is heuristic and
must not be treated as validated medical segmentation.

## Main API routes

- `POST /user/patient-register`
- `POST /user/doc-register`
- `POST /user/patient-login`
- `POST /user/doc-login`
- `GET /user/me`
- `POST /user/logout`
- `POST /api/analyses`
- `GET /api/analyses`
- `GET /api/analyses/:id`
- `GET /api/analyses/:id/image`
- `PATCH /api/analyses/:id/validate`
- `DELETE /api/analyses/:id`
