import React from "react";
import { motion } from "motion/react";

export default function SkeletonCard({
  lines = 3,
  compact = false
}) {
  return (
    <motion.div
      className={`skeleton-card ${
        compact
          ? "skeleton-card-compact"
          : ""
      }`}
      initial={{
        opacity: 0
      }}
      animate={{
        opacity: 1
      }}
    >
      <div className="skeleton-line skeleton-title" />

      {Array.from({
        length: lines
      }).map((_, index) => (
        <div
          key={index}
          className={
            index === lines - 1
              ? "skeleton-line skeleton-short"
              : "skeleton-line"
          }
        />
      ))}
    </motion.div>
  );
}