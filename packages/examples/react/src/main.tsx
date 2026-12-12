import { createRoot } from "react-dom/client";
import { setupAnywhereUIReact } from "@anywhere-ui/react";
import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import App from "./App";

setupAnywhereUIReact();
defineCustomElements();

createRoot(document.getElementById("root")!).render(<App />);
