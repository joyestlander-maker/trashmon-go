import { createContext, useContext } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type TrashType = "metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual" | "organic" | "medical";
export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export interface TrashMon {
  id: string;
  name: string;
  type: TrashType;
  rarity: Rarity;
  description: string;
  imageKey: string;
  caughtAt: string;
  xpValue: number;
  imageData?: string;
}

export interface PlayerProfile {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalTrashCollected: number;
  collection: TrashMon[];
  badges: string[];
  coins: number;
  hasSeenWelcome?: boolean;
  ugcUnlocked: boolean;
  ugcMilestoneReached: number;
  userGeneratedMonsters: TrashMon[];
  milestonesClaimed: number[];
  collectedTypes: Set<TrashType>;
  rareMilestonesClaimed: string[];
  levelMilestonesClaimed: number[];
  badgeMilestonesClaimed: number[];
}

export interface GameState {
  player: PlayerProfile;
  isLoaded: boolean;
}

// ─── Monster Database ────────────────────────────────────────────────────────

export const MONSTER_DATABASE: Omit<TrashMon, "id" | "caughtAt">[] = [
  {
    name: "Titanox",
    type: "metal",
    rarity: "legendary",
    description: "Den legendariske metalkonge! Titanox er smedet af de sjældneste metaller og beskytter miljøet med sine kraftfulde genanvendelseskræfter!",
    imageKey: "titanox",
    xpValue: 100,
  },
  {
    name: "Glitter",
    type: "sharp",
    rarity: "rare",
    description: "Et glitrende monster lavet af skarpe genstande, nale, knive og andre farlige ting! Glitter handler med glans og pryd og omdanner det skarpe til smukt!",
    imageKey: "glitter",
    xpValue: 60,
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
    name: "Mr. Green",
    type: "food",
    rarity: "uncommon",
    description: "Et vildt madaffaldsmonster lavet af rådne bananer, æbler og gulerødder! Mr. Green elsker at kompostere og omdanne madrester til næring for jorden!",
    imageKey: "mrgreen",
    xpValue: 35,
  },
  {
    name: "Shredder",
    type: "paper",
    rarity: "common",
    description: "Et papirmonster der kan folde sig selv til enhver form. Hans yndlingstrick er at omdanne gamle aviser til origami fugle!",
    imageKey: "shredder",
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
    name: "Sparky",
    type: "electronic",
    rarity: "uncommon",
    description: "Et farligt monster bygget af gamle batterier, kabler og giftige komponenter! Sparky samler miljøgiftigt elektronisk affald og sørger for at det aldrig ender i naturen!",
    imageKey: "sparky",
    xpValue: 35,
  },
  {
    name: "KludeMon",
    type: "textile",
    rarity: "uncommon",
    description: "Et venligt monster lavet af gamle klaeder, toj og tekstiler! KludeMon elsker at genbruge stof og gore det til noget nyt og smukt!",
    imageKey: "kludemon",
    xpValue: 40,
  },
  {
    name: "RubberMon",
    type: "rubber",
    rarity: "uncommon",
    description: "Et elastisk monster lavet af gummi, dæk og gummiprodukter! RubberMon springer rundt og genanvender alt gummiaffald!",
    imageKey: "rubbermon",
    xpValue: 35,
  },
  {
    name: "Crunchy",
    type: "glass",
    rarity: "common",
    description: "Et knasende monster lavet af glasskår, porcelæn og potteskår! Crunchy elsker at samle alt det skarpe og knuste og omdanne det til noget smukt!",
    imageKey: "crunchy",
    xpValue: 20,
  },
  {
    name: "Kong Skrald",
    type: "residual",
    rarity: "legendary",
    description: "Kongen af alt skrald! Kong Skrald er bygget af alt det affald, der ikke passer andre steder. Han hersker over restaffaldet og sørger for at intet går til spilde!",
    imageKey: "kongskrald",
    xpValue: 100,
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
  metal: { label: "Metal", emoji: "🔩", color: "#78909C" },
  sharp: { label: "Skarpe Genstande", emoji: "⚠️", color: "#FF6F00" },
  toy: { label: "Legetøj", emoji: "🧸", color: "#E040FB" },
  food: { label: "Madaffald", emoji: "🍌", color: "#FF9800" },
  paper: { label: "Papir", emoji: "📄", color: "#A1887F" },
  plastic: { label: "Plastik", emoji: "♻️", color: "#42A5F5" },
  electronic: { label: "Elektronik", emoji: "⚡", color: "#FFEE58" },
  textile: { label: "Tekstil", emoji: "🧵", color: "#AB47BC" },
  rubber: { label: "Gummi", emoji: "🛞", color: "#424242" },
  glass: { label: "Glas", emoji: "💎", color: "#80DEEA" },
  residual: { label: "Restaffald", emoji: "🗑️", color: "#8D6E63" },
  organic: { label: "Organisk", emoji: "🍃", color: "#4CAF50" },
  medical: { label: "Medicinsk", emoji: "⚕️", color: "#F44336" },
};

// ─── Helper Functions ────────────────────────────────────────────────────────

const STORAGE_KEY = "trashmon_game_state";

export const MILESTONES = [
  { threshold: 1, reward: 50, label: "Første TrashMon" },
  { threshold: 10, reward: 150, label: "10 stk skrald" },
  { threshold: 25, reward: 300, label: "25 stk skrald" },
  { threshold: 50, reward: 400, label: "50 stk skrald" },
  { threshold: 100, reward: 500, label: "100 stk skrald" },
  { threshold: 250, reward: 1500, label: "250 stk skrald" },
  { threshold: 500, reward: 3000, label: "500 stk skrald" },
  { threshold: 1000, reward: 6000, label: "1000 stk skrald" },
];

export const RARITY_MILESTONES = [
  { threshold: 1, reward: 100, label: "Første sjælden", rarity: "rare" as Rarity },
  { threshold: 5, reward: 300, label: "5 sjældne monstre", rarity: "rare" as Rarity },
  { threshold: 10, reward: 500, label: "10 sjældne monstre", rarity: "rare" as Rarity },
  { threshold: 1, reward: 200, label: "Første legendarisk", rarity: "legendary" as Rarity },
  { threshold: 3, reward: 800, label: "3 legendariske monstre", rarity: "legendary" as Rarity },
];

export const LEVEL_MILESTONES = [
  { threshold: 5, reward: 250, label: "Level 5 Øko-Kriger" },
  { threshold: 10, reward: 500, label: "Level 10 Øko-Kriger" },
  { threshold: 15, reward: 1000, label: "Level 15 Øko-Kriger" },
  { threshold: 20, reward: 2000, label: "Level 20 Øko-Kriger" },
];

export const BADGE_MILESTONES = [
  { threshold: 1, reward: 200, label: "Første badge" },
  { threshold: 3, reward: 500, label: "3 badges" },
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
    collectedTypes: new Set(),
    rareMilestonesClaimed: [],
    levelMilestonesClaimed: [],
    badgeMilestonesClaimed: [],
  };
}

