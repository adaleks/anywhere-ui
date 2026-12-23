<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = 0,
    max = 100,
    mode = "determinate",
    showValue = true,
    label,
    unit = "%",
    respectReducedMotion = false,
    striped = false,
    animated = false,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-progress-bar"
  props={{
    value,
    max,
    mode,
    showValue,
    label,
    unit,
    respectReducedMotion,
    striped,
    animated,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {...rest}
/>
