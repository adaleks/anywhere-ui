<script lang="ts">
  import type { Snippet } from "svelte";
  import { BROWSER } from "esm-env";
  import { ABSENT_FALSE, JSON_PROPS, SSR_PROPS } from "./ssr-metadata";

  let {
    tag,
    props = {},
    model,
    detail = "value",
    value = $bindable(),
    checked = $bindable(),
    visible = $bindable(false),
    onValueChange,
    onVisibleChange,
    events = {},
    children,
    ...rest
  }: {
    tag: string;
    props?: Record<string, any>;
    model?: "value" | "checked" | "visible" | "both" | "value-visible";
    detail?: "value" | "checked" | "raw";
    value?: any;
    checked?: any;
    visible?: boolean;
    onValueChange?: (event: CustomEvent) => void;
    onVisibleChange?: (event: CustomEvent<boolean>) => void;
    events?: Record<string, (event: Event) => void>;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  let element = $state<any>(null);

  // Whether `key` is a component property (`styleClass`, `anyStyle`, `pt`, …)
  // rather than a plain HTML attribute (`class`, `id`, `aria-*`, `data-*`).
  // The components are defined before the app renders (setupAnywhereUISvelte),
  // so the class tells; a camelCase or non-primitive value is a property too.
  const isProperty = (key: string, value: unknown): boolean => {
    // no custom element registry on the server
    const proto = typeof customElements === "undefined" ? undefined : customElements.get(tag)?.prototype;
    if (proto && key in proto && !(key in HTMLElement.prototype)) return true;
    return /[A-Z]/.test(key) || (value !== null && typeof value === "object");
  };

  // Props a wrapper does not list itself arrive in `rest`:
  // - `on<Event>` callbacks (onAOnFocus, onAOnPanelShow, onPageChange, …) become
  //   listeners for `<event>`; spread onto the element they would listen to
  //   "AOnFocus" (Svelte keeps the case of event attributes, the components
  //   emit camelCase events);
  // - component properties are set as properties: on the first render the
  //   element is not upgraded yet, so a spread would set lowercase attributes
  //   (`styleclass=""`) the component never reads, and objects would turn
  //   into "[object Object]";
  // - everything else stays an attribute.
  const forwarded = $derived.by(() => {
    const listeners: Record<string, (event: Event) => void> = {};
    const properties: Record<string, any> = {};
    const attributes: Record<string, any> = {};
    for (const [key, value] of Object.entries(rest)) {
      if (/^on[A-Z]/.test(key) && typeof value === "function") {
        listeners[key[2].toLowerCase() + key.slice(3)] = value;
      } else if (isProperty(key, value)) {
        properties[key] = value;
      } else {
        attributes[key] = value;
      }
    }
    return { listeners, properties, attributes };
  });

  const BOOLEAN_ATTRIBUTES = new Set(["checked", "disabled", "hidden", "multiple", "open", "readonly", "required", "selected"]);

  // On the server the effects below never run, so the props are written as the
  // component's attributes (`helperText` → `helper-text`): the components render
  // with them on the server (`@anywhere-ui/svelte/kit`). An object or array prop the
  // component reads from JSON (`options`, `items`, a DataTable's `value`, #339) is written
  // as JSON; any other object only reaches the component in the browser.
  const serverAttributes = $derived.by(() => {
    if (BROWSER) return {};
    const names = SSR_PROPS[tag] ?? {};
    const json = JSON_PROPS[tag] ?? [];
    const values: Record<string, any> = { ...forwarded.properties, ...props };
    if (model === "value" || model === "both" || model === "value-visible") values.value = value;
    if (model === "checked" || model === "both") values.checked = checked;
    if (model === "visible" || model === "value-visible") values.visible = visible;
    const attributes: Record<string, string | undefined> = {};
    for (const [key, val] of Object.entries(values)) {
      const name = names[key];
      if (name && val != null && typeof val === "object" && json.includes(key)) {
        attributes[name] = JSON.stringify(val);
        continue;
      }
      if (!name || !["string", "number", "boolean"].includes(typeof val)) continue;
      // Svelte writes HTML boolean attributes (`disabled`, `readonly`, …) as present or
      // absent, so `disabled="false"` would arrive as `disabled=""` (true): leave a
      // false one out, which is the component's default. A form control reads any text of a
      // boolean attribute as true, so its false ones stay out too
      const absent = BOOLEAN_ATTRIBUTES.has(name) || ABSENT_FALSE[tag]?.includes(key);
      attributes[name] = val === false && absent ? undefined : String(val);
    }
    return attributes;
  });

  const payloadOf = (event: CustomEvent) => {
    if (detail === "raw") return event.detail;
    return event.detail?.[detail];
  };

  $effect(() => {
    if (!element) return;
    for (const [key, val] of Object.entries({ ...forwarded.properties, ...props })) {
      if (val === undefined) continue;
      try {
        element[key] = val;
      } catch {
        // read-only DOM properties are ignored
      }
    }
  });

  $effect(() => {
    if (!element) return;
    if (model === "value" || model === "both" || model === "value-visible") {
      if (value !== undefined) element.value = value;
    }
    if (model === "checked" || model === "both") {
      if (checked !== undefined) element.checked = checked;
    }
    if (model === "visible" || model === "value-visible") {
      if (visible !== undefined) element.visible = visible;
    }
  });

  $effect(() => {
    if (!element) return;
    const cleanups: Array<() => void> = [];

    if (model === "visible" || model === "value-visible") {
      const handler = (event: CustomEvent<boolean>) => {
        visible = !!event.detail;
        onVisibleChange?.(event);
      };
      element.addEventListener("visibleChange", handler);
      cleanups.push(() =>
        element.removeEventListener("visibleChange", handler)
      );
    }
    if (model === "value" || model === "both" || model === "value-visible" || model === "checked") {
      const handler = (event: CustomEvent) => {
        const payload = payloadOf(event);
        if (model === "value" || model === "both" || model === "value-visible") {
          value = payload;
        }
        if (model === "checked" || model === "both") {
          checked = event.detail?.checked ?? payload;
        }
        onValueChange?.(event);
      };
      element.addEventListener("valueChange", handler);
      cleanups.push(() => element.removeEventListener("valueChange", handler));
    }

    for (const [name, handler] of Object.entries({ ...forwarded.listeners, ...events })) {
      if (typeof handler !== "function") continue;
      element.addEventListener(name, handler as EventListener);
      cleanups.push(() =>
        element.removeEventListener(name, handler as EventListener)
      );
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  });
</script>

<svelte:element this={tag} bind:this={element} {...forwarded.attributes} {...serverAttributes}>
  {@render children?.()}
</svelte:element>
