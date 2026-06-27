import tkinter as tk
from tkinter import filedialog
import numpy as np
from PIL import Image, ImageTk
import tensorflow as tf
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
        return img_original, "✅ No tumor detected!", "#a6e3a1", None, None

    gray = cv2.cvtColor(img_original, cv2.COLOR_BGR2GRAY)

    # Brain mask
    _, brain_mask = cv2.threshold(gray, 10, 255, cv2.THRESH_BINARY)
    kernel_big = np.ones((15, 15), np.uint8)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_CLOSE, kernel_big)
    brain_mask = cv2.morphologyEx(brain_mask, cv2.MORPH_OPEN, kernel_big)
    contours_brain, _ = cv2.findContours(brain_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    brain_contour = max(contours_brain, key=cv2.contourArea)
    brain_area_px = cv2.contourArea(brain_contour)

    # Tumor detection
    brain_only = cv2.bitwise_and(gray, gray, mask=brain_mask)
    blurred = cv2.GaussianBlur(brain_only, (15, 15), 0)
    _, max_val, _, _ = cv2.minMaxLoc(blurred)

    thresh_val = max_val * 0.80
    _, tumor_mask = cv2.threshold(blurred, thresh_val, 255, cv2.THRESH_BINARY)
    tumor_mask = cv2.bitwise_and(tumor_mask, brain_mask)

    kernel = np.ones((7, 7), np.uint8)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_CLOSE, kernel)
    tumor_mask = cv2.morphologyEx(tumor_mask, cv2.MORPH_OPEN, kernel)

    contours_tumor, _ = cv2.findContours(tumor_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    if not contours_tumor:
        return img_original, "⚠️ Tumor detected but could not measure", "#f9e2af", None, None

    largest_tumor = max(contours_tumor, key=cv2.contourArea)
    tumor_area_px = cv2.contourArea(largest_tumor)
    tumor_area_mm2 = tumor_area_px * (pixel_spacing_mm ** 2)
    brain_area_mm2 = brain_area_px * (pixel_spacing_mm ** 2)
    ratio = (tumor_area_px / brain_area_px) * 100

    # Ghir tumor f l7mar
    cv2.drawContours(img_original, [largest_tumor], -1, (0, 0, 255), 3)
    cv2.putText(img_original, f"Tumor: {tumor_area_mm2:.1f} mm2",
                (10, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 1)

    msg = f"⚠️ TUMOR detected!\n📏 Tumor: {tumor_area_mm2:.2f} mm²\n🧠 Brain: {brain_area_mm2:.1f} mm²\n📊 Ratio: {ratio:.2f}%\n🎯 Confidence: {result*100:.1f}%"
    return img_original, msg, "#f38ba8", tumor_area_mm2, ratio


def load_and_analyze():
    file_path = filedialog.askopenfilename(filetypes=[("Images", "*.jpg *.jpeg *.png")])
    if not file_path:
        return
    result_label.config(text="⏳ Analyzing...", fg="#f9e2af")
    root.update()

    img_result, msg, color, tumor_mm2, ratio = analyze_tumor(file_path)

    img_rgb = cv2.cvtColor(img_result, cv2.COLOR_BGR2RGB)
    img_pil = Image.fromarray(img_rgb).resize((500, 380))
    img_tk = ImageTk.PhotoImage(img_pil)
    img_label.config(image=img_tk)
    img_label.image = img_tk
    result_label.config(text=msg, fg=color)


root = tk.Tk()
root.title("🧠 NeuroScan — Brain Tumor Detector")
root.configure(bg="#1e1e2e")

tk.Label(root, text="🧠 NeuroScan", font=("Arial", 22, "bold"),
         bg="#1e1e2e", fg="#cdd6f4").pack(pady=10)
tk.Label(root, text="Brain Tumor Detection & Measurement",
         font=("Arial", 11), bg="#1e1e2e", fg="#a6adc8").pack()

tk.Button(root, text="🔍 Analyze MRI Image",
          font=("Arial", 13, "bold"),
          bg="#89b4fa", fg="#1e1e2e",
          padx=20, pady=8,
          command=load_and_analyze).pack(pady=15)

img_label = tk.Label(root, bg="#313244")
img_label.pack(padx=20)

result_label = tk.Label(root, text="Khtar MRI image bach tbda",
                         font=("Arial", 12), bg="#1e1e2e", fg="#a6adc8",
                         justify="center")
result_label.pack(pady=15)

root.mainloop()