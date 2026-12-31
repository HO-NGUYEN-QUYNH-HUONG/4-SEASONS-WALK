import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AUTO_WALK_SPEED,
  FLOWER_OPTIONS,
  getDayCycleProgress,
  getSeasonInfoFromWorldX,
  getTimeOfDayFromProgress,
  HEALING_MESSAGES,
  INTERACT_RADIUS,
  KITE_STYLE_ORDER,
  normalizeWorldX,
  SEASON_ACTIVITIES,
  SEASON_LENGTH,
  SEASON_ORDER,
  SEASONS,
  SPOT_DEFINITIONS,
  TIME_OF_DAY_ORDER,
  TOTAL_WORLD_LENGTH,
  WALK_SPEED,
} from '../constants/seasons';
import type {
  ActivityKind,
  AutumnPastry,
  CatchId,
  FacingDirection,
  HeldCocoa,
  HeldFlower,
  HeldIceCream,
  KiteStyle,
  LoopSnapshot,
  MemoryId,
  MemoryRecord,
  NearbySpot,
  PlayerAction,
  SeasonId,
  SpotType,
  TimeOfDay,
} from '../types/park';

const CATCH_POOL: CatchId[] = ['carp', 'minnow', 'turtle', 'starfish', 'boot'];

interface UseParkLoopOptions {
  onFootstep?: (season: SeasonId) => void;
  onSeasonChange?: (season: SeasonId) => void;
  onInteract?: (action: PlayerAction) => void;
  onLapComplete?: (lap: number) => void;
  onWindChime?: () => void;
  onBrushStroke?: () => void;
  onFireCrackle?: () => void;
}

function getSignedWrappedDelta(a: number, b: number): number {
  let diff = (a - b) % TOTAL_WORLD_LENGTH;
  if (diff > TOTAL_WORLD_LENGTH / 2) diff -= TOTAL_WORLD_LENGTH;
  if (diff < -TOTAL_WORLD_LENGTH / 2) diff += TOTAL_WORLD_LENGTH;
  return diff;
}

function findNearbySpot(
  worldX: number,
  seasonIndex: number,
  time: number,
  snowmanStage: number,
  isRaining: boolean,
): NearbySpot | null {
  const { season } = getSeasonInfoFromWorldX(worldX);
  let closest: NearbySpot | null = null;

  for (const spot of SPOT_DEFINITIONS) {
    const spotWorldX = seasonIndex * SEASON_LENGTH + spot.localX;
    const distance = Math.abs(getSignedWrappedDelta(spotWorldX, worldX));
    if (distance <= INTERACT_RADIUS && (!closest || distance < closest.distance)) {
      closest = {
        id: `${season}-${spot.id}`,
        type: spot.type,
        worldX: spotWorldX,
        label: spot.label,
        hint: spot.actionHint[season],
        distance,
      };
    }
  }

  // Seasonal activities (supports multiple spots per season)
  const acts = SEASON_ACTIVITIES[season];
  for (const act of acts) {
    const actLocalX =
      act.kind === 'cat' ? act.localX + Math.sin(time * 0.45) * 68 : act.localX;
    const actWorldX = seasonIndex * SEASON_LENGTH + actLocalX;
    const actDist = Math.abs(getSignedWrappedDelta(actWorldX, worldX));
    const actRadius = act.kind === 'cat' ? 120 : act.kind === 'shelter' ? 128 : 112;

    if (actDist <= actRadius && (!closest || actDist < closest.distance)) {
      let label = act.label;
      let hint = act.hint;
      if (act.kind === 'snowman') {
        if (snowmanStage === 0) {
          label = 'Lăn thân tuyết (1/3)';
          hint = 'Bắt đầu đắp người tuyết';
        } else if (snowmanStage === 1) {
          label = 'Đặt đầu tuyết (2/3)';
          hint = 'Thêm phần đầu tròn xoe';
        } else if (snowmanStage === 2) {
          label = 'Trang trí (3/3)';
          hint = 'Gắn mắt, mũi cà rốt & quàng khăn';
        } else {
          label = 'Ngắm người tuyết';
          hint = 'Người tuyết đã hoàn chỉnh!';
        }
      } else if (act.kind === 'shelter') {
        label = isRaining ? 'Trú mưa' : 'Vào chòi nghỉ';
        hint = isRaining
          ? 'Vào dưới mái hiên gỗ trú mưa'
          : 'Ngồi trong chòi gỗ hóng gió ngắm sông';
      }

      closest = {
        id: `${season}-${act.id}`,
        type: 'activity',
        activityKind: act.kind,
        worldX: actWorldX,
        label,
        hint,
        distance: actDist,
      };
    }
  }

  return closest;
}

