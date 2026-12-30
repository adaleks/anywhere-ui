<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    mask,
    slotChar = "_",
    autoClear = true,
    unmask = false,
    inputId,
    name,
    placeholder,
    autocomplete,
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onValueChange,
    onAOnComplete,
    onAOnFocus,
    onAOnBlur,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnComplete: onAOnComplete,
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
  });
</script>

<AnyElement
  tag="any-input-mask"
  model="value"
  detail="raw"
  props={{
    mask,
    slotChar,
    autoClear,
    unmask,
    inputId,
    name,
    placeholder,
    autocomplete,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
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
  {@render children?.()}
</AnyElement>
