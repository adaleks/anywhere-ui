<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable([]),
    options = [],
    placeholder,
    filter = false,
    showClear = false,
    showToggleAll = false,
    displaySelectedLabel,
    maxSelectedLabels,
    selectedItemsLabel,
    disabled = false,
    optionLabel,
    optionValue,
    deviceMode,
    header,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-multiselect"
  model="value"
  detail="value"
  props={{
    deviceMode,
    header,
    options,
    placeholder,
    filter,
    showClear,
    showToggleAll,
    displaySelectedLabel,
    maxSelectedLabels,
    selectedItemsLabel,
    disabled,
    optionLabel,
    optionValue,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
