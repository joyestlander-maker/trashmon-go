import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type TrashType = "plastic" | "metal" | "paper" | "glass" | "organic" | "electronic" | "medical" | "food" | "toy" | "residual" | "textile" | "sharp";
export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export interface TrashMon {
  id: string;
  name: string;
  type: TrashType;
  rarity: Rarity;
  description: string;
  imageKey: string; // key to look up the image in MONSTER_IMAGES
  caughtAt: string; // ISO date string
  xpValue: number;
  imageData?: string; // Base64 image data for UGC monsters
}

export interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalTrashCollected: number;
  collection: TrashMon[];
  badges: string[];
  coins: number; // Currency earned from trade-ins
  hasSeenWelcome?: boolean;
  ugcUnlocked: boolean; // Can user upload custom TrashMons?
  ugcMilestoneReached: number; // Highest milestone reached (10, 50, 100, etc.)
  userGeneratedMonsters: TrashMon[]; // Custom TrashMons uploaded by player
  milestonesClaimed: number[]; // Milestones already claimed (to avoid duplicate rewards)
}

export interface GameState {
  player: PlayerProfile;
  isLoaded: boolean;
}

// ─── Monster Database ────────────────────────────────────────────────────────

export const MONSTER_DATABASE: Omit<TrashMon, "id" | "caughtAt">[] = [
  {
    name: "Crunchy",
    type: "glass",
    rarity: "common",
    description: "Et knasende monster lavet af glasskår, porcelæn og potteskår! Crunchy elsker at samle alt det skarpe og knuste og omdanne det til noget smukt!",
    imageKey: "crunchy",
    xpValue: 20,
  },
  {
    name: "Plastico",
    type: "plastic",
    rarity: "common",
    description: "Et sejt monster bygget af plastikflasker, poser og emballage! Plastico sørger for at plastik aldrig ender i havet!",
    imageKey: "plastico",
    xpValue: 20,
  },
  {
    name: "Shredder",
    type: "paper",
    rarity: "common",
    description: "A paper monster who can fold himself into any shape. His favorite trick is turning old newspapers into origami birds!",
    imageKey: "shredder",
    xpValue: 20,
  },
  {
    name: "Sparky",
    type: "electronic",
    rarity: "uncommon",
    description: "Et farligt monster bygget af gamle batterier, kabler og giftige komponenter! Sparky samler miljøgiftigt elektronisk affald og sørger for at det aldrig ender i naturen!",
    imageKey: "sparky",
    xpValue: 35,
  },
  {
    name: "Mr. Green",
    type: "organic",
    rarity: "uncommon",
    description: "Et vildt monster bygget af rådne bananer, gulerødder og æbler! Mr. Green lever af ikke-animalsk organisk affald og omdanner frugt og grøntsager til ny energi!",
    imageKey: "mrgreen",
    xpValue: 35,
  },

  {
    name: "Titanox",
    type: "metal",
    rarity: "legendary",
    description: "The legendary king of all TrashMons! Titanox is forged from the rarest metals and protects the environment with his mighty recycling powers!",
    imageKey: "titanox",
    xpValue: 100,
  },
  {
    name: "Medico",
    type: "medical",
    rarity: "rare",
    description: "En farlig, men venlig monster lavet af hospitalsaffald! Medico bærer en sygeplejerske-hat med rødt kors og har sprøjte-øjne. Han sørger for, at medicinaffald aldrig ender i naturen!",
    imageKey: "medico",
    xpValue: 60,
  },
  {
    name: "Gobbler",
    type: "food",
    rarity: "uncommon",
    description: "Et vildt madaffaldsmonster lavet af rådne bananer, æbler og gulerødder! Gobbler elsker at kompostere og omdanne madrester til næring for jorden!",
    imageKey: "gobbler",
    xpValue: 35,
  },
  {
    name: "Toyzilla",
    type: "toy",
    rarity: "rare",
    description: "Et mægtigt monster bygget af kasseret legetøj og plastikdinosaurer! Toyzilla samler alle de glemte legetøjsvenner og giver dem nyt liv!",
    imageKey: "toyzilla",
    xpValue: 50,
  },
  {
    name: "Kong Skrald",
    type: "residual",
    rarity: "legendary",
    description: "Kongen af alt skrald! Kong Skrald er bygget af alt det affald, der ikke passer andre steder. Han hersker over restaffaldet og sørger for at intet går til spilde!",
    imageKey: "kongskrald",
    xpValue: 100,
  },
  {
    name: "Fiber Friend",
    type: "textile",
    rarity: "uncommon",
    description: "Et venligt monster lavet af gamle klaeder, toj og tekstiler! Fiber Friend elsker at genbruge stof og gore det til noget nyt og smukt!",
    imageKey: "fiberfriend",
    xpValue: 40,
  },
  {
    name: "Glitter",
    type: "sharp",
    rarity: "rare",
    description: "Et glitrende monster lavet af skarpe genstande, nale, knive og andre farlige ting! Glitter handler med glans og pryd og omdanner det skarpe til smukt!",
    imageKey: "glitter",
    xpValue: 60,
  },
];

