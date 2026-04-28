import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Connecter le frontend au backend de développement
      // Toutes les requêtes commençant par /api iront vers le port du backend
      '/api': {
        target: 'http://localhost:5000', // Demandez à votre collègue sur quel port tourne Express (souvent 5000 ou 3000)
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
