// React: the wrappers' props and a React 19 any-* tag.
import { useRef } from "react";
import { AnyButton, AnyDataTable, AnyVirtualScroller } from "@anywhere-ui/react";

export function Orders({ rows, onSave }: { rows: Row[]; onSave: () => void }) {
  const button = useRef<HTMLAnyButtonElement>(null);
  const focusSave = async () => (await button.current?.getNativeElement())?.focus();
  return (
    <>
      <AnyDataTable
        value={rows}
        onAOnRowToggle={(event) => console.log(event.detail)}
        onAOnRowGroupToggle={(event) => (event.detail.expanded ? open() : close())}
        onAOnRowReorder={reorder}
      />
      <AnyVirtualScroller items={rows} emptyMessage="No rows" />
      <any-virtual-scroller onaOnClusterChange={(event) => setCluster(event.detail)}></any-virtual-scroller>
      <AnyButton ref={button} label="Save" className="[&::part(root)]:rounded-full" onAOnClick={onSave} />
      <div onClick={() => setState({ isOpened: true })}>{state.isOpened ? "open" : "closed"}</div>
    </>
  );
}
