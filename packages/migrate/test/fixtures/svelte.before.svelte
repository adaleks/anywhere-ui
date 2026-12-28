<!-- Svelte: wrapper callbacks, bindings and the any-* tags. -->
<script lang="ts">
  import { AnyMultiselect, AnySlider } from "@anywhere-ui/svelte";
  let open = $state(false);
</script>

<AnySlider value={50} onSlideEnd={(event) => save(event.detail)} />
<AnyMultiselect options={cities} bind:isOpened={open} />
<any-tree on:nodeExpand|once={toggle}></any-tree>
<any-tree onnodeSelect={select}></any-tree>
