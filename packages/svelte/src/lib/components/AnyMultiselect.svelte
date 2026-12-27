<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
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
    onVisibleChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-multiselect"
  model="value-visible"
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
  bind:visible
  onValueChange={onValueChange}
  onVisibleChange={onVisibleChange}
  {...rest}
/>