function isRestingAction(action: PlayerAction): boolean {
  return (
    action === 'sitting_bench' ||
    action === 'picnic' ||
    action === 'sheltering' ||
    action === 'fishing' ||
    action === 'flying_kite' ||
    action === 'phone_booth' ||
    action === 'painting' ||
    action === 'bonfire'
  );
}

const INITIAL_WORLD_X = 220;

export function useParkLoop(options: UseParkLoopOptions = {}) {
  const callbacksRef = useRef(options);
  useEffect(() => {
    callbacksRef.current = options;
  });

  const stateRef = useRef({
    worldX: INITIAL_WORLD_X,
    velocity: 0,
    facing: 'right' as FacingDirection,
    walkPhase: 0,
    lastStepIndex: 0,
    playerAction: 'idle' as PlayerAction,
    activeSpotId: null as string | null,
    activeSpotType: null as SpotType | null,
    autoWalk: false,
    moveLeftKey: false,
    moveRightKey: false,
    touchDir: 0 as -1 | 0 | 1,
    lastSeason: 'spring' as SeasonId,
    lastSeasonIndex: 0,
    timeOfDayOverride: null as TimeOfDay | null,
    lastAutoBucket: 'day' as TimeOfDay,
    visitedSet: new Set<string>(),
    visitedList: [] as string[],
    snowmanStage: 0,
    petTimer: 0,
    heldFlower: null as HeldFlower | null,
    pendingFlower: null as HeldFlower | null,
    flowerDrawIndex: 0,
    heldIceCream: null as HeldIceCream | null,
    heldPastry: null as AutumnPastry | null,
    heldCocoa: null as HeldCocoa | null,
    activeModal: null as 'ice_cream' | 'bakery' | 'flower_card' | 'cocoa' | 'fish_log' | 'scrapbook' | null,
    isRaining: false,
    rainTimer: 32, // 25-40s interval (randomized on subsequent cycles)
    fishingBite: false,
    fishingBiteTimer: 9,
    fishingResult: null as CatchId | 'missed' | null,
    fishingResultTimer: 0,
    caughtSet: new Set<CatchId>(),
    caughtList: [] as CatchId[],
    memorySet: new Set<MemoryId>(),
    memoryList: [] as MemoryRecord[],
    teaSipActive: false,
    teaSipTimer: 0,
    teaSipCount: 0,
    gazeboViewMode: 'bench' as 'bench' | 'cinematic',
    chimeTimer: 4.5,
    kiteOffsetX: 0,
    kiteStyle: 'butterfly' as KiteStyle,
    paintingStage: 0,
    paintingTint: 'sakura' as 'sakura' | 'peach' | 'lavender',
    marshmallowStage: 0,
    crackleTimer: 0.7,
    lapCount: 0,
    time: 0,
  });

  const unlockMemory = useCallback((id: MemoryId) => {
    const s = stateRef.current;
    if (!s.memorySet.has(id)) {
      const info = getSeasonInfoFromWorldX(s.worldX);
      const tod = s.timeOfDayOverride ?? getTimeOfDayFromProgress(info.seasonProgress);
      s.memorySet.add(id);
      s.memoryList = [...s.memoryList, { id, timeOfDay: tod }];
    }
  }, []);

  const markVisited = useCallback((spotId: string) => {
    const s = stateRef.current;
    if (!s.visitedSet.has(spotId)) {
      s.visitedSet.add(spotId);
      s.visitedList = Array.from(s.visitedSet);
    }
  }, []);

  const [snapshot, setSnapshot] = useState<LoopSnapshot>(() => {
    const info = getSeasonInfoFromWorldX(INITIAL_WORLD_X);
    const tod = getTimeOfDayFromProgress(info.seasonProgress);
    return {
      worldX: INITIAL_WORLD_X,
      season: info.season,
      seasonIndex: info.seasonIndex,
      seasonProgress: info.seasonProgress,
      journeyProgress: INITIAL_WORLD_X / TOTAL_WORLD_LENGTH,
      timeOfDay: tod,
      dayCycleProgress: getDayCycleProgress(info.seasonProgress, tod),
      isRaining: false,
      facing: 'right',
      velocity: 0,
      walkPhase: 0,
      playerAction: 'idle',
      activeSpotId: null,
      activeSpotType: null,
      nearbySpot: findNearbySpot(INITIAL_WORLD_X, info.seasonIndex, 0, 0, false),
      visitedSpots: [],
      snowmanStage: 0,
      heldFlower: null,
      pendingFlower: null,
      heldIceCream: null,
      heldPastry: null,
      heldCocoa: null,
      activeModal: null,
      fishingBite: false,
      fishingResult: null,
      caughtTypes: [],
      unlockedMemories: [],
      teaSipActive: false,
      teaSipCount: 0,
      gazeboViewMode: 'bench',
      kiteOffsetX: 0,
      kiteStyle: 'butterfly',
      paintingStage: 0,
      paintingTint: 'sakura',
      marshmallowStage: 0,
      autoWalk: false,
      lapCount: 0,
      time: 0,
    };
  });

  const standUp = useCallback(() => {
    const s = stateRef.current;
    if (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat') {
      s.playerAction = 'idle';
      s.activeSpotId = null;
      s.activeSpotType = null;
      s.petTimer = 0;
      s.fishingBite = false;
      s.fishingResult = null;
      s.fishingResultTimer = 0;
      callbacksRef.current.onInteract?.('idle');
    }
  }, []);

  const closeModal = useCallback(() => {
    const s = stateRef.current;
    s.activeModal = null;
    s.pendingFlower = null; // Esc / close discards preview — NEVER equips flower!
  }, []);

  const openFishLog = useCallback(() => {
    const s = stateRef.current;
    s.activeModal = s.activeModal === 'fish_log' ? null : 'fish_log';
  }, []);

  const toggleScrapbook = useCallback(() => {
    const s = stateRef.current;
    s.activeModal = s.activeModal === 'scrapbook' ? null : 'scrapbook';
  }, []);

  const toggleGazeboView = useCallback(() => {
    const s = stateRef.current;
    if (s.playerAction !== 'sheltering') return;
    s.gazeboViewMode = s.gazeboViewMode === 'bench' ? 'cinematic' : 'bench';
    callbacksRef.current.onInteract?.('sheltering');
  }, []);

  const cycleKiteStyle = useCallback(() => {
    const s = stateRef.current;
    if (s.playerAction !== 'flying_kite') return;
    const idx = KITE_STYLE_ORDER.indexOf(s.kiteStyle);
    s.kiteStyle = KITE_STYLE_ORDER[(idx + 1) % KITE_STYLE_ORDER.length];
    callbacksRef.current.onInteract?.('flying_kite');
  }, []);

  const sipTea = useCallback(() => {
    const s = stateRef.current;
    if (s.playerAction !== 'sheltering') return;
    s.teaSipActive = true;
    s.teaSipTimer = 3.6;
    s.teaSipCount += 1;
    callbacksRef.current.onInteract?.('sheltering');
  }, []);

  const paintNextStroke = useCallback(
    (tint?: 'sakura' | 'peach' | 'lavender') => {
      const s = stateRef.current;
      if (s.playerAction !== 'painting') return;
      if (tint) {
        s.paintingTint = tint;
      }
      if (s.paintingStage < 3) {
        s.paintingStage += 1;
        callbacksRef.current.onBrushStroke?.();
        if (s.paintingStage >= 3) {
          unlockMemory('spring-painting');
          callbacksRef.current.onInteract?.('painting');
        }
      } else if (tint) {
        callbacksRef.current.onBrushStroke?.();
      }
    },
    [unlockMemory],
  );

  const resetPainting = useCallback(() => {
    const s = stateRef.current;
    if (s.playerAction !== 'painting') return;
    s.paintingStage = 0;
    callbacksRef.current.onBrushStroke?.();
  }, []);

  const roastMarshmallow = useCallback(() => {
    const s = stateRef.current;
    if (s.playerAction !== 'bonfire') return;
    s.marshmallowStage = s.marshmallowStage >= 3 ? 1 : s.marshmallowStage + 1;
    unlockMemory('winter-bonfire');
    callbacksRef.current.onFireCrackle?.();
    callbacksRef.current.onInteract?.('bonfire');
  }, [unlockMemory]);

  const toggleRain = useCallback(() => {
    const s = stateRef.current;
    if (getSeasonInfoFromWorldX(s.worldX).season !== 'summer') return;
    s.isRaining = !s.isRaining;
    s.rainTimer = s.isRaining ? 15 : 25 + Math.random() * 15;
    callbacksRef.current.onInteract?.(s.playerAction);
  }, []);

  const confirmIceCream = useCallback(
    (choice: HeldIceCream) => {
      const s = stateRef.current;
      s.heldIceCream = choice;
      s.activeModal = null;
      markVisited('summer-cart');
      unlockMemory('summer-ice_cream');
      callbacksRef.current.onInteract?.('idle');
    },
    [markVisited, unlockMemory],
  );

  const confirmPastry = useCallback(
    (pastry: AutumnPastry) => {
      const s = stateRef.current;
      s.heldPastry = pastry;
      s.activeModal = null;
      markVisited('autumn-bakery');
      unlockMemory('autumn-bakery');
      callbacksRef.current.onInteract?.('idle');
    },
    [markVisited, unlockMemory],
  );

  const confirmCocoa = useCallback(
    (cocoa: HeldCocoa) => {
      const s = stateRef.current;
      s.heldCocoa = cocoa;
      s.activeModal = null;
      markVisited('winter-cocoa_cart');
      unlockMemory('winter-cocoa');
      callbacksRef.current.onInteract?.('idle');
    },
    [markVisited, unlockMemory],
  );

  const drawAnotherFlower = useCallback(() => {
    const s = stateRef.current;
    const f = FLOWER_OPTIONS[s.flowerDrawIndex % FLOWER_OPTIONS.length];
    const msg = HEALING_MESSAGES[(s.flowerDrawIndex + Math.floor(Math.random() * 2)) % HEALING_MESSAGES.length];
    s.flowerDrawIndex += 1;
    // Preview only! Never mutate heldFlower until user confirms with Enter / E / button!
    s.pendingFlower = { kind: f.kind, message: msg };
  }, []);

  const confirmFlower = useCallback(() => {
    const s = stateRef.current;
    if (s.pendingFlower) {
      s.heldFlower = s.pendingFlower;
      s.pendingFlower = null;
      markVisited('spring-flower_cart');
      unlockMemory('spring-flower');
      callbacksRef.current.onInteract?.('idle');
    }
    s.activeModal = null;
  }, [markVisited, unlockMemory]);

  const interactWithSpot = useCallback(
    (explicitSpot?: { id: string; type: SpotType; worldX: number; activityKind?: ActivityKind }) => {
      const s = stateRef.current;
      if (s.activeModal !== null) return;

      // During fishing, if a fish is biting, pressing E reels it in!
      if (s.playerAction === 'fishing' && s.fishingBite) {
        s.fishingBite = false;
        const roll = Math.random();
        const picked: CatchId =
          roll < 0.28
            ? 'carp'
            : roll < 0.52
              ? 'minnow'
              : roll < 0.72
                ? 'turtle'
                : roll < 0.87
                  ? 'starfish'
                  : 'boot';
        void CATCH_POOL;
        s.fishingResult = picked;
        if (!s.caughtSet.has(picked)) {
          s.caughtSet.add(picked);
          s.caughtList = Array.from(s.caughtSet);
        }
        s.fishingResultTimer = 3.4;
        s.fishingBiteTimer = 7.5 + Math.random() * 4;
        callbacksRef.current.onInteract?.('fishing');
        return;
      }

      if (isRestingAction(s.playerAction)) {
        standUp();
        return;
      }

      const info = getSeasonInfoFromWorldX(s.worldX);
      const target =
        explicitSpot ??
        findNearbySpot(s.worldX, info.seasonIndex, s.time, s.snowmanStage, s.isRaining);
      if (!target) return;

      if (target.type === 'activity' && target.activityKind) {
        s.velocity = 0;
        s.autoWalk = false;

        if (target.activityKind === 'cat') {
          const delta = getSignedWrappedDelta(target.worldX, s.worldX);
          s.facing = delta >= 0 ? 'right' : 'left';
          s.playerAction = 'petting_cat';
          s.petTimer = 2.6;
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          markVisited(target.id);
          unlockMemory('spring-cat');
          callbacksRef.current.onInteract?.('petting_cat');
          return;
        }

        if (target.activityKind === 'flower_cart') {
          drawAnotherFlower();
          s.activeModal = 'flower_card';
          return;
        }

        if (target.activityKind === 'ice_cream') {
          s.activeModal = 'ice_cream';
          markVisited(target.id);
          callbacksRef.current.onInteract?.('idle');
          return;
        }

        if (target.activityKind === 'shelter') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'sheltering';
          s.gazeboViewMode = 'bench';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          markVisited(target.id);
          unlockMemory('summer-gazebo');
          callbacksRef.current.onInteract?.('sheltering');
          return;
        }

        if (target.activityKind === 'fishing') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'fishing';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          s.fishingBite = false;
          s.fishingBiteTimer = 5.5 + Math.random() * 3.5;
          s.fishingResult = null;
          s.fishingResultTimer = 0;
          markVisited(target.id);
          unlockMemory('summer-fishing');
          callbacksRef.current.onInteract?.('fishing');
          return;
        }

        if (target.activityKind === 'kite') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'flying_kite';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          s.kiteOffsetX = 0;
          markVisited(target.id);
          unlockMemory('autumn-kite');
          callbacksRef.current.onInteract?.('flying_kite');
          return;
        }

        if (target.activityKind === 'bakery') {
          s.activeModal = 'bakery';
          markVisited(target.id);
          callbacksRef.current.onInteract?.('idle');
          return;
        }

        if (target.activityKind === 'phone_booth') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'phone_booth';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          markVisited(target.id);
          unlockMemory('autumn-phone');
          callbacksRef.current.onInteract?.('phone_booth');
          return;
        }

        if (target.activityKind === 'cocoa_cart') {
          s.activeModal = 'cocoa';
          markVisited(target.id);
          callbacksRef.current.onInteract?.('idle');
          return;
        }

        if (target.activityKind === 'easel') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'painting';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          markVisited(target.id);
          callbacksRef.current.onInteract?.('painting');
          return;
        }

        if (target.activityKind === 'bonfire') {
          s.worldX = normalizeWorldX(target.worldX);
          s.facing = 'right';
          s.playerAction = 'bonfire';
          s.activeSpotId = target.id;
          s.activeSpotType = 'activity';
          s.crackleTimer = 0.4;
          markVisited(target.id);
          unlockMemory('winter-bonfire');
          callbacksRef.current.onInteract?.('bonfire');
          return;
        }

        if (target.activityKind === 'snowman') {
          if (s.snowmanStage < 3) {
            s.snowmanStage += 1;
          }
          if (s.snowmanStage >= 3) {
            unlockMemory('winter-snowman');
          }
          markVisited(target.id);
          callbacksRef.current.onInteract?.('idle');
          return;
        }
      }

      // Bench or Picnic lawn interaction
      s.worldX = normalizeWorldX(target.worldX);
      s.velocity = 0;
      s.autoWalk = false;
      s.facing = 'right';
      s.activeSpotId = target.id;
      s.activeSpotType = target.type;
      s.playerAction = target.type === 'bench' ? 'sitting_bench' : 'picnic';
      markVisited(target.id);
      callbacksRef.current.onInteract?.(s.playerAction);
    },
    [drawAnotherFlower, markVisited, standUp, unlockMemory],
  );

  const toggleAutoWalk = useCallback(() => {
    const s = stateRef.current;
    if (s.activeModal !== null) return;
    const next = !s.autoWalk;
    if (next && (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat')) {
      s.playerAction = 'walking';
      s.activeSpotId = null;
      s.activeSpotType = null;
      s.petTimer = 0;
    }
    s.autoWalk = next;
    if (next) {
      s.facing = 'right';
    }
  }, []);

  const cycleTimeOfDay = useCallback(() => {
    const s = stateRef.current;
    const info = getSeasonInfoFromWorldX(s.worldX);
    const current = s.timeOfDayOverride ?? getTimeOfDayFromProgress(info.seasonProgress);
    const nextIdx = (TIME_OF_DAY_ORDER.indexOf(current) + 1) % TIME_OF_DAY_ORDER.length;
    s.timeOfDayOverride = TIME_OF_DAY_ORDER[nextIdx];
    s.lastAutoBucket = getTimeOfDayFromProgress(info.seasonProgress);
    callbacksRef.current.onInteract?.(s.playerAction);
  }, []);

  const jumpToSeason = useCallback((seasonId: SeasonId) => {
    const s = stateRef.current;
    const index = SEASON_ORDER.indexOf(seasonId);
    if (index === -1) return;
    s.worldX = index * SEASON_LENGTH + 220;
    s.velocity = 0;
    s.playerAction = s.autoWalk ? 'walking' : 'idle';
    s.activeSpotId = null;
    s.activeSpotType = null;
    s.petTimer = 0;
    s.activeModal = null;
    s.facing = 'right';
    s.timeOfDayOverride = null;
    s.lastAutoBucket = getTimeOfDayFromProgress(220 / SEASON_LENGTH);
    s.lastSeasonIndex = index;
    if (seasonId !== 'summer') {
      s.isRaining = false;
    } else {
      s.rainTimer = 25 + Math.random() * 15;
    }
    if (s.lastSeason !== seasonId) {
      s.lastSeason = seasonId;
      callbacksRef.current.onSeasonChange?.(seasonId);
    }
  }, []);

  const setTouchDirection = useCallback((dir: -1 | 0 | 1) => {
    const s = stateRef.current;
    if (s.activeModal !== null) return;
    s.touchDir = dir;
    if (dir !== 0) {
      if (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat') {
        s.playerAction = 'walking';
        s.activeSpotId = null;
        s.activeSpotType = null;
        s.petTimer = 0;
      }
      if (s.autoWalk) {
        s.autoWalk = false;
      }
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const s = stateRef.current;
      if (event.code === 'Escape') {
        if (s.activeModal !== null) {
          event.preventDefault();
          s.activeModal = null;
          s.pendingFlower = null;
          return;
        }
        if (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat') {
          event.preventDefault();
          standUp();
          return;
        }
      }
      // Global independent log/scrapbook toggles (B: Fish Log, J: Memory Scrapbook)
      if (!event.repeat && event.code === 'KeyB') {
        if (s.activeModal === null || s.activeModal === 'fish_log') {
          event.preventDefault();
          openFishLog();
          return;
        }
      }
      if (!event.repeat && event.code === 'KeyJ') {
        if (s.activeModal === null || s.activeModal === 'scrapbook') {
          event.preventDefault();
          toggleScrapbook();
          return;
        }
      }
      if (s.activeModal !== null) return;
      if (event.repeat && (event.code === 'KeyE' || event.code === 'Space' || event.code === 'KeyV' || event.code === 'KeyC')) return;

      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
          event.preventDefault();
          s.moveLeftKey = true;
          s.autoWalk = false;
          if (s.playerAction !== 'flying_kite' && (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat')) {
            s.playerAction = 'walking';
            s.activeSpotId = null;
            s.activeSpotType = null;
            s.petTimer = 0;
          }
          break;
        case 'ArrowRight':
        case 'KeyD':
          event.preventDefault();
          s.moveRightKey = true;
          s.autoWalk = false;
          if (s.playerAction !== 'flying_kite' && (isRestingAction(s.playerAction) || s.playerAction === 'petting_cat')) {
            s.playerAction = 'walking';
            s.activeSpotId = null;
            s.activeSpotType = null;
            s.petTimer = 0;
          }
          break;
        case 'KeyF':
          if (s.playerAction === 'sheltering') {
            event.preventDefault();
            sipTea();
          } else if (s.playerAction === 'painting') {
            event.preventDefault();
            paintNextStroke();
          } else if (s.playerAction === 'bonfire') {
            event.preventDefault();
            roastMarshmallow();
          }
          break;
        case 'KeyV':
          if (s.playerAction === 'sheltering') {
            event.preventDefault();
            toggleGazeboView();
          }
          break;
        case 'KeyC':
          if (s.playerAction === 'flying_kite') {
            event.preventDefault();
            cycleKiteStyle();
          }
          break;
        case 'KeyE':
          event.preventDefault();
          interactWithSpot();
          break;
        case 'Space':
          event.preventDefault();
          toggleAutoWalk();
          break;
        default:
          break;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const s = stateRef.current;
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
        s.moveLeftKey = false;
      } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
        s.moveRightKey = false;
      }
    };

    const onBlur = () => {
      const s = stateRef.current;
      s.moveLeftKey = false;
      s.moveRightKey = false;
      s.touchDir = 0;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [cycleKiteStyle, interactWithSpot, openFishLog, paintNextStroke, roastMarshmallow, sipTea, standUp, toggleAutoWalk, toggleGazeboView, toggleScrapbook]);

  useEffect(() => {
    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const rawDt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      const dt = Math.min(rawDt, 0.05);

      const s = stateRef.current;
      s.time += dt;

      if (s.playerAction === 'petting_cat') {
        s.petTimer -= dt;
        if (s.petTimer <= 0) {
          s.playerAction = 'idle';
          s.activeSpotId = null;
          s.activeSpotType = null;
          s.petTimer = 0;
        }
      }

      // Gazebo ambient wind chime & warm tea sip timer
      if (s.playerAction === 'sheltering') {
        s.chimeTimer -= dt;
        if (s.chimeTimer <= 0) {
          callbacksRef.current.onWindChime?.();
          s.chimeTimer = 4.6 + Math.random() * 4.2;
        }
        if (s.teaSipTimer > 0) {
          s.teaSipTimer -= dt;
          if (s.teaSipTimer <= 0) {
            s.teaSipActive = false;
          }
        }
      }

      // Winter bonfire cozy firewood crackling SFX timer
      if (s.playerAction === 'bonfire') {
        s.crackleTimer -= dt;
        if (s.crackleTimer <= 0) {
          callbacksRef.current.onFireCrackle?.();
          s.crackleTimer = 0.8 + Math.random() * 1.4;
        }
      }

      // Kite steering with Left/Right (or A/D or touch arrows)
      if (s.playerAction === 'flying_kite') {
        const steer =
          s.touchDir !== 0
            ? s.touchDir
            : (s.moveRightKey ? 1 : 0) - (s.moveLeftKey ? 1 : 0);
        if (steer !== 0) {
          s.kiteOffsetX = Math.max(-260, Math.min(260, s.kiteOffsetX + steer * 165 * dt));
        }
      }

      // Fishing mini-event: fish bites every ~8-12 seconds with a 3.2s reel window
      if (s.playerAction === 'fishing') {
        if (s.fishingResultTimer > 0) {
          s.fishingResultTimer -= dt;
          if (s.fishingResultTimer <= 0) {
            s.fishingResult = null;
          }
        }
        s.fishingBiteTimer -= dt;
        if (!s.fishingBite && s.fishingBiteTimer <= 0) {
          s.fishingBite = true;
          s.fishingBiteTimer = 3.2; // reel-in window
        } else if (s.fishingBite && s.fishingBiteTimer <= 0) {
          s.fishingBite = false;
          s.fishingResult = 'missed';
          s.fishingResultTimer = 2.4;
          s.fishingBiteTimer = 8.5 + Math.random() * 3.5;
        }
      }

      const infoBefore = getSeasonInfoFromWorldX(s.worldX);
      // Sudden summer rain cycle: 25-40s dry, ~15s soothing shower
      if (infoBefore.season === 'summer') {
        s.rainTimer -= dt;
        if (s.rainTimer <= 0) {
          s.isRaining = !s.isRaining;
          s.rainTimer = s.isRaining ? 15 : 25 + Math.random() * 15;
        }
      } else if (s.isRaining) {
        s.isRaining = false;
      }

      const isBlocked =
        isRestingAction(s.playerAction) ||
        s.playerAction === 'petting_cat' ||
        s.activeModal !== null;

      let targetVelocity = 0;

      if (!isBlocked) {
        const manualDir =
          s.touchDir !== 0
            ? s.touchDir
            : (s.moveRightKey ? 1 : 0) - (s.moveLeftKey ? 1 : 0);

        if (manualDir !== 0) {
          targetVelocity = manualDir * WALK_SPEED;
          s.facing = manualDir > 0 ? 'right' : 'left';
        } else if (s.autoWalk) {
          targetVelocity = AUTO_WALK_SPEED;
          s.facing = 'right';
        }
      }

      const accel = targetVelocity !== 0 ? 7.5 : 9.0;
      s.velocity += (targetVelocity - s.velocity) * Math.min(1, accel * dt);
      if (Math.abs(s.velocity) < 1.5 && targetVelocity === 0) {
        s.velocity = 0;
      }

      if (s.velocity !== 0) {
        s.worldX = normalizeWorldX(s.worldX + s.velocity * dt);
        const speedRatio = Math.abs(s.velocity) / WALK_SPEED;
        s.walkPhase += dt * (4.4 + speedRatio * 3.8);

        const stepIndex = Math.floor(s.walkPhase / Math.PI);
        if (stepIndex !== s.lastStepIndex) {
          s.lastStepIndex = stepIndex;
          const stepInfo = getSeasonInfoFromWorldX(s.worldX);
          callbacksRef.current.onFootstep?.(stepInfo.season);
        }
      }

      if (!isBlocked) {
        s.playerAction = Math.abs(s.velocity) > 6 ? 'walking' : 'idle';
      }

      const info = getSeasonInfoFromWorldX(s.worldX);
      if (s.lastSeasonIndex === 3 && info.seasonIndex === 0 && s.velocity > 0) {
        s.lapCount += 1;
        callbacksRef.current.onLapComplete?.(s.lapCount);
      }
      s.lastSeasonIndex = info.seasonIndex;

      if (info.season !== s.lastSeason) {
        s.lastSeason = info.season;
        s.timeOfDayOverride = null;
        if (info.season !== 'summer') s.isRaining = false;
        callbacksRef.current.onSeasonChange?.(info.season);
      }

      const autoTimeOfDay = getTimeOfDayFromProgress(info.seasonProgress);
      if (s.timeOfDayOverride !== null && autoTimeOfDay !== s.lastAutoBucket) {
        s.timeOfDayOverride = null;
      }
      s.lastAutoBucket = autoTimeOfDay;
      const timeOfDay = s.timeOfDayOverride ?? autoTimeOfDay;
      const dayCycleProgress = getDayCycleProgress(info.seasonProgress, timeOfDay);

      const nearbySpot = isBlocked
        ? null
        : findNearbySpot(s.worldX, info.seasonIndex, s.time, s.snowmanStage, s.isRaining);

      setSnapshot({
        worldX: s.worldX,
        season: info.season,
        seasonIndex: info.seasonIndex,
        seasonProgress: info.seasonProgress,
        journeyProgress: normalizeWorldX(s.worldX) / TOTAL_WORLD_LENGTH,
        timeOfDay,
        dayCycleProgress,
        isRaining: s.isRaining && info.season === 'summer',
        facing: s.facing,
        velocity: s.velocity,
        walkPhase: s.walkPhase,
        playerAction: s.playerAction,
        activeSpotId: s.activeSpotId,
        activeSpotType: s.activeSpotType,
        nearbySpot,
        visitedSpots: s.visitedList,
        snowmanStage: s.snowmanStage,
        heldFlower: s.heldFlower,
        pendingFlower: s.pendingFlower,
        heldIceCream: s.heldIceCream,
        heldPastry: s.heldPastry,
        heldCocoa: s.heldCocoa,
        activeModal: s.activeModal,
        fishingBite: s.fishingBite,
        fishingResult: s.fishingResult,
        caughtTypes: s.caughtList,
        unlockedMemories: s.memoryList,
        teaSipActive: s.teaSipActive,
        teaSipCount: s.teaSipCount,
        gazeboViewMode: s.gazeboViewMode,
        kiteOffsetX: s.kiteOffsetX,
        kiteStyle: s.kiteStyle,
        paintingStage: s.paintingStage,
        paintingTint: s.paintingTint,
        marshmallowStage: s.marshmallowStage,
        autoWalk: s.autoWalk,
        lapCount: s.lapCount,
        time: s.time,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return {
    snapshot,
    seasonConfig: SEASONS[snapshot.season],
    interactWithSpot,
    toggleAutoWalk,
    jumpToSeason,
    cycleTimeOfDay,
    toggleRain,
    setTouchDirection,
    standUp,
    closeModal,
    confirmIceCream,
    confirmPastry,
    confirmCocoa,
    drawAnotherFlower,
    confirmFlower,
    sipTea,
    paintNextStroke,
    resetPainting,
    roastMarshmallow,
    openFishLog,
    toggleScrapbook,
    toggleGazeboView,
    cycleKiteStyle,
  };
}
