import numpy as np
from PIL import Image
import P as tf
import cv2

model = tf.keras.models.load_model("neuroscan_model.h5")

def analyze_tumor(image_path, pixel_spacing_mm=0.796):
    img_original = cv2.imread(image_path)
    img_rgb = cv2.cvtColor(img_original, cv2.COLOR_BGR2RGB)
    
    # Predict
    img_resized = cv2.resize(img_rgb, (224, 224))
    img_array = np.array(img_resized) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    result = model.predict(img_array, verbose=0)[0][0]
    
    if result <= 0.5:
        print("✅ No tumor detected!")
        return
    
    print(f"⚠️ TUMOR detected! (confidence: {result*100:.1f}%)")
    
    gray = cv2.cvtColor(img_original, cv2.COLOR_BGR2GRAY)
    
    # ── Étape 1: Brain mask ──
    _, brain_mask = cv2.threshold(gray, 10, 255, cv2.THRESH_BINARY)
    kernel_big = np.ones((15,15), np.uint8)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_CLOSE, kernel_big)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_OPEN, kernel_big)
    contours_brain, _ = cv2.findContours(brain_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    brain_contour = max(contours_brain, key=cv2.contourArea)
    brain_area_px = cv2.contourArea(brain_contour)
    
    # ── Étape 2: Tumor detection ──
    brain_only = cv2.bitwise_and(gray, gray, mask=brain_mask)
    blurred = cv2.GaussianBlur(brain_only, (15, 15), 0)
    _, max_val, _, max_loc = cv2.minMaxLoc(blurred)
    
    # Threshold d9i9 - 85% dyal max brightness
    thresh_val = max_val * 0.70
    _, tumor_mask = cv2.threshold(blurred, thresh_val, 255, cv2.THRESH_BINARY)
    
    # Ghir dakhel brain
    tumor_mask = cv2.bitwise_and(tumor_mask, brain_mask)
    
    # Clean
    kernel = np.ones((7,7), np.uint8)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_CLOSE, kernel)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_OPEN, kernel)
    
    contours_tumor, _ = cv2.findContours(tumor_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours_tumor:
        print("⚠️ Could not measure size")
        return
    
    largest_tumor = max(contours_tumor, key=cv2.contourArea)
    tumor_area_px = cv2.contourArea(largest_tumor)
    tumor_area_mm2 = tumor_area_px * (pixel_spacing_mm ** 2)
    
    # ── Dessiner - ghir tumor f l7mar, brain matrsomch ──
    cv2.drawContours(img_original, [largest_tumor], -1, (0, 0, 255), 3)
    
    cv2.putText(img_original, f"Tumor: {tumor_area_mm2:.1f} mm2",
                (10, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 255), 2)
    
    print(f"🧠 Brain area: {brain_area_px * (pixel_spacing_mm**2):.1f} mm²")
    print(f"📏 Tumor size: {tumor_area_mm2:.2f} mm²")
    print(f"📊 Tumor/Brain ratio: {(tumor_area_px/brain_area_px)*100:.2f}%")
    
    cv2.imwrite("result.jpg", img_original)
    print("✅ Result saved: result.jpg")

analyze_tumor("mri_scan.jpg")