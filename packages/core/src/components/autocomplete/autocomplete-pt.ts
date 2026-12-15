import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the autocomplete.
 */
export interface AnyAutocompletePassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The text input. */
  input?: PTSection;
  /** The suggestions overlay panel. */
  panel?: PTSection;
  /** The loading state. */
  loading?: PTSection;
  /** The empty results state. */
  empty?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
