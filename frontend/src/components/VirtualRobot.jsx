import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import { motion } from "motion/react";

import {
  Bot,
  Volume2,
  VolumeX,
  Languages
} from "lucide-react";

const LANGUAGES = [
  {
    code: "en-IN",
    label: "English",
    search: ["en-IN", "en-GB", "en-US"]
  },
  {
    code: "hi-IN",
    label: "Hindi",
    search: ["hi-IN", "hi"]
  },
  {
    code: "mr-IN",
    label: "Marathi",
    search: ["mr-IN", "mr"]
  },
  {
    code: "gu-IN",
    label: "Gujarati",
    search: ["gu-IN", "gu"]
  },
  {
    code: "ta-IN",
    label: "Tamil",
    search: ["ta-IN", "ta"]
  },
  {
    code: "te-IN",
    label: "Telugu",
    search: ["te-IN", "te"]
  },
  {
    code: "bn-IN",
    label: "Bengali",
    search: ["bn-IN", "bn-BD", "bn"]
  },
  {
    code: "kn-IN",
    label: "Kannada",
    search: ["kn-IN", "kn"]
  },
  {
    code: "ml-IN",
    label: "Malayalam",
    search: ["ml-IN", "ml"]
  },
  {
    code: "pa-IN",
    label: "Punjabi",
    search: ["pa-IN", "pa"]
  }
];

