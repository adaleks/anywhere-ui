<script lang="ts">
  // One node of the playground preview tree, rendered through the
  // @anywhere-ui/svelte wrappers the way an application would write them:
  // props, `on<Event>` callbacks, `bind:value` / `bind:checked` and children.
  import * as Bindings from "@anywhere-ui/svelte";
  import Self from "./PreviewNode.svelte";
  import type { PreviewChild, PreviewNode as PreviewElement } from "./shared/previews.js";

  type Props = { node: PreviewChild; report: (message: string, detail?: any) => void };

  let { node, report }: Props = $props();

  const pascal = (tag: string) =>
    tag.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());
  const missing = new Set<string>();

  const element = $derived(typeof node === "string" ? null : (node as PreviewElement));
  const component = $derived(
    element?.tag.startsWith("any-")
      ? (Bindings as Record<string, any>)[pascal(element.tag)]
      : undefined
  );
  // Component callbacks are `on<Event>` (onValueChange, onAOnClick); native
  // elements use the DOM event name (onclick).
  const handlers = $derived(
    Object.fromEntries(
      Object.entries(element?.on ?? {}).map(([name, handler]) => [
        component ? `on${name[0].toUpperCase()}${name.slice(1)}` : `on${name}`,
        handler,
      ])
    )
  );
  const passed = $derived.by(() => {
    const { [element?.model ?? ""]: _model, ...rest } = element?.props ?? {};
    return element?.model && component ? rest : (element?.props ?? {});
  });

  // The bound variable of `bind:value={state}`: a write is visible to the
  // wrapper at once, like a real $state, until the next tree brings the value.
  let bound = $state<{ value: any } | null>(null);
  $effect.pre(() => {
    void element?.props[element?.model ?? ""];
    bound = null;
  });
  const readBound = () => (bound ? bound.value : element?.props[element.model ?? ""]);
  const writeBound = (value: any) => {
    bound = { value };
    element?.onModel?.(value);
  };

  $effect(() => {
    if (element?.tag.startsWith("any-") && !component && !missing.has(element.tag)) {
      missing.add(element.tag);
      report("missing wrapper", `${pascal(element.tag)} is not exported by @anywhere-ui/svelte`);
    }
  });
</script>

{#snippet children()}
  {#each element?.children ?? [] as child, index (index)}
    <Self node={child} {report} />
  {/each}
{/snippet}

{#if typeof node === "string"}
  {node}
{:else if component && element?.model === "value"}
  {@const Component = component}
  <Component
    {...passed}
    {...handlers}
    bind:value={readBound, writeBound}
    children={element.children.length ? children : undefined}
  />
{:else if component && element?.model === "checked"}
  {@const Component = component}
  <Component
    {...passed}
    {...handlers}
    bind:checked={readBound, writeBound}
    children={element.children.length ? children : undefined}
  />
{:else if component}
  {@const Component = component}
  <Component {...passed} {...handlers} children={element?.children.length ? children : undefined} />
{:else if element}
  <svelte:element this={element.tag} {...passed} {...handlers}>
    {@render children()}
  </svelte:element>
{/if}
