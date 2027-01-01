/** Shows the change between closed and open, and calls `update` when the sheet has to switch. */
export type SheetAnimation = (change: {
  sheet: HTMLDialogElement;
  /** The part that scrolls. */
  content: HTMLElement;
  opening: boolean;
  update: () => void;
}) => void;

export type DetailSheetProps = {
  open: boolean;
  onClose: () => void;
  /** "page" fills the whole screen. */
  variant?: "card" | "page";
  /** The element the sheet grows out of and shrinks back into. */
  originRef?: React.RefObject<HTMLElement | null>;
  /** Takes the place of growing out of `originRef`. Must not change between renders. */
  animate?: SheetAnimation;
  label: string;
  children: React.ReactNode;
};
