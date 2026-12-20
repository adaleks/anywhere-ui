<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    name,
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
  props={{ name, deviceMode }}
  bind:value
  onValueChange={onValueChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