export default function VirtualRobot({
  text = "",
  loading = false,
  language = "en-IN",
  onLanguageChange
}) {
  const [speaking, setSpeaking] =
    useState(false);

  const [voices, setVoices] =
    useState([]);

  const [voiceMessage, setVoiceMessage] =
    useState("");

  const selectedLanguage =
    useMemo(() => {
      return (
        LANGUAGES.find(
          item =>
            item.code === language
        ) || LANGUAGES[0]
      );
    }, [language]);

  /* =========================================
     LOAD BROWSER VOICES
  ========================================= */

  useEffect(() => {
    if (
      !("speechSynthesis" in window)
    ) {
      return;
    }

    function loadVoices() {
      const availableVoices =
        window.speechSynthesis.getVoices();

      setVoices(
        availableVoices
      );
    }

    loadVoices();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );
    };
  }, []);

  /* =========================================
     STOP SPEAKING
  ========================================= */

  function stopSpeaking() {
    if (
      !("speechSynthesis" in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    setSpeaking(false);
  }

  /* =========================================
     REMOVE MARKDOWN BEFORE SPEAKING
  ========================================= */

  function cleanSpeechText(value) {
    return String(value || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/#{1,6}\s?/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/__/g, "")
      .replace(/_/g, " ")
      .replace(/\[(.*?)\]\(.*?\)/g, "$1")
      .replace(/[•]/g, ". ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* =========================================
     FIND VOICE FOR SELECTED LANGUAGE
  ========================================= */

  function findVoice() {
    if (!voices.length) {
      return null;
    }

    const searchCodes =
      selectedLanguage.search.map(
        item => item.toLowerCase()
      );

    /*
      First try exact language match.
    */

    let voice =
      voices.find(v =>
        v.lang?.toLowerCase() ===
        language.toLowerCase()
      );

    if (voice) {
      return voice;
    }

    /*
      Then try the alternative language
      codes listed above.
    */

    voice =
      voices.find(v =>
        searchCodes.includes(
          v.lang?.toLowerCase()
        )
      );

    if (voice) {
      return voice;
    }

    /*
      Finally try only the base language.

      Example:
      ta-IN -> ta
      hi-IN -> hi
    */

    const baseLanguage =
      language
        .split("-")[0]
        .toLowerCase();

    voice =
      voices.find(v =>
        v.lang
          ?.toLowerCase()
          .startsWith(
            `${baseLanguage}-`
          )
      );

    return voice || null;
  }

  /* =========================================
     SPEAK
  ========================================= */

  function speak() {
    setVoiceMessage("");

    if (
      !("speechSynthesis" in window)
    ) {
      setVoiceMessage(
        "Speech is not supported by this browser."
      );

      return;
    }

    if (!text.trim()) {
      setVoiceMessage(
        "Ask the AI a question first."
      );

      return;
    }

    window.speechSynthesis.cancel();

    const speechText =
      cleanSpeechText(text);

    const utterance =
      new SpeechSynthesisUtterance(
        speechText
      );

    /*
      IMPORTANT:
      Tell browser which language
      pronunciation to use.
    */

    utterance.lang =
      language;

    utterance.rate =
      0.95;

    utterance.pitch =
      1;

    utterance.volume =
      1;

    /*
      IMPORTANT:
      Explicitly choose a voice instead
      of allowing the browser to always
      use its default English voice.
    */

    const matchingVoice =
      findVoice();

    if (matchingVoice) {
      utterance.voice =
        matchingVoice;

      utterance.lang =
        matchingVoice.lang;

      setVoiceMessage(
        `${selectedLanguage.label} voice: ${matchingVoice.name}`
      );
    } else {
      /*
        The operating system/browser does
        not currently expose a voice for
        this language.

        We still set utterance.lang, but
        the browser may fall back to its
        default voice.
      */

      setVoiceMessage(
        `${selectedLanguage.label} voice is not installed on this device.`
      );
    }

    utterance.onstart = () => {
      setSpeaking(true);
    };

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);

      setVoiceMessage(
        "The browser could not play this voice."
      );
    };

    window.speechSynthesis.speak(
      utterance
    );
  }

  /* =========================================
     LANGUAGE CHANGE
  ========================================= */

  function changeLanguage(e) {
    stopSpeaking();

    setVoiceMessage("");

    if (onLanguageChange) {
      onLanguageChange(
        e.target.value
      );
    }
  }

  /* =========================================
     CLEANUP
  ========================================= */

  useEffect(() => {
    return () => {
      if (
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <motion.div
      className="virtual-robot-card"
      whileHover={{
        y: -3
      }}
    >

      {/* ROBOT */}

      <div className="virtual-robot-stage">

        <motion.div
          className="virtual-robot"
          animate={{
            y: loading
              ? [0, -5, 0]
              : [0, -2, 0]
          }}
          transition={{
            duration: loading
              ? 1
              : 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >

          <div className="robot-antenna">
            <motion.span
              animate={{
                opacity:
                  loading || speaking
                    ? [0.4, 1, 0.4]
                    : 1,
                scale:
                  loading || speaking
                    ? [1, 1.3, 1]
                    : 1
              }}
              transition={{
                duration: 0.7,
                repeat:
                  loading || speaking
                    ? Infinity
                    : 0
              }}
            />
          </div>

          <div className="robot-head">

            <div className="robot-ear robot-ear-left" />

            <div className="robot-ear robot-ear-right" />

            <div className="robot-face">

              <div className="robot-eyes">

                <motion.span
                  className="robot-eye"
                  animate={{
                    scaleY:
                      loading
                        ? [1, 0.25, 1]
                        : 1
                  }}
                  transition={{
                    duration: 1.2,
                    repeat:
                      loading
                        ? Infinity
                        : 0
                  }}
                />

                <motion.span
                  className="robot-eye"
                  animate={{
                    scaleY:
                      loading
                        ? [1, 0.25, 1]
                        : 1
                  }}
                  transition={{
                    duration: 1.2,
                    repeat:
                      loading
                        ? Infinity
                        : 0,
                    delay: 0.1
                  }}
                />

              </div>

              <motion.div
                className="robot-mouth"
                animate={{
                  scaleY:
                    speaking
                      ? [
                          1,
                          2.5,
                          0.7,
                          2,
                          1
                        ]
                      : 1
                }}
                transition={{
                  duration: 0.45,
                  repeat:
                    speaking
                      ? Infinity
                      : 0
                }}
              />

            </div>

          </div>

        </motion.div>

      </div>

      {/* CONTROLS */}

      <div className="virtual-robot-content">

        <div className="virtual-robot-heading">

          <div className="virtual-robot-icon">
            <Bot size={18} />
          </div>

          <div>
            <strong>
              Virtual AI Assistant
            </strong>

            <span>
              {loading
                ? "Analyzing your financial data..."
                : speaking
                  ? `Speaking in ${selectedLanguage.label}...`
                  : "Ready to explain your AI response."
              }
            </span>
          </div>

        </div>

        {/* LANGUAGE */}

        <div className="robot-language">

          <Languages size={16} />

          <div>

            <label>
              Robot Language
            </label>

            <select
              value={language}
              onChange={
                changeLanguage
              }
            >
              {LANGUAGES.map(
                item => (
                  <option
                    key={
                      item.code
                    }
                    value={
                      item.code
                    }
                  >
                    {item.label}
                  </option>
                )
              )}
            </select>

          </div>

        </div>

        {/* BUTTONS */}

        <div className="robot-actions">

          <button
            type="button"
            onClick={speak}
            disabled={
              loading ||
              !text
            }
          >
            <Volume2 size={14} />

            {speaking
              ? "Speak Again"
              : "Explain Answer"
            }
          </button>

          {speaking && (
            <button
              type="button"
              onClick={
                stopSpeaking
              }
            >
              <VolumeX size={14} />

              Stop
            </button>
          )}

        </div>

        {voiceMessage && (
          <div className="robot-voice-message">
            {voiceMessage}
          </div>
        )}

      </div>

    </motion.div>
  );
}