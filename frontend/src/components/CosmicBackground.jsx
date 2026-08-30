import React from "react";
import { motion } from "motion/react";

export default function CosmicBackground() {
  return (
    <div className="cosmic-bg">
      <motion.div
        className="aurora aurora-one"
        animate={{
          x: [0, 60, -20, 0],
          y: [0, -30, 40, 0],
          scale: [1, 1.15, 0.95, 1]
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <motion.div
        className="aurora aurora-two"
        animate={{
          x: [0, -50, 20, 0],
          y: [0, 35, -25, 0],
          scale: [1, 0.9, 1.1, 1]
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="star star-1" />
      <div className="star star-2" />
      <div className="star star-3" />
      <div className="star star-4" />
      <div className="star star-5" />
      <div className="star star-6" />
      <div className="star star-7" />
      <div className="star star-8" />
    </div>
  );
}