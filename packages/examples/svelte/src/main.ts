import { mount } from "svelte";
import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import App from "./App.svelte";

setupAnywhereUISvelte();

const app = mount(App, {
  target: document.getElementById("app")!,
} as any);

export default app;
