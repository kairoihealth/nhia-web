import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "@mui/material";
import theme from "./theme";
import "./index.css";
import App from "./App";
import AppProvider from "./contexts/AppProvider";
import { ToastProvider } from "./contexts/ToastProvider"; // Ensure this import is correct
import setupLocatorUI from "@locator/runtime";

// "Click to open the source" helper, for developers only.
if (import.meta.env.DEV) setupLocatorUI();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <AppProvider>
        <ToastProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ToastProvider>
      </AppProvider>
    </ThemeProvider>
  </React.StrictMode>
);
