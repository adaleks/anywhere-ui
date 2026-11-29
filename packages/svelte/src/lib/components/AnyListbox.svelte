<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    options = [],
    multiple = false,
    filter = false,
    checkbox = false,
    disabled = false,
    optionLabel,
    optionValue,
    listStyle,
    scrollHeight,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-listbox"
  model="value"
  detail="value"
  props={{
    options,
    multiple,
    filter,
    checkbox,
    disabled,
    optionLabel,
    optionValue,
    listStyle,
    scrollHeight,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
