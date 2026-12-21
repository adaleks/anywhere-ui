// Vue chapter: the preview tree becomes vnodes of the @anywhere-ui/vue proxies;
// events are `on<Event>` listeners, the model prop goes through v-model
// (modelValue / update:modelValue), children go to the default slot and the
// tree lives in a shallowRef, so Vue patches only what changed.
// No defineCustomElements(): every wrapper defines its own element from
// @anywhere-ui/core/dist/components when it is imported, as in a real app.
import { createApp, h, shallowRef, type VNodeChild } from "vue";
import * as Bindings from "@anywhere-ui/vue";
// The documented import: the configuration and device mode are shared by
// every AnywhereUI build on the page, so this reaches the components the
// binding defines from dist/components.
import { setDeviceMode } from "@anywhere-ui/core";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import { createPlayground } from "./shared/playground.js";
import type { PreviewChild } from "./shared/previews.js";
import { APP_VERSION } from "./shared/version.js";

const pascal = (tag: string) =>
  tag.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());
const handlerProp = (event: string) => `on${event[0].toUpperCase()}${event.slice(1)}`;

createPlayground({
  root: document.getElementById("app")!,
  framework: "vue",
  version: APP_VERSION,
  adapter: {
    setDeviceMode,
    mount(host, { report }) {
      const missing = new Set<string>();
      const toVue = (node: PreviewChild): VNodeChild => {
        if (typeof node === "string") return node;
        const component = node.tag.startsWith("any-")
          ? (Bindings as Record<string, any>)[pascal(node.tag)]
          : undefined;
        if (node.tag.startsWith("any-") && !component && !missing.has(node.tag)) {
          missing.add(node.tag);
          report("missing wrapper", `${pascal(node.tag)} is not exported by @anywhere-ui/vue`);
        }
        const props: Record<string, any> = { ...node.props };
        for (const [name, handler] of Object.entries(node.on)) props[handlerProp(name)] = handler;
        if (component && node.model && node.model in props) {
          // What `v-model="state"` compiles to on a component.
          props.modelValue = props[node.model];
          delete props[node.model];
          props["onUpdate:modelValue"] = (value: any) => node.onModel?.(value);
        }
        const children = node.children.map(toVue);
        return component
          ? h(component, props, children.length ? { default: () => children } : undefined)
          : h(node.tag, props, children);
      };
      const tree = shallowRef<PreviewChild[]>([]);
      const app = createApp({ render: () => tree.value.map(toVue) });
      app.mount(host);
      return {
        update: (nodes) => (tree.value = nodes),
        unmount: () => app.unmount(),
      };
    },
  },
});
