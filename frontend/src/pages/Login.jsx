import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  motion,
  AnimatePresence
} from "motion/react";

import Hls from "hls.js";

import {
  Sparkles,
  Mail,
  LockKeyhole,
  Building2,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  BrainCircuit,
  BarChart3,
  UserCog,
  ChevronDown
} from "lucide-react";

import {
  api
} from "../api.js";

/* =========================================
   LIVE BACKGROUND VIDEO
========================================= */

const LOGIN_VIDEO_URL =
  "https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8";

/* =========================================
   COMPONENT
========================================= */

export default function Login() {
  const videoRef =
    useRef(null);

  const nav =
    useNavigate();

  /* =====================================
     VIDEO STATE
  ===================================== */

  const [
    videoReady,
    setVideoReady
  ] =
    useState(false);

  const [
    videoFailed,
    setVideoFailed
  ] =
    useState(false);

  /* =====================================
     AUTH STATE
  ===================================== */

  const [
    mode,
    setMode
  ] =
    useState(
      "login"
    );

  const [
    loginAs,
    setLoginAs
  ] =
    useState(
      "owner"
    );

  const [
    form,
    setForm
  ] =
    useState({
      name:
        "",

      email:
        "",

      password:
        "",

      phone:
        ""
    });

  const [
    error,
    setError
  ] =
    useState(
      ""
    );

  const [
    loading,
    setLoading
  ] =
    useState(
      false
    );

  const [
    showPassword,
    setShowPassword
  ] =
    useState(
      false
    );

  /* =========================================
     LIVE HLS BACKGROUND

     Chrome / Edge / Firefox:
     HLS.js

     Safari:
     Native HLS

     If it fails:
     CSS fallback remains visible.
  ========================================= */

  useEffect(
    () => {
      const video =
        videoRef.current;

      if (!video) {
        return undefined;
      }

      let hls =
        null;

      let destroyed =
        false;

      function markReady() {
        if (
          destroyed
        ) {
          return;
        }

        setVideoReady(
          true
        );

        setVideoFailed(
          false
        );

        video
          .play()
          .catch(
            () => {
              /*
                Muted autoplay is normally
                allowed.

                If a browser blocks it,
                the login form still works.
              */
            }
          );
      }

      function markFailed() {
        if (
          destroyed
        ) {
          return;
        }

        setVideoFailed(
          true
        );

        setVideoReady(
          false
        );
      }

      video.addEventListener(
        "loadeddata",
        markReady
      );

      video.addEventListener(
        "canplay",
        markReady
      );

      video.addEventListener(
        "error",
        markFailed
      );

      if (
        Hls.isSupported()
      ) {
        hls =
          new Hls({
            enableWorker:
              true,

            lowLatencyMode:
              false,

            backBufferLength:
              30
          });

        hls.loadSource(
          LOGIN_VIDEO_URL
        );

        hls.attachMedia(
          video
        );

        hls.on(
          Hls.Events.MANIFEST_PARSED,
          () => {
            video
              .play()
              .catch(
                () => {
                  // Safe fallback.
                }
              );
          }
        );

        hls.on(
          Hls.Events.ERROR,
          (
            event,
            data
          ) => {
            if (
              data?.fatal
            ) {
              markFailed();
            }
          }
        );

      } else if (
        video.canPlayType(
          "application/vnd.apple.mpegurl"
        )
      ) {
        video.src =
          LOGIN_VIDEO_URL;

      } else {
        markFailed();
      }

      return () => {
        destroyed =
          true;

        video.removeEventListener(
          "loadeddata",
          markReady
        );

        video.removeEventListener(
          "canplay",
          markReady
        );

        video.removeEventListener(
          "error",
          markFailed
        );

        if (
          hls
        ) {
          hls.destroy();
        }
      };
    },
    []
  );

  /* =========================================
     FORM HELPERS
  ========================================= */

  function updateField(
    field,
    value
  ) {
    setForm(
      previous => ({
        ...previous,

        [field]:
          value
      })
    );
  }

  function switchMode() {
    setError(
      ""
    );

    setMode(
      previous =>
        previous ===
        "login"
          ? "register"
          : "login"
    );
  }

  /* =========================================
     SUBMIT
  ========================================= */

  async function submit(
    event
  ) {
    event.preventDefault();

    setError(
      ""
    );

    setLoading(
      true
    );

    try {
      const body =
        mode ===
        "login"
          ? {
              email:
                form.email.trim(),

              password:
                form.password,

              loginAs
            }
          : {
              name:
                form.name.trim(),

              phone:
                form.phone.trim(),

              email:
                form.email.trim(),

              password:
                form.password
            };

      const data =
        await api(
          `/auth/${mode}`,
          {
            method:
              "POST",

            body:
              JSON.stringify(
                body
              )
          }
        );

      localStorage.setItem(
        "token",
        data.token
      );

      if (
        data.role
      ) {
        localStorage.setItem(
          "role",
          data.role
        );
      }

      if (
        data.company
      ) {
        localStorage.setItem(
          "company",
          JSON.stringify(
            data.company
          )
        );
      }

      if (
        data.user
      ) {
        localStorage.setItem(
          "user",
          JSON.stringify(
            data.user
          )
        );
      }

      nav(
        "/"
      );

    } catch (submitError) {
      setError(
        submitError.message ||
        "Authentication failed."
      );

    } finally {
      setLoading(
        false
      );
    }
  }

  /* =========================================
     ROLE CONFIG
  ========================================= */

  const roleConfig = {
    owner: {
      label:
        "Owner",

      description:
        "Full access to company data, AI, team and company settings."
    },

    admin: {
      label:
        "Administrator",

      description:
        "Manage team members, customers, invoices and company operations."
    },

    accountant: {
      label:
        "Accountant",

      description:
        "Financial access to invoices, expenses, reports and AI intelligence."
    },

    staff: {
      label:
        "Staff",

      description:
        "Access customers, invoices and approved daily company work."
    },

    viewer: {
      label:
        "Viewer",

      description:
        "Read-only access to approved dashboards and reports."
    }
  };

  const selectedRole =
    roleConfig[
      loginAs
    ] ||
    roleConfig.viewer;

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="auth-page auth-page-liquid">

      {/* =====================================
          FALLBACK BACKGROUND

          Always underneath the live video.
      ===================================== */}

      <div className="auth-liquid-fallback" />

      {/* =====================================
          LIVE LIQUID VIDEO
      ===================================== */}

      {!videoFailed && (

        <video
          ref={
            videoRef
          }
          className={
            `auth-liquid-video ${
              videoReady
                ? "auth-liquid-video-ready"
                : ""
            }`
          }
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />

      )}

      {/* =====================================
          CINEMATIC OVERLAYS
      ===================================== */}

      <div className="auth-liquid-overlay" />

      <div className="auth-liquid-vignette" />

      <div className="auth-liquid-top-shade" />

      <div className="auth-liquid-bottom-shade" />

      {/* =====================================
          EXISTING STAR BACKGROUND

          Kept subtle over the video.
      ===================================== */}

      <div className="auth-stars auth-stars-liquid">

        <span className="auth-star auth-star-1" />
        <span className="auth-star auth-star-2" />
        <span className="auth-star auth-star-3" />
        <span className="auth-star auth-star-4" />
        <span className="auth-star auth-star-5" />
        <span className="auth-star auth-star-6" />
        <span className="auth-star auth-star-7" />
        <span className="auth-star auth-star-8" />

      </div>

      {/* =====================================
          MOVING GLOW ORBS
      ===================================== */}

      <motion.div
        className="auth-orb auth-orb-purple auth-orb-liquid"
        animate={{
          x: [
            0,
            35,
            -18,
            0
          ],

          y: [
            0,
            -24,
            16,
            0
          ],

          scale: [
            1,
            1.08,
            0.96,
            1
          ]
        }}
        transition={{
          duration:
            18,

          repeat:
            Infinity,

          ease:
            "easeInOut"
        }}
      />

      <motion.div
        className="auth-orb auth-orb-blue auth-orb-liquid"
        animate={{
          x: [
            0,
            -25,
            14,
            0
          ],

          y: [
            0,
            20,
            -12,
            0
          ],

          scale: [
            1,
            0.96,
            1.06,
            1
          ]
        }}
        transition={{
          duration:
            21,

          repeat:
            Infinity,

          ease:
            "easeInOut"
        }}
      />

      {/* =====================================
          MAIN LOGIN GLASS CARD
      ===================================== */}

      <motion.div
        className="auth-shell auth-shell-liquid"
        initial={{
          opacity:
            0,

          y:
            30,

          scale:
            0.98
        }}
        animate={{
          opacity:
            1,

          y:
            0,

          scale:
            1
        }}
        transition={{
          duration:
            0.55,

          ease:
            "easeOut"
        }}
      >

        {/* =================================
            LEFT SHOWCASE
        ================================= */}

        <div className="auth-showcase auth-showcase-liquid">

          {/* BRAND */}

          <div className="auth-brand">

            <motion.div
              className="auth-brand-icon"
              animate={{
                rotate: [
                  0,
                  3,
                  -3,
                  0
                ],

                y: [
                  0,
                  -3,
                  0
                ]
              }}
              transition={{
                duration:
                  4,

                repeat:
                  Infinity,

                ease:
                  "easeInOut"
              }}
            >
              <Sparkles
                size={24}
              />
            </motion.div>

            <div>

              <h2>
                Invoice AI
              </h2>

              <span>
                Financial Intelligence
              </span>

            </div>

          </div>

          {/* SHOWCASE COPY */}

          <div className="auth-showcase-copy">

            <span className="auth-eyebrow">
              AI POWERED FINANCE
            </span>

            <h1>
              Smarter financial
              decisions start here.
            </h1>

            <p>
              Manage invoices, expenses,
              payments and business
              intelligence in one modern
              AI-powered platform.
            </p>

          </div>

          {/* FLOATING CARD 1 */}

          <motion.div
            className="auth-floating-card auth-floating-one auth-floating-liquid"
            animate={{
              y: [
                0,
                -8,
                0
              ]
            }}
            transition={{
              duration:
                4,

              repeat:
                Infinity,

              ease:
                "easeInOut"
            }}
          >

            <div className="auth-floating-icon purple">

              <TrendingUp
                size={18}
              />

            </div>

            <div>

              <span>
                Financial Analytics
              </span>

              <strong>
                Real-time insights
              </strong>

            </div>

          </motion.div>

          {/* FLOATING CARD 2 */}

          <motion.div
            className="auth-floating-card auth-floating-two auth-floating-liquid"
            animate={{
              y: [
                0,
                7,
                0
              ]
            }}
            transition={{
              duration:
                5,

              repeat:
                Infinity,

              ease:
                "easeInOut",

              delay:
                0.5
            }}
          >

            <div className="auth-floating-icon blue">

              <BrainCircuit
                size={18}
              />

            </div>

            <div>

              <span>
                Gemini AI
              </span>

              <strong>
                Financial Copilot
              </strong>

            </div>

          </motion.div>

          {/* FEATURES */}

          <div className="auth-feature-list">

            <div>

              <ShieldCheck
                size={17}
              />

              <span>
                Secure company workspace
              </span>

            </div>

            <div>

              <BarChart3
                size={17}
              />

              <span>
                Smart financial reports
              </span>

            </div>

            <div>

              <BrainCircuit
                size={17}
              />

              <span>
                AI-powered analysis
              </span>

            </div>

          </div>

          <div className="auth-showcase-glow" />

        </div>

        {/* =================================
            RIGHT FORM
        ================================= */}

        <div className="auth-form-side auth-form-side-liquid">

          <motion.div
            className="auth-form-container"
            layout
          >

            {/* FORM HEADING */}

            <div className="auth-form-heading">

              <div className="auth-form-badge">

                <Sparkles
                  size={13}
                />

                {mode ===
                "login"
                  ? "WELCOME BACK"
                  : "GET STARTED"}

              </div>

              <h2>

                {mode ===
                "login"
                  ? "Sign in to your workspace"
                  : "Create your company account"}

              </h2>

              <p>

                {mode ===
                "login"
                  ? `Continue as ${selectedRole.label}.`
                  : "The first registered account becomes the company owner."}

              </p>

            </div>

            {/* =================================
                FORM
            ================================= */}

            <form
              className="auth-form"
              onSubmit={
                submit
              }
            >

              {/* LOGIN ROLE */}

              <AnimatePresence
                mode="popLayout"
              >

                {mode ===
                "login" && (

                  <motion.div
                    key="login-role"
                    className="auth-field"
                    initial={{
                      opacity:
                        0,

                      y:
                        -8
                    }}
                    animate={{
                      opacity:
                        1,

                      y:
                        0
                    }}
                    exit={{
                      opacity:
                        0,

                      y:
                        -8
                    }}
                  >

                    <label>
                      Login As
                    </label>

                    <div className="auth-select-wrap">

                      <UserCog
                        size={17}
                      />

                      <select
                        value={
                          loginAs
                        }
                        onChange={
                          event =>
                            setLoginAs(
                              event.target.value
                            )
                        }
                      >

                        <option value="owner">
                          Owner
                        </option>

                        <option value="admin">
                          Administrator
                        </option>

                        <option value="accountant">
                          Accountant
                        </option>

                        <option value="staff">
                          Staff
                        </option>

                        <option value="viewer">
                          Viewer
                        </option>

                      </select>

                      <ChevronDown
                        size={16}
                        className="auth-select-arrow"
                      />

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

              {/* =================================
                  REGISTER FIELDS
              ================================= */}

              <AnimatePresence
                mode="popLayout"
              >

                {mode ===
                "register" && (

                  <motion.div
                    key="register-fields"
                    className="auth-register-fields"
                    initial={{
                      opacity:
                        0,

                      height:
                        0,

                      y:
                        -10
                    }}
                    animate={{
                      opacity:
                        1,

                      height:
                        "auto",

                      y:
                        0
                    }}
                    exit={{
                      opacity:
                        0,

                      height:
                        0,

                      y:
                        -10
                    }}
                    transition={{
                      duration:
                        0.3
                    }}
                  >

                    <div className="auth-field">

                      <label>
                        Company Name
                      </label>

                      <div className="auth-input-wrap">

                        <Building2
                          size={17}
                        />

                        <input
                          type="text"
                          placeholder="My Company"
                          value={
                            form.name
                          }
                          onChange={
                            event =>
                              updateField(
                                "name",
                                event.target.value
                              )
                          }
                          required
                        />

                      </div>

                    </div>

                    <div className="auth-field">

                      <label>
                        Company Phone
                      </label>

                      <div className="auth-input-wrap">

                        <Phone
                          size={17}
                        />

                        <input
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={
                            form.phone
                          }
                          onChange={
                            event =>
                              updateField(
                                "phone",
                                event.target.value
                              )
                          }
                        />

                      </div>

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

              {/* =================================
                  EMAIL
              ================================= */}

              <div className="auth-field">

                <label>
                  Email Address
                </label>

                <div className="auth-input-wrap">

                  <Mail
                    size={17}
                  />

                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={
                      form.email
                    }
                    onChange={
                      event =>
                        updateField(
                          "email",
                          event.target.value
                        )
                    }
                    required
                  />

                </div>

              </div>

              {/* =================================
                  PASSWORD
              ================================= */}

              <div className="auth-field">

                <label>
                  Password
                </label>

                <div className="auth-input-wrap">

                  <LockKeyhole
                    size={17}
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter your password"
                    value={
                      form.password
                    }
                    onChange={
                      event =>
                        updateField(
                          "password",
                          event.target.value
                        )
                    }
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={
                      () =>
                        setShowPassword(
                          previous =>
                            !previous
                        )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >

                    {showPassword ? (
                      <EyeOff
                        size={16}
                      />
                    ) : (
                      <Eye
                        size={16}
                      />
                    )}

                  </button>

                </div>

              </div>

              {/* =================================
                  ROLE DESCRIPTION
              ================================= */}

              {mode ===
              "login" && (

                <motion.div
                  className={
                    `auth-role-info auth-role-${loginAs}`
                  }
                  key={
                    loginAs
                  }
                  initial={{
                    opacity:
                      0,

                    y:
                      5
                  }}
                  animate={{
                    opacity:
                      1,

                    y:
                      0
                  }}
                >

                  <ShieldCheck
                    size={15}
                  />

                  <div>

                    <strong>
                      {selectedRole.label}
                    </strong>

                    <span>
                      {selectedRole.description}
                    </span>

                  </div>

                </motion.div>

              )}

              {/* =================================
                  ERROR
              ================================= */}

              <AnimatePresence>

                {error && (

                  <motion.div
                    className="auth-error"
                    initial={{
                      opacity:
                        0,

                      y:
                        -5
                    }}
                    animate={{
                      opacity:
                        1,

                      y:
                        0
                    }}
                    exit={{
                      opacity:
                        0
                    }}
                  >

                    {error}

                  </motion.div>

                )}

              </AnimatePresence>

              {/* =================================
                  SUBMIT
              ================================= */}

              <motion.button
                type="submit"
                className="auth-submit auth-submit-liquid"
                disabled={
                  loading
                }
                whileHover={{
                  y:
                    -2,

                  scale:
                    1.01
                }}
                whileTap={{
                  scale:
                    0.98
                }}
              >

                {loading ? (
                  <>
                    <span className="auth-button-spinner" />

                    Please wait...
                  </>
                ) : (
                  <>
                    {mode ===
                    "login"
                      ? `Sign In as ${selectedRole.label}`
                      : "Create Owner Account"}

                    <ArrowRight
                      size={17}
                    />
                  </>
                )}

              </motion.button>

            </form>

            {/* =================================
                SWITCH LOGIN / REGISTER
            ================================= */}

            <div className="auth-switch">

              <span>

                {mode ===
                "login"
                  ? "Starting a new company?"
                  : "Already have an account?"}

              </span>

              <button
                type="button"
                onClick={
                  switchMode
                }
              >

                {mode ===
                "login"
                  ? "Create owner account"
                  : "Sign in"}

              </button>

            </div>

            {/* =================================
                SECURITY
            ================================= */}

            <div className="auth-security-note">

              <ShieldCheck
                size={13}
              />

              Role access is verified securely
              by the server.

            </div>

          </motion.div>

        </div>

      </motion.div>

    </div>
  );
}