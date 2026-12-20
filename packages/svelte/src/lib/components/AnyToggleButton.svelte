<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    checked = $bindable(false),
    checkedLabel = "Yes",
    uncheckedLabel = "No",
    checkedIcon,
    uncheckedIcon,
    iconPos = "left",
    size = "normal",
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    ariaLabel,
    ariaLabelledBy,
    anyTabIndex = 0,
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
  tag="any-toggle-button"
  model="checked"
  detail="checked"
  props={{
    deviceMode,
    checkedLabel,
    uncheckedLabel,
    checkedIcon,
    uncheckedIcon,
    iconPos,
    size,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    ariaLabel,
    ariaLabelledBy,
    anyTabIndex,
    name,
    inputId,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  bind:checked
  onValueChange={onValueChange}
  {events}
  {...rest}
/>
