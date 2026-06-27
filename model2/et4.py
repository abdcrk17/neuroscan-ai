import numpy as np
from PIL import Image
import tensorflow as tf

# Load model
model = tf.keras.models.load_model("neuroscan_model.h5")

# Test 3la image
def predict(image_path):
    img = Image.open(image_path).convert("RGB")
    img = img.resize((224, 224))
    img_array = np.array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    result = model.predict(img_array)[0][0]
    
    if result > 0.5:
        print(f"⚠️ TUMOR detected! (confidence: {result*100:.1f}%)")
    else:
        print(f"✅ No tumor! (confidence: {(1-result)*100:.1f}%)")

# Test b mri_scan.jpg dyalek
predict("mri_scan.jpg")