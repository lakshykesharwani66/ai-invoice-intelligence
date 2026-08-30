import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";

import {
  createPortal
} from "react-dom";

import {
  motion,
  AnimatePresence
} from "motion/react";

import {
  ChevronDown,
  Check
} from "lucide-react";

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select option",
  icon: Icon,
  disabled = false
}) {
  const [
    open,
    setOpen
  ] = useState(false);

  const [
    menuStyle,
    setMenuStyle
  ] = useState({});

  const wrapperRef =
    useRef(null);

  const triggerRef =
    useRef(null);

  const menuRef =
    useRef(null);

  const selected =
    options.find(
      option =>
        option.value === value
    );

  /* =========================================
     POSITION DROPDOWN
  ========================================= */

  function updatePosition() {
    if (
      !triggerRef.current
    ) {
      return;
    }

    const rect =
      triggerRef.current
        .getBoundingClientRect();

    const gap = 6;

    const spaceBelow =
      window.innerHeight -
      rect.bottom;

    const estimatedMenuHeight =
      Math.min(
        options.length * 42 + 12,
        260
      );

    const openAbove =
      spaceBelow <
        estimatedMenuHeight + 20 &&
      rect.top >
        estimatedMenuHeight;

    if (openAbove) {
      setMenuStyle({
        position: "fixed",

        left:
          `${rect.left}px`,

        top:
          `${
            rect.top -
            estimatedMenuHeight -
            gap
          }px`,

        width:
          `${rect.width}px`,

        zIndex:
          999999
      });
    } else {
      setMenuStyle({
        position: "fixed",

        left:
          `${rect.left}px`,

        top:
          `${rect.bottom + gap}px`,

        width:
          `${rect.width}px`,

        zIndex:
          999999
      });
    }
  }

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [
    open,
    options.length
  ]);

  /* =========================================
     WINDOW POSITION CHANGES
  ========================================= */

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePositionChange() {
      updatePosition();
    }

    window.addEventListener(
      "resize",
      handlePositionChange
    );

    window.addEventListener(
      "scroll",
      handlePositionChange,
      true
    );

    return () => {
      window.removeEventListener(
        "resize",
        handlePositionChange
      );

      window.removeEventListener(
        "scroll",
        handlePositionChange,
        true
      );
    };
  }, [open]);

  /* =========================================
     OUTSIDE CLICK + ESCAPE
  ========================================= */

  useEffect(() => {
    function handleOutside(
      event
    ) {
      const clickedTrigger =
        wrapperRef.current
          ?.contains(
            event.target
          );

      const clickedMenu =
        menuRef.current
          ?.contains(
            event.target
          );

      if (
        !clickedTrigger &&
        !clickedMenu
      ) {
        setOpen(false);
      }
    }

    function handleEscape(
      event
    ) {
      if (
        event.key ===
        "Escape"
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  /* =========================================
     SELECT OPTION
  ========================================= */

  function selectOption(
    option
  ) {
    if (disabled) {
      return;
    }

    onChange?.(
      option.value
    );

    setOpen(false);
  }

  /* =========================================
     TOGGLE
  ========================================= */

  function toggleSelect() {
    if (disabled) {
      return;
    }

    setOpen(
      previous =>
        !previous
    );
  }

  /* =========================================
     KEYBOARD
  ========================================= */

  function handleTriggerKeyDown(
    event
  ) {
    if (
      disabled
    ) {
      return;
    }

    if (
      event.key ===
        "Enter" ||
      event.key ===
        " "
    ) {
      event.preventDefault();

      setOpen(
        previous =>
          !previous
      );
    }

    if (
      event.key ===
        "ArrowDown"
    ) {
      event.preventDefault();

      setOpen(true);
    }

    if (
      event.key ===
        "Escape"
    ) {
      setOpen(false);
    }
  }

  /* =========================================
     MENU
  ========================================= */

  const menu =
    typeof document !==
      "undefined" &&
    createPortal(
      <AnimatePresence>

        {open && (
          <motion.div
            ref={menuRef}
            className="custom-select-menu custom-select-portal-menu"
            style={
              menuStyle
            }
            initial={{
              opacity: 0,
              y: -5,
              scale: 0.985
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1
            }}
            exit={{
              opacity: 0,
              y: -5,
              scale: 0.985
            }}
            transition={{
              duration: 0.15
            }}
          >

            {options.length ===
            0 ? (
              <div className="custom-select-empty">
                No options available
              </div>
            ) : (
              options.map(
                option => {
                  const active =
                    option.value ===
                    value;

                  return (
                    <button
                      type="button"
                      key={
                        option.value
                      }
                      className={
                        `custom-select-option ${
                          active
                            ? "active"
                            : ""
                        }`
                      }
                      onMouseDown={
                        event => {
                          /*
                            Prevent outside
                            handler from closing
                            before selection.
                          */

                          event.preventDefault();

                          event.stopPropagation();

                          selectOption(
                            option
                          );
                        }
                      }
                    >

                      <span>
                        {
                          option.label
                        }
                      </span>

                      {active && (
                        <Check
                          size={14}
                        />
                      )}

                    </button>
                  );
                }
              )
            )}

          </motion.div>
        )}

      </AnimatePresence>,
      document.body
    );

  return (
    <>
      <div
        className={
          `custom-select ${
            open
              ? "custom-select-wrapper-open"
              : ""
          }`
        }
        ref={
          wrapperRef
        }
      >

        <button
          ref={
            triggerRef
          }
          type="button"
          className={
            `custom-select-trigger ${
              open
                ? "custom-select-open"
                : ""
            }`
          }
          disabled={
            disabled
          }
          aria-haspopup="listbox"
          aria-expanded={
            open
          }
          onClick={
            toggleSelect
          }
          onKeyDown={
            handleTriggerKeyDown
          }
        >

          <div className="custom-select-trigger-main">

            {Icon && (
              <Icon
                size={16}
              />
            )}

            <span
              className={
                selected
                  ? ""
                  : "custom-select-placeholder"
              }
            >
              {selected
                ? selected.label
                : placeholder}
            </span>

          </div>

          <motion.div
            animate={{
              rotate:
                open
                  ? 180
                  : 0
            }}
            transition={{
              duration:
                0.18
            }}
          >
            <ChevronDown
              size={15}
            />
          </motion.div>

        </button>

      </div>

      {menu}
    </>
  );
}