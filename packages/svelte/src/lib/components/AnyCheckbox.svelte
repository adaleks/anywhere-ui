<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    checked = $bindable(false),
    value,
    binary = false,
    indeterminate = false,
    label,
    disabled = false,
    name,
    inputId,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-checkbox"
  model="checked"
  detail="checked"
  props={{ value, binary, indeterminate, label, disabled, name, inputId, deviceMode }}
  bind:checked
  onValueChange={onValueChange}
  {...rest}
/>
