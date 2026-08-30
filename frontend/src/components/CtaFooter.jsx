import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  ArrowUpRight
} from "lucide-react";

import Hls from "hls.js";

const VIDEO_URL =
  "https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8";

export default function CtaFooter() {
  const videoRef =
    useRef(null);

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

  useEffect(
    () => {
      const video =
        videoRef.current;

      if (!video) {
        return undefined;
      }

      let hls =
        null;

      function handleReady() {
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
                Autoplay failure does NOT
                break the page.
              */
            }
          );
      }

      function handleFailure() {
        setVideoFailed(
          true
        );
      }

      video.addEventListener(
        "loadeddata",
        handleReady
      );

      video.addEventListener(
        "canplay",
        handleReady
      );

      video.addEventListener(
        "error",
        handleFailure
      );

      /*
        Chrome / Edge / Firefox
      */

      if (
        Hls.isSupported()
      ) {
        hls =
          new Hls({
            enableWorker:
              true,

            lowLatencyMode:
              false
          });

        hls.loadSource(
          VIDEO_URL
        );

        hls.attachMedia(
          video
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
              setVideoFailed(
                true
              );
            }
          }
        );

      } else if (
        video.canPlayType(
          "application/vnd.apple.mpegurl"
        )
      ) {
        /*
          Safari native HLS
        */

        video.src =
          VIDEO_URL;

      } else {
        /*
          Browser cannot play HLS.

          The fallback background remains,
          so the page does not crash.
        */

        setVideoFailed(
          true
        );
      }

      return () => {
        video.removeEventListener(
          "loadeddata",
          handleReady
        );

        video.removeEventListener(
          "canplay",
          handleReady
        );

        video.removeEventListener(
          "error",
          handleFailure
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

  return (
    <section className="cta-footer">

      {/* =====================================
          FALLBACK BACKGROUND

          Visible while video loads and if
          the stream fails.
      ===================================== */}

      <div className="cta-footer-fallback" />

      {/* =====================================
          LIVE LIQUID VIDEO
      ===================================== */}

      {!videoFailed && (

        <video
          ref={
            videoRef
          }
          className={
            `cta-footer-video ${
              videoReady
                ? "cta-footer-video-ready"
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
          DARK CINEMATIC OVERLAY
      ===================================== */}

      <div className="cta-footer-dark-overlay" />

      {/* =====================================
          TOP + BOTTOM VIDEO FADES
      ===================================== */}

      <div className="cta-footer-top-fade" />

      <div className="cta-footer-bottom-fade" />

      {/* =====================================
          SUBTLE LIQUID LIGHT
      ===================================== */}

      <div className="cta-footer-liquid-glow cta-footer-liquid-glow-one" />

      <div className="cta-footer-liquid-glow cta-footer-liquid-glow-two" />

      {/* =====================================
          CONTENT
      ===================================== */}

      <div className="cta-footer-content">

        <div className="cta-footer-main">

          <h2>
            Your next website
            starts here.
          </h2>

          <p>
            Book a free strategy call.
            See what AI-powered design
            can do. No commitment,
            no pressure. Just possibilities.
          </p>

          <div className="cta-footer-actions">

            <button
              type="button"
              className="liquid-glass-strong cta-footer-glass-button"
            >
              Book a Call

              <ArrowUpRight
                size={19}
              />
            </button>

            <button
              type="button"
              className="cta-footer-white-button"
            >
              View Pricing

              <ArrowUpRight
                size={17}
              />
            </button>

          </div>

        </div>

        {/* =================================
            FOOTER
        ================================= */}

        <footer className="cta-footer-bar">

          <p>
            © 2026 Studio.
            All rights reserved.
          </p>

          <nav className="cta-footer-links">

            <a href="#">
              Privacy
            </a>

            <a href="#">
              Terms
            </a>

            <a href="#">
              Contact
            </a>

          </nav>

        </footer>

      </div>

    </section>
  );
}