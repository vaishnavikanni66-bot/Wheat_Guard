"""
train_model.py
=============
Train a CNN (MobileNetV2 transfer learning) + scikit-learn RandomForest fallback
on the Wheat Disease dataset.

Dataset structure expected:
  dataset/
    train/
      healthy/        *.jpg
      wheat_leaf_rust/
      wheat_stem_rust/
      wheat_yellow_rust/
      powdery_mildew/
      septoria/
      loose_smut/
    val/
      (same structure)

Steps:
  1. python train_model.py --dataset ./dataset
"""

import argparse
import os
import numpy as np
from pathlib import Path

# ─── scikit-learn metrics ────────────────────────────────────────────────────
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)
from sklearn.ensemble import RandomForestClassifier
import joblib

CLASSES = [
    "healthy",
    "wheat_leaf_rust",
    "wheat_stem_rust",
    "wheat_yellow_rust",
    "powdery_mildew",
    "septoria",
    "loose_smut",
]

TARGET_SIZE = (224, 224)


# ═══════════════════════════════════════════════════════════════════════════
#  FEATURE EXTRACTION (OpenCV-based, for sklearn fallback)
# ═══════════════════════════════════════════════════════════════════════════

def extract_features_opencv(img_path: str) -> np.ndarray:
    import cv2
    img = cv2.imread(img_path)
    if img is None:
        return np.zeros(16, dtype=np.float32)

    img    = cv2.resize(img, TARGET_SIZE)
    blur   = cv2.GaussianBlur(img, (5, 5), 0)
    hsv    = cv2.cvtColor(blur, cv2.COLOR_BGR2HSV)

    def mask_pct(lower, upper):
        m = cv2.inRange(hsv, np.array(lower), np.array(upper))
        return np.sum(m > 0) / (TARGET_SIZE[0] * TARGET_SIZE[1]) * 100

    gray = cv2.cvtColor(blur, cv2.COLOR_BGR2GRAY)
    lap_var = cv2.Laplacian(gray, cv2.CV_64F).var()

    return np.array([
        *cv2.mean(hsv)[:3],
        *cv2.mean(blur)[:3],
        *blur.reshape(-1, 3).std(axis=0),
        lap_var,
        mask_pct([25,40,40],[90,255,255]),   # green
        mask_pct([15,80,80],[35,255,255]),   # yellow
        mask_pct([5,80,60],[20,255,200]),    # brown
        mask_pct([0,0,180],[180,40,255]),    # white
    ], dtype=np.float32)


def load_dataset_sklearn(data_dir: Path):
    X, y = [], []
    for cls_idx, cls_name in enumerate(CLASSES):
        cls_dir = data_dir / cls_name
        if not cls_dir.exists():
            print(f"  [warn] Missing class dir: {cls_dir}")
            continue
        imgs = list(cls_dir.glob("*.jpg")) + list(cls_dir.glob("*.png"))
        print(f"  {cls_name}: {len(imgs)} images")
        for img_path in imgs:
            feat = extract_features_opencv(str(img_path))
            X.append(feat)
            y.append(cls_idx)
    return np.array(X), np.array(y)


# ═══════════════════════════════════════════════════════════════════════════
#  SKLEARN TRAINING
# ═══════════════════════════════════════════════════════════════════════════

def train_sklearn(dataset_dir: Path, model_out: Path):
    print("\n── Loading training features ──")
    X_train, y_train = load_dataset_sklearn(dataset_dir / "train")

    print("\n── Loading validation features ──")
    val_dir = dataset_dir / "val"
    if val_dir.exists():
        X_val, y_val = load_dataset_sklearn(val_dir)
    else:
        from sklearn.model_selection import train_test_split
        X_train, X_val, y_train, y_val = train_test_split(
            X_train, y_train, test_size=0.2, stratify=y_train, random_state=42
        )

    print(f"\nTrain: {len(X_train)}  Val: {len(X_val)}")

    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=None,
        class_weight="balanced",
        n_jobs=-1,
        random_state=42,
    )
    print("\n── Training RandomForest ──")
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_val)
    labels = list(range(len(CLASSES)))

    acc  = accuracy_score(y_val, y_pred)
    prec = precision_score(y_val, y_pred, labels=labels, average="weighted", zero_division=0)
    rec  = recall_score(y_val, y_pred, labels=labels, average="weighted", zero_division=0)
    f1   = f1_score(y_val, y_pred, labels=labels, average="weighted", zero_division=0)

    print(f"\n{'='*40}")
    print(f"  Accuracy  : {acc*100:.2f}%")
    print(f"  Precision : {prec*100:.2f}%")
    print(f"  Recall    : {rec*100:.2f}%")
    print(f"  F1-Score  : {f1*100:.2f}%")
    print(f"{'='*40}")
    print("\nClassification Report:")
    print(classification_report(y_val, y_pred, target_names=CLASSES, zero_division=0))
    print("Confusion Matrix:")
    print(confusion_matrix(y_val, y_pred))

    sklearn_path = model_out / "wheat_sklearn_model.pkl"
    joblib.dump(clf, str(sklearn_path))
    print(f"\n✓ sklearn model saved → {sklearn_path}")


