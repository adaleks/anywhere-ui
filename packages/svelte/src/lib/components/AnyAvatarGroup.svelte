<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { max, ariaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles, children, ...rest }: any =
    $props();
</script>

<AnyElement
  tag="any-avatar-group"
  props={{ max, ariaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
