import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";
import "./styles.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <BrowserRouter>

    <App />

    <Toaster
      position="top-right"
      reverseOrder={false}
      toastOptions={{
        duration: 3200,

        style: {
          background: "#15151f",
          color: "#f8fafc",
          border: "1px solid #29293a",
          borderRadius: "12px",
          padding: "12px 14px",
          fontSize: "12px",
          boxShadow:
            "0 16px 40px rgba(0,0,0,0.28)"
        },

        success: {
          iconTheme: {
            primary: "#22c55e",
            secondary: "#15151f"
          }
        },

        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#15151f"
          }
        }
      }}
    />

  </BrowserRouter>
);