import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

import VirtualRobot from "../components/VirtualRobot.jsx";

import {
  Sparkles,
  BrainCircuit,
  ShieldCheck,
  TrendingUp,
  Lightbulb,
  BarChart3,
  AlertTriangle,
  Clock3
} from "lucide-react";

import { api } from "../api.js";

export default function AiCopilot() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState(null);

  const [robotLanguage, setRobotLanguage] =
    useState("en-IN");

  const suggestions = [
    "Why are my expenses higher?",
    "How can I improve cash flow?",
    "Which customers owe me the most?",
    "Show me this month summary"
  ];

  async function ask(e) {
    e.preventDefault();

    if (!question.trim()) {
      return;
    }

    setLoading(true);
    setAnswer("");
    setMeta(null);

    try {
      const data = await api(
        "/ai/ask",
        {
          method: "POST",
          body: JSON.stringify({
            question: question.trim(),

            /*
              We are also sending language.

              Your current backend may ignore this
              for now, which is fine.

              Later we can make Gemini answer
              in this selected language.
            */
            language: robotLanguage
          })
        }
      );

      setAnswer(
        data.answer || ""
      );

      setMeta(data);

    } catch (error) {
      setAnswer(
        error.message ||
        "Unable to get an AI response."
      );
    } finally {
      setLoading(false);
    }
  }

  function useSuggestion(text) {
    setQuestion(text);
  }

  return (
    <div className="copilot-page">

      {/* =====================================
          HERO
      ===================================== */}

      <motion.section
        className="copilot-hero"
        initial={{
          opacity: 0,
          y: 15
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.4
        }}
      >

        <div className="copilot-hero-main">

          <div className="copilot-badge">
            <Sparkles size={13} />

            AI POWERED
          </div>

          <h1>
            AI Financial Copilot

            <Sparkles
              size={22}
              className="copilot-title-spark"
            />
          </h1>

          <p>
            Ask anything about your business finances.
            Get instant insights and practical recommendations
            based on your recorded company data.
          </p>

        </div>

        <motion.div
          className="copilot-assistant-card"
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >

          <div className="copilot-assistant-icon">
            <BrainCircuit size={21} />
          </div>

          <div>
            <span>
              Your AI Assistant
            </span>

            <strong>
              Financial intelligence
            </strong>

            <small>
              Powered by Gemini
            </small>
          </div>

        </motion.div>

      </motion.section>

      {/* =====================================
          VIRTUAL ROBOT
      ===================================== */}

      <motion.div
        className="copilot-robot-area"
        initial={{
          opacity: 0,
          y: 15
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.05
        }}
      >
        <VirtualRobot
          text={answer}
          loading={loading}
          language={robotLanguage}
          onLanguageChange={setRobotLanguage}
        />
      </motion.div>

      {/* =====================================
          QUESTION BOX
      ===================================== */}

      <motion.form
        className="copilot-question-card"
        onSubmit={ask}
        initial={{
          opacity: 0,
          y: 18
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.08
        }}
      >

        <div className="copilot-question-wrap">

          <textarea
            rows="5"
            maxLength={1000}
            placeholder='Ask: "Why is my outstanding amount high?"'
            value={question}
            onChange={e =>
              setQuestion(
                e.target.value
              )
            }
          />

          <div className="copilot-character-count">
            {question.length}/1000
          </div>

        </div>

        <div className="copilot-question-footer">

          <motion.button
            type="submit"
            className="copilot-ask-button"
            disabled={
              loading ||
              !question.trim()
            }
            whileHover={{
              y: -2,
              scale: 1.02
            }}
            whileTap={{
              scale: 0.97
            }}
          >
            {loading ? (
              <>
                <span className="copilot-thinking-dot" />

                Thinking...
              </>
            ) : (
              <>
                <Sparkles size={16} />

                Ask AI
              </>
            )}
          </motion.button>

          <div className="copilot-suggestions">

            <span>
              Try asking:
            </span>

            {suggestions.map(
              suggestion => (
                <button
                  key={suggestion}
                  type="button"
                  className="copilot-suggestion"
                  onClick={() =>
                    useSuggestion(
                      suggestion
                    )
                  }
                >
                  {suggestion}
                </button>
              )
            )}

          </div>

        </div>

      </motion.form>

      {/* =====================================
          FALLBACK WARNING
      ===================================== */}

      <AnimatePresence>

        {meta?.fallback && (
          <motion.div
            className="copilot-warning"
            initial={{
              opacity: 0,
              y: -8
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            exit={{
              opacity: 0
            }}
          >
            <AlertTriangle size={16} />

            <div>
              <strong>
                Rule-based fallback used
              </strong>

              <span>
                Gemini is currently unavailable or the
                AI quota has been reached.
              </span>
            </div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* =====================================
          USAGE
      ===================================== */}

      {meta?.usage && (
        <div className="copilot-usage">

          <Clock3 size={14} />

          AI requests remaining today:

          <strong>
            {meta.usage.remaining}
          </strong>

        </div>
      )}

      {/* =====================================
          LOADING RESPONSE
      ===================================== */}

      <AnimatePresence>

        {loading && (
          <motion.div
            className="copilot-response-card copilot-loading-card"
            initial={{
              opacity: 0,
              y: 15
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            exit={{
              opacity: 0
            }}
          >

            <div className="copilot-response-heading">

              <div>
                <span className="section-eyebrow">
                  AI RESPONSE
                </span>

                <h2>
                  Analyzing your business data
                </h2>

                <p>
                  Your virtual assistant is reviewing
                  your financial records.
                </p>
              </div>

              <BrainCircuit size={22} />

            </div>

            <div className="copilot-thinking">
              <span />
              <span />
              <span />
            </div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* =====================================
          AI RESPONSE
      ===================================== */}

      <AnimatePresence>

        {answer && !loading && (
          <motion.section
            className="copilot-response-card"
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.99
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1
            }}
            transition={{
              duration: 0.35
            }}
          >

            <div className="copilot-response-heading">

              <div>

                <span className="section-eyebrow">
                  AI RESPONSE
                </span>

                <h2>
                  Financial Copilot Analysis
                </h2>

                <p>
                  Based on your current recorded company data.
                </p>

              </div>

              <div className="copilot-response-icon">
                <Sparkles size={19} />
              </div>

            </div>

            <div className="copilot-disclaimer">

              <ShieldCheck size={16} />

              <span>
                AI-generated financial guidance for informational
                purposes only. It does not replace professional
                accounting, tax, legal, investment or financial advice.
              </span>

            </div>

            <div className="copilot-markdown">

              <ReactMarkdown>
                {answer}
              </ReactMarkdown>

            </div>

          </motion.section>
        )}

      </AnimatePresence>

      {/* =====================================
          FEATURE STRIP
      ===================================== */}

      <div className="copilot-feature-grid">

        <motion.div
          className="copilot-feature"
          whileHover={{
            y: -4
          }}
        >
          <div className="copilot-feature-icon">
            <TrendingUp size={18} />
          </div>

          <div>
            <strong>
              Real-time Insights
            </strong>

            <span>
              Answers based on your live financial data.
            </span>
          </div>
        </motion.div>

        <motion.div
          className="copilot-feature"
          whileHover={{
            y: -4
          }}
        >
          <div className="copilot-feature-icon">
            <BarChart3 size={18} />
          </div>

          <div>
            <strong>
              Smart Analysis
            </strong>

            <span>
              Understand trends and financial patterns.
            </span>
          </div>
        </motion.div>

        <motion.div
          className="copilot-feature"
          whileHover={{
            y: -4
          }}
        >
          <div className="copilot-feature-icon">
            <Lightbulb size={18} />
          </div>

          <div>
            <strong>
              Practical Actions
            </strong>

            <span>
              Get clear next steps for your business.
            </span>
          </div>
        </motion.div>

        <motion.div
          className="copilot-feature"
          whileHover={{
            y: -4
          }}
        >
          <div className="copilot-feature-icon">
            <ShieldCheck size={18} />
          </div>

          <div>
            <strong>
              Company Security
            </strong>

            <span>
              Uses only data from your company workspace.
            </span>
          </div>
        </motion.div>

      </div>

    </div>
  );
}