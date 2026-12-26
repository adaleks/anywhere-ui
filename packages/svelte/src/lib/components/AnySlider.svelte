<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(null),
    min = 0,
    max = 100,
    step = 1,
    range = false,
    orientation = "horizontal",
    tooltip = "none",
    showTicks = false,
    valueFormat,
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    ariaLabel,
    ariaLabelledBy,
    name,
    inputId,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onValueChange,
    onAOnSlideEnd,
    onSlideEnd,
    onAOnFocus,
    onAOnBlur,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnSlideEnd: onAOnSlideEnd,
    slideEnd: onSlideEnd, // deprecated name, removed in 1.0.0
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
  });
</script>

<AnyElement
  tag="any-slider"
  model="value"
  detail="value"
  props={{
    deviceMode,
    min,
    max,
    step,
    range,
    orientation,
    tooltip,
    showTicks,
    valueFormat,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    ariaLabel,
    ariaLabelledBy,
    name,
    inputId,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  bind:value
  onValueChange={onValueChange}
  {events}
  {...rest}
/>
