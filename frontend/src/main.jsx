import { StrictMode } from "react";               // helper that warns about mistakes while developing
import { createRoot } from "react-dom/client";    // connects React to the real HTML page
import { BrowserRouter } from "react-router-dom"; // lets the app read and change the address bar
import App from "./App.jsx";                      // our main component
import { ToastProvider } from "./context/ToastContext.jsx"; // short messages at the bottom of the screen
import { AuthProvider } from "./context/AuthContext.jsx";   // who is logged in
import "./fonts.css";                             // the DM Sans font
import "./css/style.css";                         // loads all our styles once, for every page

// Find the div with id "root" in index.html and let React draw the app inside it
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter wraps the app so every page can use routing */}
    <BrowserRouter>
      {/* The two providers share their data with every component inside them */}
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
