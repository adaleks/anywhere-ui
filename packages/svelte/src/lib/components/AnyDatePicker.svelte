<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    visible = $bindable(false),
    selectionMode = "single",
    name,
    placeholder,
    required = false,
    invalid = false,
    helperText,
    disabled = false,
    readonly = false,
    minDate,
    maxDate,
    disabledDates,
    locale,
    firstDayOfWeek = 0,
    showButtonBar = true,
    view = "date",
    inline = false,
    appendTo = "self",
    showTime = false,
    timeOnly = false,
    hourFormat,
    presets = [],
    numberOfMonths = 1,
    showWeek = false,
    weekHeader,
    dateTemplate,
    inputId,
    ariaLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    header,
    closeLabel = "Close",
    doneLabel = "Done",
    onValueChange,
    onVisibleChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-date-picker"
  model="value-visible"
  detail="raw"
  props={{
    selectionMode,
    name,
    placeholder,
    required,
    invalid,
    helperText,
    disabled,
    readonly,
    minDate,
    maxDate,
    disabledDates,
    locale,
    firstDayOfWeek,
    showButtonBar,
    view,
    inline,
    appendTo,
    showTime,
    timeOnly,
    hourFormat,
    presets,
    numberOfMonths,
    showWeek,
    weekHeader,
    dateTemplate,
    inputId,
    ariaLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    header,
    closeLabel,
    doneLabel,
  }}
  bind:value
  bind:visible
  onValueChange={onValueChange}
  onVisibleChange={onVisibleChange}
  {...rest}
/>
