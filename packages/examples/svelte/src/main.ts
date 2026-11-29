import { mount } from "svelte";
import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./style.css";
import App from "./App.svelte";

await setupAnywhereUISvelte();

const app = mount(App, {
  target: document.getElementById("app")!,
} as any);

export default app;
