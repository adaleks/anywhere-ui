<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(null),
    options = [],
    optionLabel = "label",
    optionValue = "value",
    optionDisabled = "disabled",
    optionIcon = "icon",
    multiple = false,
    allowEmpty = true,
    size = "normal",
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
    onAOnFocus,
    onAOnBlur,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
  });
</script>

<AnyElement
  tag="any-select-button"
  model="value"
  detail="value"
  props={{
    deviceMode,
    options,
    optionLabel,
    optionValue,
    optionDisabled,
    optionIcon,
    multiple,
    allowEmpty,
    size,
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
