<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(""),
    rows,
    autoResize = false,
    placeholder,
    disabled = false,
    readonly = false,
    maxlength,
    deviceMode,
    onValueChange,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-input-textarea"
  model="value"
  detail="value"
  props={{ rows, autoResize, placeholder, disabled, readonly, maxlength, deviceMode }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
/>
