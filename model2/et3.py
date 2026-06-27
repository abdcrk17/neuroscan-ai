import numpy as np
from PIL import Image
import os
import tensorflow as tf
from tensorflow.keras import layers, models
from sklearn.model_selection import train_test_split

dataset_path = "brain_tumor_dataset"
IMG_SIZE = 224

# Load images
def load_images(folder, label):
    images, labels = [], []
    for filename in os.listdir(folder):
        if filename.endswith((".jpg", ".jpeg", ".png")):
            img = Image.open(os.path.join(folder, filename))
            img = img.convert("RGB")
            img = img.resize((IMG_SIZE, IMG_SIZE))
            images.append(np.array(img))
            labels.append(label)
    return images, labels

yes_imgs, yes_lbls = load_images(f"{dataset_path}/yes", 1)
no_imgs, no_lbls = load_images(f"{dataset_path}/no", 0)

X = np.array(yes_imgs + no_imgs) / 255.0  # Normalize
y = np.array(yes_lbls + no_lbls)

# Split train/test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# CNN Model
model = models.Sequential([
    layers.Conv2D(32, (3,3), activation='relu', input_shape=(224,224,3)),
    layers.MaxPooling2D(2,2),
    layers.Conv2D(64, (3,3), activation='relu'),
    layers.MaxPooling2D(2,2),
    layers.Flatten(),
    layers.Dense(128, activation='relu'),
    layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

print("Bda training...")
model.fit(X_train, y_train, epochs=10, validation_data=(X_test, y_test))

# Save model
model.save("neuroscan_model.h5")
print("Model saved!")