// Migration map: old monster names → replacement from current MONSTER_DATABASE
const MONSTER_MIGRATIONS: Record<string, string> = {
  Rusty: "Titanox",
  Mossy: "Mr. Green",
  Crystal: "Crunchy",
  Medico: "Sparky",
  Gobbler: "Mr. Green",
  "Fiber Friend": "KludeMon",
  Glitter: "Glitter",
};

export function loadGameState(): PlayerProfile {
  // Support both browser (window) and Node.js (global) environments
  const storage = typeof window !== "undefined" ? window.localStorage : (global as any).localStorage;
  if (!storage) return getDefaultPlayer();

  try {
    const stored = storage.getItem(STORAGE_KEY);
    if (!stored) return getDefaultPlayer();

    const parsed = JSON.parse(stored);
    const player = parsed.player || getDefaultPlayer();

    // Migrate old monsters
    if (player.collection && Array.isArray(player.collection)) {
      player.collection = player.collection.map((m: TrashMon) => {
        if (MONSTER_MIGRATIONS[m.name]) {
          const newName = MONSTER_MIGRATIONS[m.name];
          const newMonster = MONSTER_DATABASE.find((mon) => mon.name === newName);
          if (newMonster) {
            return {
              ...m,
              name: newMonster.name,
              type: newMonster.type,
              imageKey: newMonster.imageKey,
              description: newMonster.description,
            };
          }
        }
        return m;
      });
    }

    // Rebuild collectedTypes from collection
    player.collectedTypes = new Set(
      player.collection?.map((m: TrashMon) => m.type) || []
    );

    return player;
  } catch (error) {
    console.error("Failed to load game state", error);
    return getDefaultPlayer();
  }
}

