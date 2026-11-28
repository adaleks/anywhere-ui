import { createRoot } from "react-dom/client";
import { setupAnywhereUIReact } from "@anywhere-ui/react";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./style.css";
import App from "./App";

setupAnywhereUIReact();

createRoot(document.getElementById("root")!).render(<App />);
