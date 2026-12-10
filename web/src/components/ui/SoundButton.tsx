import { Button } from "@heroui/react";
import type { ComponentProps } from "react";
import { playCue, type SoundCueId } from "@/lib/sound";

type HeroButtonProps = ComponentProps<typeof Button>;

export interface SoundButtonProps extends Omit<HeroButtonProps, "onPress"> {
  /**
   * Cue played on activation. Defaults to the multi-sample "click";
   * pass null for a silent button.
   */
  pressCue?: SoundCueId | null;
  onPress?: HeroButtonProps["onPress"];
}

/**
 * HeroUI Button that plays a sound cue on activation. Drop-in wrapper:
 * every prop forwards untouched and the cue fires before the caller's
 * onPress. Sounds only play when the user enabled them (muted by default).
 */
export function SoundButton({ pressCue = "click", onPress, ...buttonProps }: SoundButtonProps) {
  return (
    <Button
      {...buttonProps}
      onPress={(event) => {
        if (pressCue) playCue(pressCue);
        onPress?.(event);
      }}
    />
  );
}