# ═══════════════════════════════════════════════════════════════════════════
#  CNN TRAINING (Keras / TensorFlow)
# ═══════════════════════════════════════════════════════════════════════════

def train_keras_cnn(dataset_dir: Path, model_out: Path):
    try:
        import tensorflow as tf
        from tensorflow import keras
    except ImportError:
        print("TensorFlow not installed – skipping CNN training.")
        return

    print("\n── Preparing Keras data generators ──")

    train_ds = keras.preprocessing.image_dataset_from_directory(
        str(dataset_dir / "train"),
        class_names=CLASSES,
        image_size=TARGET_SIZE,
        batch_size=32,
        label_mode="int",
        shuffle=True,
        seed=42,
    )
    val_ds = keras.preprocessing.image_dataset_from_directory(
        str(dataset_dir / "val"),
        class_names=CLASSES,
        image_size=TARGET_SIZE,
        batch_size=32,
        label_mode="int",
        shuffle=False,
    )

    # Normalise + augment
    augment = keras.Sequential([
        keras.layers.RandomFlip("horizontal"),
        keras.layers.RandomRotation(0.15),
        keras.layers.RandomZoom(0.1),
    ])

    def prep(x, y):
        x = tf.cast(x, tf.float32) / 255.0
        x = augment(x, training=True)
        return x, y

    def prep_val(x, y):
        return tf.cast(x, tf.float32) / 255.0, y

    train_ds = train_ds.map(prep).prefetch(tf.data.AUTOTUNE)
    val_ds   = val_ds.map(prep_val).prefetch(tf.data.AUTOTUNE)

    # MobileNetV2 transfer learning
    base = keras.applications.MobileNetV2(
        input_shape=(*TARGET_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base.trainable = False   # freeze for initial training

    model = keras.Sequential([
        base,
        keras.layers.GlobalAveragePooling2D(),
        keras.layers.BatchNormalization(),
        keras.layers.Dense(256, activation="relu"),
        keras.layers.Dropout(0.4),
        keras.layers.Dense(len(CLASSES), activation="softmax"),
    ])

    model.compile(
        optimizer=keras.optimizers.Adam(1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    callbacks = [
        keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
        keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=3),
        keras.callbacks.ModelCheckpoint(
            str(model_out / "wheat_cnn_model.h5"),
            save_best_only=True,
        ),
    ]

    print("\n── Phase 1: Train head (base frozen) ──")
    model.fit(train_ds, validation_data=val_ds, epochs=20, callbacks=callbacks)

    # Fine-tune top layers of base
    base.trainable = True
    for layer in base.layers[:-30]:
        layer.trainable = False

    model.compile(
        optimizer=keras.optimizers.Adam(1e-5),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    print("\n── Phase 2: Fine-tuning top 30 layers ──")
    model.fit(train_ds, validation_data=val_ds, epochs=15, callbacks=callbacks)

    # Evaluate
    print("\n── Final evaluation ──")
    y_true, y_pred_raw = [], []
    for xb, yb in val_ds:
        preds = model.predict(xb, verbose=0)
        y_pred_raw.extend(np.argmax(preds, axis=1))
        y_true.extend(yb.numpy())

    y_true = np.array(y_true)
    y_pred = np.array(y_pred_raw)
    labels = list(range(len(CLASSES)))

    acc  = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)
    rec  = recall_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)
    f1   = f1_score(y_true, y_pred, labels=labels, average="weighted", zero_division=0)

    print(f"\n{'='*40}")
    print(f"  CNN Accuracy  : {acc*100:.2f}%")
    print(f"  CNN Precision : {prec*100:.2f}%")
    print(f"  CNN Recall    : {rec*100:.2f}%")
    print(f"  CNN F1-Score  : {f1*100:.2f}%")
    print(f"{'='*40}")
    print(classification_report(y_true, y_pred, target_names=CLASSES, zero_division=0))
    print(f"\n✓ CNN model saved → {model_out / 'wheat_cnn_model.h5'}")


# ═══════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", default="./dataset", help="Dataset root dir")
    parser.add_argument("--models",  default="./models",  help="Model output dir")
    parser.add_argument("--sklearn-only", action="store_true")
    args = parser.parse_args()

    dataset_dir = Path(args.dataset)
    model_dir   = Path(args.models)
    model_dir.mkdir(exist_ok=True)

    if not dataset_dir.exists():
        print(f"[ERROR] Dataset directory not found: {dataset_dir}")
        print("Please download the dataset – see README.md for instructions.")
        raise SystemExit(1)

    if not args.sklearn_only:
        train_keras_cnn(dataset_dir, model_dir)

    train_sklearn(dataset_dir, model_dir)
