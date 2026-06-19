# NeuroScan AI

React/Redux frontend, Express/MongoDB API,Python Keras

## Requirements

Node.js 18+
MongoDB on `mongodb://localhost:27017`
Python 3.10 || 3.11

## Run the application

# 1. Model service

cd C:\neuroscan-ai\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r model-service\requirements.txt
npm run model

# 2. Express API

cd C:\neuroscan-ai\backend
npm install
npm start

# 3. React frontend

cd C:\neuroscan-ai\Frontend
npm install --legacy-peer-deps
npm run dev

Open `http://localhost:5173`.
