<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    checked = $bindable(false),
    disabled = false,
    trueValue = true,
    falseValue = false,
    name,
    inputId,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-input-switch"
  model="checked"
  detail="checked"
  props={{ disabled, trueValue, falseValue, name, inputId, deviceMode }}
  bind:checked
  onValueChange={onValueChange}
  {...rest}
/>
