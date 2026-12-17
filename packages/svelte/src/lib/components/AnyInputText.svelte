<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(""),
    label,
    placeholder,
    floatLabel = false,
    disabled = false,
    readonly = false,
    size,
    maxlength,
    inputClass,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-input-text"
  model="value"
  detail="raw"
  props={{
    label,
    placeholder,
    floatLabel,
    disabled,
    readonly,
    size,
    maxlength,
    inputClass,
    deviceMode,
  }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
