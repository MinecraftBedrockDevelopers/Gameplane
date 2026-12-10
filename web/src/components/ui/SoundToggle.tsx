import { Volume2, VolumeX } from "lucide-react";
import { useOptionalIntl } from "@/lib/i18n/format";

export interface SoundToggleProps {
  enabled: boolean;
  /** Called with the new value when the toggle is pressed. */
  onToggle: (enabled: boolean) => void;
}

/** Icon-only sound-effects toggle for the sidebar footer. Controlled component — the caller owns persistence. */
export function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  const intl = useOptionalIntl();
  const label = intl.formatMessage({
    id: "web.components.ui.sound_toggle.sound_effects",
    defaultMessage: "Sound effects",
    description: "Sidebar: icon-only button that turns interface sound effects on or off; screen-reader name and tooltip",
  });

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      onClick={() => onToggle(!enabled)}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-border/60 hover:text-fg"
    >
      {enabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );
}
