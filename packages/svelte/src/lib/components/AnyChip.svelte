<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    label,
    icon,
    image,
    imageAlt,
    removable = false,
    removeIcon,
    removeAriaLabel,
    disabled = false,
    anyTabIndex,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onAOnRemove,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-chip"
  props={{
    label,
    icon,
    image,
    imageAlt,
    removable,
    removeIcon,
    removeAriaLabel,
    disabled,
    anyTabIndex,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  events={{ aOnRemove: onAOnRemove }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
