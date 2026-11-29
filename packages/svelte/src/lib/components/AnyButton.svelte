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
    onAOnClick,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-button"
  props={{ label, icon, iconPos, disabled, loading, styleClass, badge }}
  events={{ aOnClick: onAOnClick }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
