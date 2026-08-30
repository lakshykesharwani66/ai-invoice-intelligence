import React from "react";
import { motion } from "motion/react";

export default function BlackHole() {
  return (
    <div className="blackhole-container">

      <motion.div
        className="blackhole-glow blackhole-glow-one"
        animate={{
          rotate: 360
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      <motion.div
        className="blackhole-glow blackhole-glow-two"
        animate={{
          rotate: -360
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      <motion.div
        className="blackhole-core"
        animate={{
          scale: [1, 1.08, 1],
          boxShadow: [
            "0 0 40px rgba(139,92,246,.4)",
            "0 0 80px rgba(168,85,247,.75)",
            "0 0 40px rgba(139,92,246,.4)"
          ]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

    </div>
  );
}