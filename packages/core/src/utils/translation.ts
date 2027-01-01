export interface Translation {
  emptyMessage?: string;
  emptyFilterMessage?: string;
  choose?: string;
  /** Password: the strength text before anything is typed. */
  passwordPrompt?: string;
  /** Password: the strength texts. */
  weak?: string;
  medium?: string;
  strong?: string;
  /** Password: the accessible label of the show/hide button. */
  showPassword?: string;
  /** Message: the accessible label of the close button. */
  close?: string;
  /** ProgressSpinner: the accessible label of the spinner. */
  loading?: string;
  /** AvatarGroup: the accessible label of the "+N" avatar; `{0}` is the number of hidden avatars. */
  moreItems?: string;
  /** InputOtp: the accessible label of a cell; `{0}` is its position and `{1}` the length. */
  otpCharacter?: string;
  /** Rating: the accessible label of a star; `{0}` is its value and `{1}` the number of stars. */
  ratingStar?: string;
  /** Panel: the accessible label of the toggle button when the panel has no title. */
  toggle?: string;
  /** Splitter: the accessible label of a gutter; `{0}` is the position of the panel it resizes. */
  resizePanel?: string;
}
