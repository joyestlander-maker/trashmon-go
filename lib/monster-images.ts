import { ImageSourcePropType } from "react-native";

// Map imageKey to require() calls for bundled monster images
// Real TrashMon images provided by the user
export const MONSTER_IMAGES: Record<string, ImageSourcePropType> = {
  medico: require("@/assets/images/monsters/medico.png"),
  crunchy: require("@/assets/images/monsters/crunchy.png"),
  shredder: require("@/assets/images/monsters/shredder.png"),
  gobbler: require("@/assets/images/monsters/gobbler.png"),
  toyzilla: require("@/assets/images/monsters/toyzilla.png"),
  mrgreen: require("@/assets/images/monsters/mrgreen.png"),
  titanox: require("@/assets/images/monsters/titanox.png"),
  sparky: require("@/assets/images/monsters/sparky.png"),
  plastico: require("@/assets/images/monsters/plastico.png"),
  kongskrald: require("@/assets/images/monsters/kongskrald.png"),
  fiberfriend: require("@/assets/images/monsters/fiberfriend.png"),
  glitter: require("@/assets/images/monsters/glitter.png"),
  kludemon: require("@/assets/images/monsters/kludemon.png"),
  rubbermon: require("@/assets/images/monsters/rubbermon.png"),
};

// Placeholder colors for monsters that don't have real images yet
export const MONSTER_PLACEHOLDER_COLORS: Record<string, string> = {
  // No more placeholders needed - all monsters have real images!
};

export function getMonsterImage(imageKey: string): ImageSourcePropType | null {
  return MONSTER_IMAGES[imageKey] ?? null;
}

export function getMonsterPlaceholderColor(imageKey: string): string {
  return MONSTER_PLACEHOLDER_COLORS[imageKey] ?? "#FF8C42";
}