// ─── Rarity Config ───────────────────────────────────────────────────────────

export const RARITY_CONFIG: Record<Rarity, { color: string; stars: number; chance: number }> = {
  common: { color: "#8B8B8B", stars: 1, chance: 0.45 },
  uncommon: { color: "#4CAF50", stars: 2, chance: 0.30 },
  rare: { color: "#2196F3", stars: 3, chance: 0.20 },
  legendary: { color: "#FFD700", stars: 4, chance: 0.05 },
};

export const TYPE_CONFIG: Record<TrashType, { label: string; emoji: string; color: string }> = {
  plastic: { label: "Plastik", emoji: "♻️", color: "#42A5F5" },
  metal: { label: "Metal", emoji: "🔩", color: "#78909C" },
  paper: { label: "Papir", emoji: "📄", color: "#A1887F" },
  glass: { label: "Glas", emoji: "💎", color: "#80DEEA" },
  organic: { label: "Organisk", emoji: "🌿", color: "#66BB6A" },
  electronic: { label: "Elektronik", emoji: "⚡", color: "#FFEE58" },
  medical: { label: "Medicin", emoji: "💊", color: "#E53935" },
  food: { label: "Madaffald", emoji: "🍌", color: "#FF9800" },
  toy: { label: "Legetøj", emoji: "🧸", color: "#E040FB" },
  residual: { label: "Restaffald", emoji: "🗑️", color: "#8D6E63" },
  textile: { label: "Tekstil", emoji: "🧵", color: "#AB47BC" },
  sharp: { label: "Skarpe Genstande", emoji: "⚠️", color: "#FF6F00" },
};

// ─── Helper Functions ────────────────────────────────────────────────────────

const STORAGE_KEY = "trashmon_game_state";

export const MILESTONES = [
  { threshold: 100, reward: 500, label: "100 stk skrald" },
  { threshold: 250, reward: 1500, label: "250 stk skrald" },
  { threshold: 500, reward: 3000, label: "500 stk skrald" },
  { threshold: 1000, reward: 6000, label: "1000 stk skrald" },
  { threshold: 2500, reward: 15000, label: "2500 stk skrald" },
  { threshold: 5000, reward: 30000, label: "5000 stk skrald" },
];

export function getDefaultPlayer(): PlayerProfile {
  return {
    name: "TrashMon Trainer",
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    totalTrashCollected: 0,
    collection: [],
    badges: [],
    coins: 0,
    hasSeenWelcome: false,
    ugcUnlocked: false,
    ugcMilestoneReached: 0,
    userGeneratedMonsters: [],
    milestonesClaimed: [],
  };
}

