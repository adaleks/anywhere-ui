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
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-multiselect"
  model="value"
  detail="value"
  props={{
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
