import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/fonts.css";
import "./styles/porcelain.css";
import "./styles/desserts.css";
import "./styles/drinks.css";
import "./styles/salon.css";
import App from "./App.jsx";

// Start mobile visits at the hero. Let history handle deep links and Back/Forward.
if (!location.hash && matchMedia("(max-width: 999px), (pointer: coarse)").matches &&
    performance.getEntriesByType("navigation")[0]?.type !== "back_forward" &&
    history.scrollRestoration === "auto") {
  ScrollTrigger.clearScrollMemory("manual");
  // Restore normal history behavior before the first user navigation.
  const enableHistory = () => {
    ScrollTrigger.clearScrollMemory("auto");
    window.removeEventListener("click", enableHistory, true);
    window.removeEventListener("pagehide", enableHistory);
  };
  window.addEventListener("click", enableHistory, true);
  window.addEventListener("pagehide", enableHistory);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
