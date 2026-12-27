<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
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
    onVisibleChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-dropdown"
  model="value-visible"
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
  bind:visible
  onValueChange={onValueChange}
  onVisibleChange={onVisibleChange}
  {...rest}
/>
