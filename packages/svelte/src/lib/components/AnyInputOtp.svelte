<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    length = 4,
    integerOnly = false,
    mask = false,
    name,
    autocomplete = "one-time-code",
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    cellLabel,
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
  tag="any-input-otp"
  model="value"
  detail="raw"
  props={{
    length,
    integerOnly,
    mask,
    name,
    autocomplete,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    cellLabel,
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
