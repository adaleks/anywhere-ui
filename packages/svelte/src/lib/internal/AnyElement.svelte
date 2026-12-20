<script lang="ts">
  import type { Snippet } from "svelte";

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

  // `on<Event>` callbacks a wrapper does not map itself (onAOnFocus,
  // onAOnPanelShow, onPageChange, …) become listeners for `<event>`. Spread
  // onto the element they would listen to "AOnFocus": Svelte keeps the case of
  // event attributes, and the components emit camelCase events.
  const forwarded = $derived.by(() => {
    const listeners: Record<string, (event: Event) => void> = {};
    const attributes: Record<string, any> = {};
    for (const [key, value] of Object.entries(rest)) {
      if (/^on[A-Z]/.test(key) && typeof value === "function") {
        listeners[key[2].toLowerCase() + key.slice(3)] = value;
      } else {
        attributes[key] = value;
      }
    }
    return { listeners, attributes };
  });

  const payloadOf = (event: CustomEvent) => {
    if (detail === "raw") return event.detail;
    return event.detail?.[detail];
  };

  $effect(() => {
    if (!element) return;
    for (const [key, val] of Object.entries(props)) {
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

<svelte:element this={tag} bind:this={element} {...forwarded.attributes}>
  {@render children?.()}
</svelte:element>
