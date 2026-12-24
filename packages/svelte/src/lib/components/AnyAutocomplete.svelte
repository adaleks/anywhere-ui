<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    options = [],
    optionLabel = "label",
    optionValue = "value",
    placeholder = "",
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    allowCustom = false,
    minLength = 0,
    delay = 0,
    filterMatchMode = "contains",
    filter = true,
    loading = false,
    emptyMessage = "No results",
    showClear = false,
    showAnimation = "fadeScaleIn",
    hideAnimation = "fadeScaleOut",
    panelScrollHeight = "200px",
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    header,
    closeLabel,
    multiple = false,
    dropdown = false,
    dropdownMode = "blank",
    dropdownLabel = "Show suggestions",
    doneLabel = "Done",
    onValueChange,
    onAOnQuery,
    onAOnFocus,
    onAOnBlur,
    onAOnClear,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnQuery: onAOnQuery,
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
    aOnClear: onAOnClear,
  });
</script>

<AnyElement
  tag="any-autocomplete"
  model="value"
  detail="raw"
  props={{
    options,
    optionLabel,
    optionValue,
    placeholder,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    allowCustom,
    minLength,
    delay,
    filterMatchMode,
    filter,
    loading,
    emptyMessage,
    showClear,
    showAnimation,
    hideAnimation,
    panelScrollHeight,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    header,
    closeLabel,
    multiple,
    dropdown,
    dropdownMode,
    dropdownLabel,
    doneLabel,
  }}
  bind:value
  onValueChange={onValueChange}
  {events}
  {...rest}
/>
