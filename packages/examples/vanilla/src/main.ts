// Vanilla chapter: the preview tree becomes plain custom elements; props are
// written as DOM properties and events are listened to with addEventListener.
import {
  defineCustomElements,
  setDeviceMode,
} from "@anywhere-ui/core/dist/components/index.js";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import { createDomRenderer, setElementProp } from "./shared/dom-renderer.js";
import { createPlayground } from "./shared/playground.js";
import { APP_VERSION } from "./shared/version.js";

defineCustomElements();

createPlayground({
  root: document.querySelector<HTMLElement>("#app")!,
  framework: "vanilla",
  version: APP_VERSION,
  adapter: {
    setDeviceMode,
    mount: (host) =>
      createDomRenderer(host, {
        create(node, children) {
          const element = document.createElement(node.tag);
          element.append(...children);
          return {
            element,
            set: (key, value) => setElementProp(element, key, value),
            listen: (name, handler) => element.addEventListener(name, handler),
          };
        },
      }),
  },
});
