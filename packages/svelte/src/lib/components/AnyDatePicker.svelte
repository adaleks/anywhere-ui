<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    visible = $bindable(false),
    selectionMode = "single",
    placeholder,
    disabled = false,
    readonly = false,
    minDate,
    maxDate,
    disabledDates,
    locale,
    firstDayOfWeek = 0,
    showButtonBar = true,
    inputId,
    ariaLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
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
    placeholder,
    disabled,
    readonly,
    minDate,
    maxDate,
    disabledDates,
    locale,
    firstDayOfWeek,
    showButtonBar,
    inputId,
    ariaLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  bind:value
  bind:visible
  onValueChange={onValueChange}
  onVisibleChange={onVisibleChange}
  {...rest}
/>
