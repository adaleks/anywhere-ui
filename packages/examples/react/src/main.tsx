// React chapter: the preview tree becomes React elements through the
// @anywhere-ui/react wrappers; events are passed as `on<Event>` props and the
// tree is re-rendered on every playground update, as a React app would do.
import { createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import * as Bindings from "@anywhere-ui/react";
import { setupAnywhereUIReact } from "@anywhere-ui/react";
import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";
// The documented import: the configuration and device mode are shared by
// every AnywhereUI build on the page, so this reaches the components the
// binding defines from dist/components.
import { setDeviceMode } from "@anywhere-ui/core";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./shared/playground.css";
import { createPlayground } from "./shared/playground.js";
import type { PreviewChild } from "./shared/previews.js";
import { APP_VERSION } from "./shared/version.js";

setupAnywhereUIReact();
defineCustomElements();

const pascal = (tag: string) =>
  tag.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());
const handlerProp = (event: string) => `on${event[0].toUpperCase()}${event.slice(1)}`;

const NATIVE_PROPS: Record<string, string> = { class: "className", tabindex: "tabIndex" };

createPlayground({
  root: document.getElementById("root")!,
  framework: "react",
  version: APP_VERSION,
  adapter: {
    setDeviceMode,
    mount(host, { report }) {
      const missing = new Set<string>();
      const toReact = (node: PreviewChild, key: number): ReactNode => {
        if (typeof node === "string") return node;
        const component = node.tag.startsWith("any-")
          ? (Bindings as Record<string, any>)[pascal(node.tag)]
          : undefined;
        if (node.tag.startsWith("any-") && !component && !missing.has(node.tag)) {
          missing.add(node.tag);
          report("missing wrapper", `${pascal(node.tag)} is not exported by @anywhere-ui/react`);
        }
        const props: Record<string, any> = { key };
        for (const [name, value] of Object.entries(node.props)) {
          props[component ? name : NATIVE_PROPS[name] ?? name] = value;
        }
        for (const [name, handler] of Object.entries(node.on)) props[handlerProp(name)] = handler;
        return createElement(
          component ?? node.tag,
          props,
          ...node.children.map((child, index) => toReact(child, index))
        );
      };
      const root = createRoot(host);
      return {
        update: (nodes) => root.render(nodes.map((node, index) => toReact(node, index))),
        unmount: () => root.unmount(),
      };
    },
  },
});
