<!-- Svelte: wrapper callbacks, bindings and the any-* tags. -->
<script lang="ts">
  import { AnyMultiselect, AnySlider } from "@anywhere-ui/svelte";
  let open = $state(false);
</script>

<AnySlider value={50} onAOnSlideEnd={(event) => save(event.detail)} />
<AnyMultiselect options={cities} bind:visible={open} />
<any-tree on:aOnNodeToggle|once={toggle}></any-tree>
<any-tree onaOnNodeSelect={select}></any-tree>
