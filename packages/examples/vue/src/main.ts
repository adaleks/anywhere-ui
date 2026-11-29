import { createApp } from "vue";
import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import App from "./App.vue";

defineCustomElements();

createApp(App).mount("#app");
