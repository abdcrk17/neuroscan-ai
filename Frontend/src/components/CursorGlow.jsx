import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CursorGlow = () => {
  // Initialisation hors de l'écran
  const cursorX = useMotionValue(-500);
  const cursorY = useMotionValue(-500);

  // Configuration du "ressort" (spring) pour un effet de suivi très fluide et organique (comme Antigravity)
  const springConfig = { damping: 35, stiffness: 200, mass: 0.5 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e) => {
      // On centre l'orbe sur la souris (l'orbe fait 600px par 600px, donc on soustrait 300)
      cursorX.set(e.clientX - 300);
      cursorY.set(e.clientY - 300);
    };

    window.addEventListener('mousemove', moveCursor);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
    };
  }, [cursorX, cursorY]);

  return (
    <motion.div
      style={{
        translateX: cursorXSpring,
        translateY: cursorYSpring,
        position: 'fixed',
        top: 0,
        left: 0,
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        // Un dégradé radial doux utilisant la couleur primaire du site (bleu médical)
        background: 'radial-gradient(circle, rgba(14, 165, 233, 0.18) 0%, rgba(14, 165, 233, 0) 60%)',
        filter: 'blur(50px)', // Effet de flou intense
        pointerEvents: 'none', // Pour ne pas bloquer les clics sur les éléments en dessous
        zIndex: 0, // Derrière le contenu principal
        willChange: 'transform', // Optimisation GPU
      }}
    />
  );
};

export default CursorGlow;
