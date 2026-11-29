<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    tag,
    props = {},
    model,
    detail = "value",
    value = $bindable(),
    checked = $bindable(),
    onValueChange,
    events = {},
    children,
    ...rest
  }: {
    tag: string;
    props?: Record<string, any>;
    model?: "value" | "checked" | "both";
    detail?: "value" | "checked" | "raw";
    value?: any;
    checked?: any;
    onValueChange?: (event: CustomEvent) => void;
    events?: Record<string, (event: Event) => void>;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  let element = $state<any>(null);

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
    if (model === "value" || model === "both") {
      if (value !== undefined) element.value = value;
    }
    if (model === "checked" || model === "both") {
      if (checked !== undefined) element.checked = checked;
    }
  });

  $effect(() => {
    if (!element) return;
    const cleanups: Array<() => void> = [];

    if (model) {
      const handler = (event: CustomEvent) => {
        const payload = payloadOf(event);
        if (model === "value" || model === "both") value = payload;
        if (model === "checked" || model === "both") {
          checked = event.detail?.checked ?? payload;
        }
        onValueChange?.(event);
      };
      element.addEventListener("valueChange", handler);
      cleanups.push(() => element.removeEventListener("valueChange", handler));
    }

    for (const [name, handler] of Object.entries(events)) {
      if (typeof handler !== "function") continue;
      element.addEventListener(name, handler as EventListener);
      cleanups.push(() =>
        element.removeEventListener(name, handler as EventListener)
      );
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  });
</script>

<svelte:element this={tag} bind:this={element} {...rest}>
  {@render children?.()}
</svelte:element>
