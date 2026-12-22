<script lang="ts">
  import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
  import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";

  let { children } = $props();

  // defines the custom elements in the browser (a no-op on the server)
  setupAnywhereUISvelte();
</script>

{@render children()}