// Migration map: old monster names/imageKeys → replacement from current MONSTER_DATABASE
const MONSTER_MIGRATIONS: Record<string, string> = {
  "Rusty": "Titanox",
  "Mossy": "Mr. Green",
  "Crystal": "Crunchy",
  "Glitter": "Plastico",
};

function migrateCollection(player: PlayerProfile): PlayerProfile {
  let changed = false;
  const migratedCollection = player.collection.map((m) => {
    const replacement = MONSTER_MIGRATIONS[m.name];
    if (replacement) {
      const newTemplate = MONSTER_DATABASE.find((t) => t.name === replacement);
      if (newTemplate) {
        changed = true;
        return {
          ...m,
          name: newTemplate.name,
          type: newTemplate.type,
          rarity: newTemplate.rarity,
          description: newTemplate.description,
          imageKey: newTemplate.imageKey,
          xpValue: newTemplate.xpValue,
        };
      }
    }
    return m;
  });

  if (changed) {
    return { ...player, collection: migratedCollection };
  }
  return player;
}

export async function loadGameState(): Promise<PlayerProfile> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      const player = JSON.parse(data) as PlayerProfile;
      const migrated = migrateCollection(player);
      // Save migrated data back if changes were made
      if (migrated !== player) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      }
      return migrated;
    }
  } catch (e) {
    console.error("Failed to load game state:", e);
  }
  return getDefaultPlayer();
}

export async function saveGameState(player: PlayerProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(player));
  } catch (e) {
    console.error("Failed to save game state:", e);
  }
}

export function calculateLevel(xp: number): { level: number; xpInLevel: number; xpToNextLevel: number } {
  let level = 1;
  let xpNeeded = 100;
  let totalXpForLevel = 0;

  while (xp >= totalXpForLevel + xpNeeded) {
    totalXpForLevel += xpNeeded;
    level++;
    xpNeeded = Math.floor(100 * Math.pow(1.3, level - 1));
  }

  return {
    level,
    xpInLevel: xp - totalXpForLevel,
    xpToNextLevel: xpNeeded,
  };
}

