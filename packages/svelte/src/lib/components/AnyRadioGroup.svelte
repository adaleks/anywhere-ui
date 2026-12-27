<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    name,
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    deviceMode,
    onValueChange,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-radio-group"
  model="value"
  detail="value"
  props={{ name, disabled, readonly, required, invalid, helperText, deviceMode }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
