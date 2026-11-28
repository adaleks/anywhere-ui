import { createApp } from "vue";
import { defineCustomElements } from "@anywhere-ui/core/loader";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./style.css";
import App from "./App.vue";

defineCustomElements();

createApp(App).mount("#app");