export function saveGameState(player: PlayerProfile): void {
  // Support both browser (window) and Node.js (global) environments
  const storage = typeof window !== "undefined" ? window.localStorage : (global as any).localStorage;
  if (!storage) return;

  try {
    const toSave = {
      ...player,
      collectedTypes: Array.from(player.collectedTypes || []),
    };
    storage.setItem(STORAGE_KEY, JSON.stringify({ player: toSave }));
  } catch (error) {
    console.error("Failed to save game state", error);
  }
}

export function getMonsterByTrashType(trashType: TrashType): Omit<TrashMon, "id" | "caughtAt"> {
  const typeToMonster: Record<TrashType, string> = {
    metal: "Titanox",
    sharp: "Glitter",
    toy: "Toyzilla",
    food: "Mr. Green",
    paper: "Shredder",
    plastic: "Plastico",
    electronic: "Sparky",
    textile: "KludeMon",
    rubber: "RubberMon",
    glass: "Crunchy",
    residual: "Kong Skrald",
    organic: "Mr. Green",
    medical: "Sparky",
  };

  const monsterName = typeToMonster[trashType];
  const monster = MONSTER_DATABASE.find((m) => m.name === monsterName);
  return monster || MONSTER_DATABASE[0];
}

export function rollRandomMonster(): Omit<TrashMon, "id" | "caughtAt"> {
  const rarities = Object.entries(RARITY_CONFIG);
  const roll = Math.random();
  let cumulative = 0;

  for (const [rarity, config] of rarities) {
    cumulative += config.chance;
    if (roll <= cumulative) {
      const monstersOfRarity = MONSTER_DATABASE.filter((m) => m.rarity === rarity);
      return monstersOfRarity[Math.floor(Math.random() * monstersOfRarity.length)];
    }
  }

  return MONSTER_DATABASE[0];
}

export function calculateLevel(xp: number): { level: number; xpToNextLevel: number } {
  const baseXp = 100;
  const multiplier = 1.5;
  let level = 1;
  let totalXp = 0;

  while (true) {
    const xpForNextLevel = Math.floor(baseXp * Math.pow(multiplier, level - 1));
    if (totalXp + xpForNextLevel > xp) {
      return {
        level,
        xpToNextLevel: totalXp + xpForNextLevel - xp,
      };
    }
    totalXp += xpForNextLevel;
    level++;
  }
}

export function checkBadges(player: PlayerProfile): string[] {
  const newBadges: string[] = [];

  // Badge for collecting from all 11 types
  if (player.collectedTypes.size === 11 && !player.badges.includes("master-collector")) {
    newBadges.push("master-collector");
  }

  // Badge for reaching level 10
  if (player.level >= 10 && !player.badges.includes("level-10")) {
    newBadges.push("level-10");
  }

  // Badge for collecting 50 monsters
  if (player.collection.length >= 50 && !player.badges.includes("fifty-collector")) {
    newBadges.push("fifty-collector");
  }

  return newBadges;
}

export function getTradeableMonsters(collection: TrashMon[]): TrashMon[] {
  const typeCount: Record<string, number> = {};
  collection.forEach((m) => {
    typeCount[m.type] = (typeCount[m.type] || 0) + 1;
  });
  return collection.filter((m) => typeCount[m.type] > 1);
}

export function calculateTradeInReward(monsters: TrashMon[]): TradeInReward {
  let xpGain = 0;
  let coinsGain = 0;
  
  monsters.forEach((monster) => {
    xpGain += monster.xpValue * 2;
    coinsGain += 10 + (monster.rarity === "legendary" ? 50 : monster.rarity === "rare" ? 25 : monster.rarity === "uncommon" ? 15 : 5);
  });
  
  return { xpGain, coinsGain };
}

// ─── Game Context ────────────────────────────────────────────────────────────

export interface TradeInReward {
  xpGain: number;
  coinsGain: number;
}

export interface GameContextType {
  player: PlayerProfile;
  catchMonster: (trashType?: TrashType) => Promise<TrashMon>;
  uploadCustomMonster: (
    monsterData: Omit<TrashMon, "id" | "caughtAt">,
    imageUri?: string
  ) => Promise<TrashMon>;
  tradeInMonsters: (monsterIds: string[]) => Promise<TradeInReward>;
}

export const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGame(): GameContextType {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within GameProvider");
  }
  return context;
}
