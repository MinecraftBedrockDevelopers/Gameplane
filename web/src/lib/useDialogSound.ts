// Dialog open/close sound cues (Phase 4 of the UI overhaul).
// Plays the "open" cue when a dialog's `open` prop transitions to true and
// the "close" cue when it transitions back — never on initial mount, so a
// page that renders with a dialog closed stays silent, and one rendered
// already-open (deep link) plays nothing either. Silent when muted.

import { useEffect, useRef } from "react";
import { playCue } from "./sound";

export function useDialogSound(open: boolean): void {
  const prev = useRef(open);
  useEffect(() => {
    if (open && !prev.current) playCue("open");
    if (!open && prev.current) playCue("close");
    prev.current = open;
  }, [open]);
}
