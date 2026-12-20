// Svelte chapter: the preview tree is rendered by PreviewNode.svelte through
// the @anywhere-ui/svelte wrappers (props, on<Event> callbacks, bind:value).
import { mount, unmount } from "svelte";
import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";
// The documented import: the configuration and device mode are shared by
// every AnywhereUI build on the page, so this reaches the components the
// binding defines from dist/components.
import { setDeviceMode } from "@anywhere-ui/core";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import PreviewRoot from "./PreviewRoot.svelte";
import { PreviewTree } from "./preview-tree.svelte.js";
import { createPlayground } from "./shared/playground.js";
import { APP_VERSION } from "./shared/version.js";

setupAnywhereUISvelte();

createPlayground({
  root: document.getElementById("app")!,
  framework: "svelte",
  version: APP_VERSION,
  adapter: {
    setDeviceMode,
    mount(host, { report }) {
      const tree = new PreviewTree();
      const app = mount(PreviewRoot, { target: host, props: { tree, report } });
      return {
        update: (nodes) => (tree.nodes = nodes),
        unmount: () => void unmount(app),
      };
    },
  },
});
