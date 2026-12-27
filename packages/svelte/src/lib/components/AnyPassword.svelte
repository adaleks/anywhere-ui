<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    inputId,
    name,
    placeholder,
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    maxlength,
    autocomplete,
    toggleMask = false,
    toggleLabel,
    feedback = false,
    promptLabel,
    weakLabel,
    mediumLabel,
    strongLabel,
    mediumRegex,
    strongRegex,
    showAnimation = "fadeScaleIn",
    hideAnimation = "fadeScaleOut",
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onValueChange,
    onAOnFocus,
    onAOnBlur,
    footer,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
  });

  // A spread: a static slot="…" under a component is Svelte's own (legacy) slot,
  // not the custom element's footer slot.
  const footerSlot = { slot: "footer" };
</script>

<AnyElement
  tag="any-password"
  model="value"
  detail="raw"
  props={{
    inputId,
    name,
    placeholder,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    maxlength,
    autocomplete,
    toggleMask,
    toggleLabel,
    feedback,
    promptLabel,
    weakLabel,
    mediumLabel,
    strongLabel,
    mediumRegex,
    strongRegex,
    showAnimation,
    hideAnimation,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  bind:value
  onValueChange={onValueChange}
  {events}
  {...rest}
>
  {#if footer}
    <div {...footerSlot}>{@render footer()}</div>
  {/if}
  {@render children?.()}
</AnyElement>
