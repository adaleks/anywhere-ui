"use client";

// A client component with state: proves that the server markup hydrates into
// working components (events reach React, React re-renders them).
import { useState } from "react";
import { AnyButton, AnyInputText, AnyVirtualScroller } from "@anywhere-ui/react/next";

const ROWS = Array.from({ length: 200 }, (_, index) => ({ label: `Row ${index + 1}` }));

export function Counter() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Ada");
  return (
    <section data-ssr="interactive">
      <AnyButton id="increment" label={`Clicked ${count}`} onAOnClick={() => setCount(count + 1)} />
      <AnyInputText id="name" label="Name" value={name} onValueChange={(event) => setName(String(event.detail ?? ""))} />
      {/* rendered in the browser after hydration (it builds rows around its children) */}
      <AnyVirtualScroller id="rows" items={ROWS} itemSize={32} style={{ height: "8rem" }}>
        <div slot="item">#=item.label#</div>
      </AnyVirtualScroller>
      <p id="state">
        count={count} name={name}
      </p>
    </section>
  );
}
