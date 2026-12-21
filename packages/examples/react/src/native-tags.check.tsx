// Type check only (`tsc` in the build, never bundled): the documented React 19
// usage of the plain <any-*> tags must compile against the JSX types that
// @anywhere-ui/core generates, and wrong prop types must not.
import { useState } from "react";
import type { AnyDropdownCustomEvent } from "@anywhere-ui/core";

const cities = [
  { name: "Rome", code: "RM" },
  { name: "Paris", code: "PRS" },
];

export function NativeTagsCheck() {
  const [city, setCity] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  return (
    <>
      <any-dropdown
        options={cities}
        optionLabel="name"
        optionValue="code"
        value={city}
        deviceMode="auto"
        onvalueChange={(event: AnyDropdownCustomEvent<any>) => setCity(event.detail.value)}
      />
      <any-checkbox binary checked={accepted} onvalueChange={(event) => setAccepted(event.detail.checked)} />
      <any-button label="Save" onaOnClick={() => console.log(city, accepted)} />
      {/* @ts-expect-error optionLabel is a string */}
      <any-dropdown optionLabel={42} />
    </>
  );
}
