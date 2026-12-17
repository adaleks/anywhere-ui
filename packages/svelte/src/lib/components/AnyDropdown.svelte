<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    options = [],
    placeholder,
    filter = false,
    showClear = false,
    disabled = false,
    appendTo = "self",
    optionLabel,
    optionValue,
    scrollHeight,
    filterPlaceholder,
    emptyMessage,
    emptyFilterMessage,
    deviceMode,
    header,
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
    appendTo,
    optionLabel,
    optionValue,
    scrollHeight,
    filterPlaceholder,
    emptyMessage,
    emptyFilterMessage,
    deviceMode,
    header,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
