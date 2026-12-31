<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = $bindable(),
    stars = 5,
    cancel = true,
    selectedIcon,
    unselectedIcon,
    name,
    disabled = false,
    readonly = false,
    required = false,
    invalid = false,
    helperText,
    starLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onValueChange,
    onAOnFocus,
    onAOnBlur,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnFocus: onAOnFocus,
    aOnBlur: onAOnBlur,
  });
</script>

<AnyElement
  tag="any-rating"
  model="value"
  detail="raw"
  props={{
    stars,
    cancel,
    selectedIcon,
    unselectedIcon,
    name,
    disabled,
    readonly,
    required,
    invalid,
    helperText,
    starLabel,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  bind:value
  onValueChange={onValueChange}
  {events}
  {...rest}
>
  {@render children?.()}
</AnyElement>
