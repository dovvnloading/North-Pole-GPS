import type { City, Mission } from "../core/mission";

export interface GlobeProps {
  mission: Mission;
  epoch: number;
  selectedCity: City | null;
  onSelectCity: (city: City) => void;
  mode: "3d" | "2d";
  follow: boolean;
  onFollowChange: (follow: boolean) => void;
  reducedMotion: boolean;
  showRoute: boolean;
  zoom: number;
  /** Report manual zoom so buttons and both map views share the camera scale. */
  onZoomChange: (zoom: number) => void;
  /** Virtual milliseconds per real millisecond. Use 1 for current, speed for rehearsal, 0 when paused. */
  playbackRate?: number;
  /** Increment only for an explicit Reset view action. */
  resetKey?: number;
  theme?: "normal" | "radar";
}
