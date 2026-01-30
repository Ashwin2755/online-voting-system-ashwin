
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";


// Disable all zooming gestures and shortcuts
const handleZoom = (e: any) => {
  if (e.touches && e.touches.length > 1) {
    e.preventDefault();
  }
};
document.addEventListener('touchstart', handleZoom, { passive: false });
document.addEventListener('touchmove', handleZoom, { passive: false });
document.addEventListener('wheel', (e) => {
  if (e.ctrlKey) e.preventDefault();
}, { passive: false });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && (e.key === '=' || e.key === '-' || e.key === '+' || e.key === '0')) {
    e.preventDefault();
  }
});

createRoot(document.getElementById("root")!).render(<App />);

