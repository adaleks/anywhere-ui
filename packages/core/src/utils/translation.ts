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
}