export function rollRandomMonster(): Omit<TrashMon, "id" | "caughtAt"> {
  const roll = Math.random();
  let cumulative = 0;
  let targetRarity: Rarity = "common";

  for (const [rarity, config] of Object.entries(RARITY_CONFIG)) {
    cumulative += config.chance;
    if (roll <= cumulative) {
      targetRarity = rarity as Rarity;
      break;
    }
  }

  const candidates = MONSTER_DATABASE.filter((m) => m.rarity === targetRarity);
  if (candidates.length === 0) {
    return MONSTER_DATABASE[0];
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Get a specific monster based on trash type.
 * Maps trash types to their signature monsters.
 */
export function getMonsterByTrashType(trashType: TrashType): Omit<TrashMon, "id" | "caughtAt"> {
  const typeToMonster: Record<TrashType, string> = {
    metal: "Titanox",
    glass: "Crunchy",
    paper: "Shredder",
    plastic: "Plastico",
    electronic: "Sparky",
    organic: "Mr. Green",
    medical: "Medico",
    food: "Gobbler",
    toy: "Toyzilla",
    residual: "Kong Skrald",
    textile: "Fiber Friend",
    sharp: "Glitter",
  };

  const monsterName = typeToMonster[trashType];
  const monster = MONSTER_DATABASE.find((m) => m.name === monsterName);
  if (!monster) {
    // Fallback: try finding by type directly
    const byType = MONSTER_DATABASE.find((m) => m.type === trashType);
    return byType || MONSTER_DATABASE[0];
  }
  return monster;
}

export function checkBadges(player: PlayerProfile): string[] {
  const newBadges: string[] = [];

  if (player.totalTrashCollected >= 1 && !player.badges.includes("first_catch")) {
    newBadges.push("first_catch");
  }
  if (player.totalTrashCollected >= 5 && !player.badges.includes("trash_hunter")) {
    newBadges.push("trash_hunter");
  }
  if (player.totalTrashCollected >= 10 && !player.badges.includes("eco_warrior")) {
    newBadges.push("eco_warrior");
  }
  if (player.totalTrashCollected >= 25 && !player.badges.includes("planet_hero")) {
    newBadges.push("planet_hero");
  }
  if (player.collection.some((m) => m.rarity === "legendary") && !player.badges.includes("legendary_finder")) {
    newBadges.push("legendary_finder");
  }
  if (player.collection.some((m) => m.rarity === "rare") && !player.badges.includes("rare_collector")) {
    newBadges.push("rare_collector");
  }

  return newBadges;
}

export const BADGE_INFO: Record<string, { name: string; description: string; icon: string }> = {
  first_catch: { name: "Første Fangst", description: "Fangede dit første TrashMon!", icon: "🎉" },
  trash_hunter: { name: "Skraldejæger", description: "Samlede 5 stykker skrald", icon: "🔍" },
  eco_warrior: { name: "Øko-Kriger", description: "Samlede 10 stykker skrald", icon: "⚔️" },
  planet_hero: { name: "Planet-Helt", description: "Samlede 25 stykker skrald", icon: "🌍" },
  legendary_finder: { name: "Legendarisk Fund", description: "Fandt et legendarisk TrashMon!", icon: "👑" },
  rare_collector: { name: "Sjælden Samler", description: "Fandt et sjældent TrashMon!", icon: "💎" },
};

// ─── Trade-In System ────────────────────────────────────────────────────────

export interface TradeInReward {
  xpGain: number;
  coinsGain: number;
  description: string;
}

/**
 * Get duplicates of a specific monster in the collection.
 * Returns all copies after the first one.
 */
export function getDuplicates(collection: TrashMon[], monsterName: string): TrashMon[] {
  const allOfType = collection.filter((m) => m.name === monsterName);
  return allOfType.slice(1); // Return all except the first
}

/**
 * Calculate trade-in rewards based on monster rarity and type.
 * Rarer monsters give more rewards.
 */
export function calculateTradeInReward(monster: TrashMon): TradeInReward {
  const rarityMultiplier: Record<Rarity, number> = {
    common: 1,
    uncommon: 1.5,
    rare: 2.5,
    legendary: 5,
  };

  const baseXp = 25;
  const baseCoins = 10;
  const multiplier = rarityMultiplier[monster.rarity];

  return {
    xpGain: Math.floor(baseXp * multiplier),
    coinsGain: Math.floor(baseCoins * multiplier),
    description: `Byttet ${monster.name} til korrekt ${TYPE_CONFIG[monster.type].label}-sortering!`,
  };
}

/**
 * Get all monsters that have duplicates in the collection.
 */
export function getTradeableMonsters(collection: TrashMon[]): TrashMon[] {
  const seen = new Set<string>();
  const tradeable: TrashMon[] = [];

  for (const monster of collection) {
    if (seen.has(monster.name)) {
      tradeable.push(monster);
    } else {
      seen.add(monster.name);
    }
  }

  return tradeable;
}

// ─── Context ─────────────────────────────────────────────────────────────────

export interface GameContextType {
  player: PlayerProfile;
  isLoaded: boolean;
  catchMonster: (trashType?: TrashType) => Promise<TrashMon>;
  tradeInMonster: (monsterId: string) => Promise<TradeInReward>;
  refreshPlayer: () => Promise<void>;
  markWelcomeAsSeen: () => Promise<void>;
  uploadCustomMonster: (monster: Omit<TrashMon, "id" | "caughtAt">, imageUri?: string) => Promise<TrashMon>;
  checkUGCUnlock: () => Promise<boolean>;
}

export const GameContext = createContext<GameContextType | null>(null);

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return ctx;
}
