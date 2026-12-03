import "@fontsource-variable/inter";
import "leaflet/dist/leaflet.css";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PreferencesProvider } from "./lib/preferences";
import "./tokens.css";
import "./index.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <PreferencesProvider>
    <App />
  </PreferencesProvider>,
);
