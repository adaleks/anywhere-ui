<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
    header = "Confirm",
    message = "Are you sure?",
    acceptLabel = "Accept",
    rejectLabel = "Cancel",
    severity = "primary",
    unstyled,
    externalStyles,
    pt,
    deviceMode,
    onAccept,
    onReject,
    onVisibleChange,
    ...rest
  }: any = $props();

  const events = $derived({
    accept: onAccept,
    reject: onReject,
  });
</script>

<AnyElement
  tag="any-confirm-dialog"
  model="visible"
  props={{
    header,
    message,
    acceptLabel,
    rejectLabel,
    severity,
    unstyled,
    externalStyles,
    pt,
    deviceMode,
  }}
  bind:visible
  onVisibleChange={onVisibleChange}
  {events}
  {...rest}
/>
