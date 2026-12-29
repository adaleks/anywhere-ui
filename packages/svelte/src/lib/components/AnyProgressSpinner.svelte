<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    strokeWidth = 4,
    animationDuration = "2s",
    ariaLabel,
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
  tag="any-progress-spinner"
  props={{ strokeWidth, animationDuration, ariaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
/>
