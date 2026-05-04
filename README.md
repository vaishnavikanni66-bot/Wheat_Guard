# 🌾 WheatGuard AI — Intelligent Wheat Disease Diagnosis

A full-stack web application (Flask + HTML/CSS/JS) with a CNN ML backend for detecting wheat diseases from images using OpenCV preprocessing and scikit-learn evaluation metrics. Works as a **mobile PWA** installable from any browser.

---

## 📁 Project Structure

```
wheat-guard-backend/
├── app.py                  ← Flask backend (main entry point)
├── train_model.py          ← CNN/RandomForest training script
├── requirements.txt
├── database/
│   └── wheatguard.db       ← SQLite (auto-created on first run)
├── models/
│   ├── wheat_cnn_model.h5  ← Keras CNN (after training)
│   └── wheat_sklearn_model.pkl  ← sklearn fallback (after training)
├── uploads/                ← Uploaded images (temp)
├── static/
│   ├── css/style.css
│   ├── js/
│   │   ├── i18n.js         ← EN/KN/HI translations
│   │   ├── app.js          ← Shared utilities
│   │   ├── dashboard.js
│   │   └── history.js
│   ├── assets/             ← wheat-logo.png, images
│   ├── manifest.json       ← PWA manifest
│   └── sw.js               ← Service worker (offline support)
└── templates/
    ├── base.html
    ├── index.html          ← Login / Register
    ├── dashboard.html      ← Diagnosis upload
    └── history.html        ← Diagnosis history + metrics
```

---

## 🗄️ Database (SQLite — User-Friendly)

SQLite is used — **no installation required**, no server to run.  
The database file `database/wheatguard.db` is created automatically when the app starts.

### Tables

| Table | Purpose |
|-------|---------|
| `users` | username, hashed password, preferred language |
| `diagnoses` | all diagnosis results per user, image stored as base64 |
| `model_metrics` | saved training run metrics |

### Viewing the database (GUI)

Install **DB Browser for SQLite** (free): https://sqlitebrowser.org  
Then open `database/wheatguard.db` to browse/edit data visually.

---

## 🌿 Dataset Setup

### Option A — Kaggle Wheat Disease Dataset (Recommended)

1. Go to: https://www.kaggle.com/datasets/kushagra3204/wheat-diseases
2. Click **Download** (requires free Kaggle account)
3. Extract to a folder named `dataset/` inside this project:

```
wheat-guard-backend/
└── dataset/
    ├── train/
    │   ├── healthy/
    │   ├── wheat_leaf_rust/
    │   ├── wheat_stem_rust/
    │   ├── wheat_yellow_rust/
    │   ├── powdery_mildew/
    │   ├── septoria/
    │   └── loose_smut/
    └── val/
        └── (same structure)
```

### Option B — PlantVillage Dataset

1. Go to: https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset
2. Download and filter wheat classes
3. Organize into the same folder structure above

### Option C — Roboflow Wheat Dataset

1. Sign up at https://roboflow.com (free tier available)
2. Search "wheat disease" datasets
3. Export as folder format with train/val split

> **Note:** Without a dataset, the app works immediately using a built-in **colour-heuristic classifier** that detects disease indicators (yellow rust staining, brown lesions, white powdery patches) using OpenCV colour segmentation.

---

## 🔧 VS Code Setup (Step-by-Step)

### Prerequisites

Install these first:
- Python 3.10 or higher → https://www.python.org/downloads/
- VS Code → https://code.visualstudio.com/
- Git (optional) → https://git-scm.com/

### Step 1 — Open Project in VS Code

```
File → Open Folder → select wheat-guard-backend/
```

### Step 2 — Install Recommended VS Code Extensions

Press `Ctrl+Shift+X` and install:
- **Python** (Microsoft)
- **Pylance**
- **SQLite Viewer** (for viewing the database)

### Step 3 — Create Python Virtual Environment

