import numpy as np
from PIL import Image
import matplotlib.pyplot as plt

# Load image
image = Image.open("mri_scan.jpg")

# Convertir l array dyal numbers
image_array = np.array(image)

# Chuf les infos
print("Taille (pixels):", image_array.shape)
print("Valeurs min/max:", image_array.min(), "/", image_array.max())

# Afficher l'image
plt.imshow(image_array, cmap='gray')
plt.title("MRI Scan")
plt.axis('off')
plt.show()