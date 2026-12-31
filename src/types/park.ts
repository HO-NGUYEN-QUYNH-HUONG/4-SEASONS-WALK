export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type PlayerAction =
  | 'idle'
  | 'walking'
  | 'sitting_bench'
  | 'picnic'
  | 'petting_cat'
  | 'sheltering'
  | 'fishing'
  | 'flying_kite'
  | 'phone_booth'
  | 'painting'
  | 'bonfire';

export type SpotType = 'bench' | 'picnic' | 'activity';

export type ActivityKind =
  | 'cat'
  | 'flower_cart'
  | 'easel'
  | 'ice_cream'
  | 'shelter'
  | 'fishing'
  | 'kite'
  | 'bakery'
  | 'phone_booth'
  | 'cocoa_cart'
  | 'bonfire'
  | 'snowman';

export type CocoaFlavor = 'marshmallow' | 'cinnamon' | 'dark_choco';

export interface HeldCocoa {
  flavor: CocoaFlavor;
  withWaffle: boolean;
}

export type CatchId = 'carp' | 'minnow' | 'turtle' | 'starfish' | 'boot';

export type KiteStyle = 'butterfly' | 'koi' | 'diamond' | 'swallow';

export type MemoryId =
  | 'spring-cat'
  | 'spring-flower'
  | 'spring-painting'
  | 'summer-ice_cream'
  | 'summer-fishing'
  | 'summer-gazebo'
  | 'autumn-bakery'
  | 'autumn-kite'
  | 'autumn-phone'
  | 'winter-snowman'
  | 'winter-cocoa'
  | 'winter-bonfire';

export interface MemoryRecord {
  id: MemoryId;
  timeOfDay: TimeOfDay;
}

export type FacingDirection = 'right' | 'left';

export type FlowerKind = 'sakura' | 'tulip' | 'daisy' | 'lavender';

export interface HeldFlower {
  kind: FlowerKind;
  message: string;
}

export type IceCreamFlavor = 'vanilla' | 'strawberry' | 'matcha';
export type IceCreamTopping = 'sprinkles' | 'chocolate' | 'wafer';
export type AutumnPastry = 'croissant' | 'apple_tart' | 'pumpkin_pie';

export interface HeldIceCream {
  flavor: IceCreamFlavor;
  topping: IceCreamTopping;
}

export interface SpotDefinition {
  id: string;
  type: SpotType;
  /** Offset within a single season segment (0 .. SEASON_LENGTH) */
  localX: number;
  label: string;
  actionHint: Record<SeasonId, string>;
}

export interface SeasonPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  sunGlow: string;
  sunY: number; // % from top
  cloudColor: string;
  cloudOpacity: number;
  farHill: string;
  midHill: string;
  bridgeColor: string;
  bridgeHighlight: string;
  farTreePrimary: string;
  farTreeSecondary: string;
  farBank: string;
  riverTop: string;
  riverBottom: string;
  riverShimmer: string;
  riverReflection: string;
  lawnTop: string;
  lawnBottom: string;
  wallColor: string;
  wallTop: string;
  pathBase: string;
  pathBrickA: string;
  pathBrickB: string;
  pathCurb: string;
  pathShadow: string;
  treeTrunk: string;
  treeCanopyA: string;
  treeCanopyB: string;
  treeCanopyC: string;
  lampGlow: string;
  lampGlowOpacity: number;
  ambientTint: string;
  accentColor: string;
  uiSurface: string;
  uiText: string;
  uiMuted: string;
  uiBorder: string;
  groundScatterColor: string;
  groundScatterSecondary: string;
  picnicClothA: string;
  picnicClothB: string;
}

export interface SeasonConfig {
  id: SeasonId;
  name: string;
  shortName: string;
  englishName: string;
  moodLine: string;
  outfitSummary: string;
  benchActivity: string;
  picnicActivity: string;
  palette: SeasonPalette;
  weatherCount: number;
  windBase: number;
  breezeAudioFreq: number;
  breezeAudioGain: number;
  birdChance: number;
  hasLampGlow: boolean;
  hasBreathSteam: boolean;
  hasDog: boolean;
}

export interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  swayPhase: number;
  swayAmp: number;
  alpha: number;
  color: string;
  secondaryColor: string;
  depth: number; // 0.35 .. 1.0
  kind: 'petal' | 'mote' | 'butterfly' | 'leaf' | 'snow' | 'firefly' | 'rain';
}

export interface NearbySpot {
  id: string;
  type: SpotType;
  activityKind?: ActivityKind;
  worldX: number;
  label: string;
  hint: string;
  distance: number;
}

export interface LoopSnapshot {
  worldX: number;
  season: SeasonId;
  seasonIndex: number;
  seasonProgress: number; // 0 .. 1
  journeyProgress: number; // 0 .. 1 across all 4 seasons
  timeOfDay: TimeOfDay;
  dayCycleProgress: number; // 0 .. 1 within current time phase
  isRaining: boolean;
  facing: FacingDirection;
  velocity: number;
  walkPhase: number;
  playerAction: PlayerAction;
  activeSpotId: string | null;
  activeSpotType: SpotType | null;
  nearbySpot: NearbySpot | null;
  visitedSpots: string[];
  snowmanStage: number; // 0: mound, 1: body, 2: head, 3: complete
  heldFlower: HeldFlower | null;
  pendingFlower: HeldFlower | null;
  heldIceCream: HeldIceCream | null;
  heldPastry: AutumnPastry | null;
  heldCocoa: HeldCocoa | null;
  activeModal: 'ice_cream' | 'bakery' | 'flower_card' | 'cocoa' | 'fish_log' | 'scrapbook' | null;
  fishingBite: boolean;
  fishingResult: CatchId | 'missed' | null;
  caughtTypes: CatchId[];
  unlockedMemories: MemoryRecord[];
  teaSipActive: boolean;
  teaSipCount: number;
  gazeboViewMode: 'bench' | 'cinematic';
  kiteOffsetX: number; // -280 .. 280
  kiteStyle: KiteStyle;
  paintingStage: number; // 0: blank sketch, 1: sky & lake, 2: sakura grove, 3: drifting petals
  paintingTint: 'sakura' | 'peach' | 'lavender';
  marshmallowStage: number; // 0: warming hands, 1: soft white, 2: golden toast, 3: caramelized cozy!
  autoWalk: boolean;
  lapCount: number;
  time: number;
}