Open the **VS Code Terminal** (`Ctrl+` `` ` ``):

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` in your terminal prompt.

### Step 4 — Install Python Dependencies

```bash
pip install -r requirements.txt
```

> To enable CNN training (optional):
> ```bash
> pip install tensorflow>=2.15.0
> ```

### Step 5 — Copy Static Assets

Copy your wheat images from the original project into `static/assets/`:
```
wheat-farming.jpg, wheat-grains.jpg, wheat-logo.png, anime-farmer.jpg
```
(These are already included if you used the provided zip)

### Step 6 — Run the App

```bash
python app.py
```

You will see:
```
Database initialised at database/wheatguard.db
Using built-in colour-heuristic classifier
 * Running on http://0.0.0.0:5000
```

Open http://localhost:5000 in your browser.

### Step 7 — Train the Model (after setting up dataset)

```bash
# Train only the sklearn RandomForest (fast, no GPU needed):
python train_model.py --dataset ./dataset --sklearn-only

# Train CNN + sklearn (requires tensorflow, ~30 min on GPU):
python train_model.py --dataset ./dataset
```

After training, restart the app — it will automatically load the trained model.

---

## 🚀 Connect Dataset to the App

1. Train the model: `python train_model.py --dataset ./dataset`
2. Trained models are saved to `models/`:
   - `models/wheat_sklearn_model.pkl` (RandomForest)
   - `models/wheat_cnn_model.h5` (CNN, if TensorFlow available)
3. Restart the Flask app: `python app.py`
4. The app auto-detects and loads the best available model (CNN > sklearn > heuristic)

---

## 📱 Mobile App (PWA Installation)

WheatGuard AI is a **Progressive Web App** — install it on any smartphone without an app store.

### Android (Chrome)
1. Open http://your-server-ip:5000 in Chrome
2. Tap the **⋮ menu → Add to Home Screen**
3. Tap **Add** — the app appears on your home screen

### iPhone / iPad (Safari)
1. Open the URL in Safari
2. Tap the **Share button** (box with arrow)
3. Scroll down → tap **Add to Home Screen**
4. Tap **Add**

### Features when installed as PWA
- Full-screen experience (no browser bars)
- Works offline for static pages
- Camera access for direct wheat photo capture
- Push notification support (future)

### Run on Local Network (for mobile access)
```bash
# Get your local IP (Windows):
ipconfig

# Get your local IP (macOS/Linux):
ifconfig

# The app already listens on 0.0.0.0:5000
# Access from phone: http://192.168.x.x:5000
```

---

## 🏭 Production Deployment

```bash
# Use gunicorn instead of Flask dev server:
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Or with environment variables:
FLASK_DEBUG=0 PORT=8080 gunicorn -w 4 -b 0.0.0.0:8080 app:app
```

---

## 🧪 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Create account |
| POST | `/api/login` | Login |
| POST | `/api/logout` | Logout |
| GET | `/api/me` | Current user info |
| POST | `/api/diagnose` | Upload image, get diagnosis |
| GET | `/api/history` | All past diagnoses |
| GET | `/api/history/<id>` | Single diagnosis detail |
| GET | `/api/metrics` | ML evaluation metrics |
| POST | `/api/language` | Set preferred language |

---

## 🔬 ML Pipeline

```
Image Upload
     │
     ▼
OpenCV Preprocessing
  ├─ Resize to 224×224
  ├─ Gaussian blur (noise reduction)
  ├─ HSV colour segmentation
  │   ├─ Green mask (healthy vegetation)
  │   ├─ Yellow mask (yellow rust)
  │   ├─ Brown mask (leaf/stem rust)
  │   └─ White mask (powdery mildew)
  └─ Laplacian variance (texture)
     │
     ▼
Feature Vector (16 features)
     │
     ├─ CNN Model (if trained) → MobileNetV2 transfer learning
     │
     └─ RandomForest (sklearn fallback) → 200 trees, balanced classes
          │
          ▼
     Prediction + Confidence
          │
          ▼
     scikit-learn Metrics
     (accuracy, precision, recall, F1, confusion matrix)
```

---

## 🌐 Supported Languages

| Code | Language |
|------|----------|
| `en` | English |
| `kn` | Kannada (ಕನ್ನಡ) |
| `hi` | Hindi (हिन्दी) |

---

## 🐛 Troubleshooting

**Port already in use:**
```bash
# Change port:
PORT=5001 python app.py
```

**OpenCV import error:**
```bash
pip install opencv-python-headless  # use this on servers without display
```

**TensorFlow not found:**  
The app works without TensorFlow — it falls back to sklearn or heuristic. Install TensorFlow only if you want CNN training.

**Database locked:**  
Stop all running instances of the app first, then restart.
