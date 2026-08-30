import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  motion
} from "motion/react";

export default function AnimatedNumber({
  value = 0,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 900
}) {
  const numericValue =
    Number(value || 0);

  const [
    display,
    setDisplay
  ] = useState(0);

  const previousValue =
    useRef(0);

  useEffect(() => {
    let frame;

    const from =
      previousValue.current;

    const to =
      numericValue;

    const difference =
      to - from;

    const startTime =
      performance.now();

    function animate(now) {
      const elapsed =
        now - startTime;

      const progress =
        Math.min(
          elapsed / duration,
          1
        );

      /*
        Smooth ease-out cubic
      */

      const eased =
        1 -
        Math.pow(
          1 - progress,
          3
        );

      const current =
        from +
        difference *
          eased;

      setDisplay(
        current
      );

      if (
        progress < 1
      ) {
        frame =
          requestAnimationFrame(
            animate
          );
      } else {
        setDisplay(
          to
        );

        previousValue.current =
          to;
      }
    }

    frame =
      requestAnimationFrame(
        animate
      );

    return () => {
      cancelAnimationFrame(
        frame
      );
    };

  }, [
    numericValue,
    duration
  ]);

  return (
    <motion.span
      key={
        numericValue
      }
      initial={{
        opacity: 0,
        y: 5,
        scale: 0.98
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1
      }}
      transition={{
        duration: 0.25
      }}
    >
      {prefix}

      {Number(
        display
      ).toLocaleString(
        "en-IN",
        {
          minimumFractionDigits:
            decimals,

          maximumFractionDigits:
            decimals
        }
      )}

      {suffix}
    </motion.span>
  );
}