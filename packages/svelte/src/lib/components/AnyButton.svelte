<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    label,
    icon,
    iconPos,
    disabled = false,
    loading = false,
    styleClass,
    badge,
    deviceMode,
    onAOnClick,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-button"
  props={{ label, icon, iconPos, disabled, loading, styleClass, badge, deviceMode }}
  events={{ aOnClick: onAOnClick }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
