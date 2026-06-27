import os
import numpy as np
from PIL import Image

dataset_path = "brain_tumor_dataset"
IMG_SIZE = 224

def load_images(folder, label):
    images = []
    labels = []
    for filename in os.listdir(folder):
        if filename.endswith(".jpg") or filename.endswith(".jpeg") or filename.endswith(".png"):
            img = Image.open(os.path.join(folder, filename))
            img = img.convert("RGB")  # ← had le fix! kolhom RGB
            img = img.resize((IMG_SIZE, IMG_SIZE))
            img_array = np.array(img)
            images.append(img_array)
            labels.append(label)
    return images, labels

yes_images, yes_labels = load_images(f"{dataset_path}/yes", label=1)
no_images, no_labels = load_images(f"{dataset_path}/no", label=0)

all_images = np.array(yes_images + no_images)
all_labels = np.array(yes_labels + no_labels)

print(f"Total images: {len(all_images)}")
print(f"Avec tumor: {len(yes_images)}")
print(f"Sans tumor: {len(no_images)}")
print(f"Shape dyal image: {all_images[0].shape}")