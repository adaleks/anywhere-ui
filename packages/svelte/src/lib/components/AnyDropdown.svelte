<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    options = [],
    placeholder,
    filter = false,
    showClear = false,
    disabled = false,
    optionLabel,
    optionValue,
    scrollHeight,
    filterPlaceholder,
    emptyMessage,
    emptyFilterMessage,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-dropdown"
  model="value"
  detail="value"
  props={{
    options,
    placeholder,
    filter,
    showClear,
    disabled,
    optionLabel,
    optionValue,
    scrollHeight,
    filterPlaceholder,
    emptyMessage,
    emptyFilterMessage,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
