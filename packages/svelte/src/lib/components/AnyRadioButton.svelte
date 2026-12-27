<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    name,
    value,
    label,
    checked = $bindable(false),
    disabled = false,
    readonly = false,
    inputId,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-radio-button"
  model="checked"
  detail="checked"
  props={{ name, value, label, disabled, readonly, inputId, deviceMode }}
  bind:checked
  onValueChange={onValueChange}
  {...rest}
/>
