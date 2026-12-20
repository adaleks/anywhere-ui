<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(null),
    min,
    max,
    step,
    showButtons = false,
    buttonLayout = "stacked",
    prefix,
    suffix,
    placeholder,
    disabled = false,
    readonly = false,
    mode,
    locale,
    currency,
    useGrouping,
    maxFractionDigits,
    minFractionDigits,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-input-number"
  model="value"
  detail="value"
  props={{
    min,
    max,
    step,
    showButtons,
    buttonLayout,
    prefix,
    suffix,
    placeholder,
    disabled,
    readonly,
    mode,
    locale,
    currency,
    useGrouping,
    maxFractionDigits,
    minFractionDigits,
    deviceMode,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
