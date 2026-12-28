// React: the wrappers' props and a React 19 any-* tag.
import { useRef } from "react";
import { AnyButton, AnyDataTable, AnyVirtualScroller } from "@anywhere-ui/react";

export function Orders({ rows, onSave }: { rows: Row[]; onSave: () => void }) {
  const button = useRef<HTMLAnyButtonElement>(null);
  const focusSave = async () => (await button.current?.getButtonRef())?.focus();
  return (
    <>
      <AnyDataTable
        value={rows}
        onRowToggle={(event) => console.log(event.detail)}
        onRowGroupToggle={(event) => (event.detail.expanded ? open() : close())}
        onRowReorder={reorder}
      />
      <AnyVirtualScroller items={rows} noDataText="No rows" />
      <any-virtual-scroller onclusterChanged={(event) => setCluster(event.detail)}></any-virtual-scroller>
      <AnyButton ref={button} label="Save" className="[&::part(any-button)]:rounded-full" onAOnClick={onSave} />
      <div onClick={() => setState({ isOpened: true })}>{state.isOpened ? "open" : "closed"}</div>
    </>
  );
}
