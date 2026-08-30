import React from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

export default function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  action
}) {
  return (
    <motion.section
      className="app-page-header"
      initial={{
        opacity: 0,
        y: -14
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      transition={{
        duration: 0.4
      }}
    >
      <div className="app-page-header-content">

        <div className="app-page-header-badge">
          <Sparkles size={12} />

          {eyebrow}
        </div>

        <h1>
          {title}
        </h1>

        <p>
          {description}
        </p>

      </div>

      <div className="app-page-header-right">

        {action && (
          <div className="app-page-header-action">
            {action}
          </div>
        )}

        {Icon && (
          <motion.div
            className="app-page-header-icon"
            animate={{
              y: [0, -4, 0]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Icon size={24} />
          </motion.div>
        )}

      </div>

    </motion.section>
  );
}