export type DetailSheetProps = {
  open: boolean;
  onClose: () => void;
  /** The element the sheet grows out of and shrinks back into. */
  originRef: React.RefObject<HTMLElement | null>;
  label: string;
  children: React.ReactNode;
};
