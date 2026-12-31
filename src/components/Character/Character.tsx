import { useEffect, useRef, useState } from 'react';
import {
  FLOWER_OPTIONS,
  ICE_CREAM_FLAVORS,
  SEASONS,
  SPRING_FLOWER_THOUGHTS,
  THOUGHT_LINES,
} from '../../constants/seasons';
import type {
  AutumnPastry,
  FacingDirection,
  HeldCocoa,
  HeldFlower,
  HeldIceCream,
  PlayerAction,
  SeasonId,
  TimeOfDay,
} from '../../types/park';
import styles from './Character.module.css';

interface CharacterProps {
  season: SeasonId;
  timeOfDay: TimeOfDay;
  action: PlayerAction;
  facing: FacingDirection;
  walkPhase: number;
  time: number;
  heldFlower: HeldFlower | null;
  heldIceCream: HeldIceCream | null;
  heldPastry: AutumnPastry | null;
  heldCocoa: HeldCocoa | null;
}

export function Character({
  season,
  timeOfDay,
  action,
  facing,
  walkPhase,
  time,
  heldFlower,
  heldIceCream,
  heldPastry,
  heldCocoa,
}: CharacterProps) {
  const isWalking = action === 'walking';
  const isSittingBench = action === 'sitting_bench';
  const isPicnic = action === 'picnic';
  const isPettingCat = action === 'petting_cat';
  const isSheltering = action === 'sheltering';
  const isFishing = action === 'fishing';
  const isSeated = isSittingBench || isPicnic || isFishing;

  // Cozy thought bubble: appears 2s after resting starts, fades out 4s later
  // Spring dynamically switches between coffee thoughts & flower/postcard thoughts!
  const springItemKey = season === 'spring' ? (heldFlower ? 'flower' : 'coffee') : 'default';
  const bubbleKey = isSeated ? `${season}-${springItemKey}-${timeOfDay}-${action}` : null;
  const [bubbleState, setBubbleState] = useState<{
    key: string;
    text: string;
    visible: boolean;
  } | null>(null);
  const restCounterRef = useRef(0);

  useEffect(() => {
    if (!bubbleKey) return;

    const lines =
      season === 'spring' && heldFlower
        ? SPRING_FLOWER_THOUGHTS[timeOfDay]
        : THOUGHT_LINES[season][timeOfDay];
    const picked = lines[restCounterRef.current % lines.length];
    restCounterRef.current += 1;

    const showTimer = window.setTimeout(() => {
      setBubbleState({ key: bubbleKey, text: picked, visible: true });
    }, 2000);

    const hideTimer = window.setTimeout(() => {
      setBubbleState((prev) =>
        prev && prev.key === bubbleKey ? { ...prev, visible: false } : prev,
      );
    }, 6000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [bubbleKey, heldFlower, season, timeOfDay]);

  const thoughtVisible = Boolean(bubbleKey && bubbleState?.key === bubbleKey && bubbleState.visible);
  const thoughtText = bubbleKey && bubbleState?.key === bubbleKey ? bubbleState.text : null;

  const palette = SEASONS[season].palette;

  // Smooth procedural side-profile kinematics
  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const counterStride = isWalking ? Math.sin(walkPhase + Math.PI) : 0;
  const walkBob = isWalking ? Math.abs(Math.cos(walkPhase)) * 3.6 : Math.sin(time * 2.1) * 1.1;
  const breeze = Math.sin(time * 2.6) * (isWalking ? 5.2 : 3.2);

  const backLegAngle = isWalking ? stride * 24 : 0;
  const frontLegAngle = isWalking ? counterStride * 24 : 0;
  const backArmAngle = isWalking ? counterStride * 18 : 0;
  const frontArmWalkAngle = isWalking ? stride * 18 : 0;

  // Seasonal sitting / petting micro-animations
  const springSipPhase = Math.max(0, Math.sin(time * 1.15 - 0.5));
  const springSipLift = season === 'spring' && isSittingBench ? springSipPhase * 18 : 0;
  const summerPetWave =
    (season === 'summer' && isSittingBench) || isPettingCat ? Math.sin(time * 5.8) * 9 : 0;
  const winterRub = season === 'winter' && isSittingBench ? Math.sin(time * 6.5) * 3 : 0;

  // Dog animation (Summer)
  const dogBounce = isWalking ? Math.abs(Math.sin(walkPhase * 1.45)) * 4.8 : Math.sin(time * 3.2) * 1.2;
  const dogTailWag = Math.sin(time * (isSittingBench ? 14 : isWalking ? 11 : 7)) * 24;
  const dogLegSwing = isWalking ? Math.sin(walkPhase * 1.6) * 20 : 0;

  const facingScale = facing === 'left' && !isSeated && !isSheltering ? -1 : 1;
  const bodyYOffset = isSittingBench ? 14 : isPicnic ? 38 : isPettingCat ? 10 : -walkBob;
  const bodyLeanDeg = isPettingCat ? 14 : isWalking ? 2.4 : 0;

  const heldFlavorMeta = heldIceCream
    ? (ICE_CREAM_FLAVORS.find((f) => f.id === heldIceCream.flavor) ?? ICE_CREAM_FLAVORS[0])
    : null;
  const heldFlowerMeta = heldFlower
    ? (FLOWER_OPTIONS.find((f) => f.kind === heldFlower.kind) ?? FLOWER_OPTIONS[0])
    : null;

  // Consistent shoulder pivot in side-profile SVG space (spine x = 59)
  const SHOULDER_X = 60;
  const SHOULDER_Y = 66;

  // Determine exact front-arm angle (holding bag/coffee/flower/leash naturally forward!)
  const hasFrontCarryItem =
    (season === 'spring' && !isPicnic && !isPettingCat) ||
    (season === 'autumn' && Boolean(heldPastry) && !isPicnic) ||
    (season === 'summer' && Boolean(heldIceCream) && !isSittingBench && !isPicnic) ||
    (season === 'winter' && Boolean(heldCocoa) && !isPicnic);

  const frontArmAngleDeg =
    season === 'spring' && isSittingBench
      ? -springSipLift - 24
      : season === 'summer' && isSittingBench
        ? -24 + summerPetWave
        : season === 'winter' && isSittingBench
          ? -30 + winterRub * 2.2
          : isPettingCat
            ? -24 + summerPetWave
            : hasFrontCarryItem
              ? -18 + (isWalking ? stride * 5 : Math.sin(time * 2) * 1.5)
              : isSeated
                ? -16
                : frontArmWalkAngle;

  // Exact local arm endpoint vector from shoulder pivot (0, 32)
  const frontArmRad = (frontArmAngleDeg * Math.PI) / 180;
  const handX = SHOULDER_X - 31 * Math.sin(frontArmRad) + 4 * Math.cos(frontArmRad);
  const handY = SHOULDER_Y + 31 * Math.cos(frontArmRad) + 4 * Math.sin(frontArmRad);

  // Puppy anchored INSIDE same rigid SVG space -> mathematically locked leash!
  const dogX = isSittingBench ? 92 : isPicnic ? 104 : 108;
  const dogY = isSittingBench ? 100 : isPicnic ? 108 : 108 - dogBounce;
  const collarX = dogX + 44;
  const collarY = dogY + 30;
  const leashMidX = (handX + collarX) / 2;
  const leashMidY = Math.max(handY, collarY) + 12;

  const skinColor = '#f6d5bf';
  const skinShade = '#e8bca2';
  const hairColor = season === 'autumn' ? '#5e3829' : season === 'winter' ? '#362728' : '#4a3228';
  const hairHighlight = season === 'autumn' ? '#85533e' : '#6e4b3c';
  const shoeColor =
    season === 'autumn' ? '#3b2820' : season === 'winter' ? '#342a2c' : season === 'summer' ? '#f7f8f9' : '#7a4d3f';

  return (
    <div className={styles.characterAnchor}>
      {/* Cozy thought bubble */}
      <div
        className={`${styles.thoughtBubble} ${thoughtVisible ? styles.thoughtVisible : ''} ${timeOfDay === 'night' ? styles.thoughtBubbleNight : ''} ${isPicnic ? styles.thoughtPicnicOffset : ''}`}
        role="status"
        aria-live="polite"
      >
        {thoughtText}
      </div>

      {/* Soft ground shadow */}
      <div
        className={`${styles.groundShadow} ${isPicnic ? styles.shadowPicnic : ''} ${isSittingBench ? styles.shadowBench : ''} ${timeOfDay === 'sunset' && !isSeated ? styles.shadowSunset : ''}`}
      />

      {/* Picnic blanket & basket unfolded when sitting on the riverside lawn */}
      {isPicnic && (
        <svg className={styles.picnicProps} width="220" height="86" viewBox="0 0 220 86" aria-hidden="true">
          <defs>
            <pattern id="picnicCheck" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill={palette.picnicClothB} />
              <rect width="8" height="8" fill={palette.picnicClothA} opacity="0.82" />
              <rect x="8" y="8" width="8" height="8" fill={palette.picnicClothA} opacity="0.82" />
            </pattern>
          </defs>
          <polygon
            points="28,38 192,38 214,76 6,76"
            fill="url(#picnicCheck)"
            stroke="rgba(70,48,40,0.2)"
            strokeWidth="1.5"
          />
          <line x1="6" y1="76" x2="214" y2="76" stroke={palette.picnicClothA} strokeWidth="3" opacity="0.7" />
          <g transform="translate(138, 22)">
            <rect x="0" y="14" width="38" height="22" rx="4" fill="#c79558" stroke="#8a5f32" strokeWidth="1.3" />
            <path d="M-2 15 Q19 9 40 15 L38 19 L0 19 Z" fill="#d9a86b" stroke="#8a5f32" strokeWidth="1.2" />
            <path d="M9 14 Q19 -2 29 14" fill="none" stroke="#8a5f32" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="16" y="19" width="6" height="6" rx="1" fill="#704a25" />
          </g>
          <g transform="translate(64, 38)">
            <rect x="0" y="4" width="13" height="16" rx="2" fill="#fffaf5" stroke="#c8b8ab" strokeWidth="1" />
            <rect x="-1" y="2" width="15" height="4" rx="1.5" fill={palette.accentColor} />
            <path d="M4 -1 Q2 -6 5 -10" className={styles.steamCurl} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M9 -2 Q11 -7 8 -11" className={styles.steamCurlDelay} fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
          </g>
          <g transform="translate(114, 52)">
            <path d="M0 4 Q10 0 18 4 L20 12 Q10 9 2 12 Z" fill="#fffdf8" stroke="#b69f89" strokeWidth="1" />
            <path d="M18 4 Q28 0 36 4 L34 12 Q26 9 20 12 Z" fill="#f7f0e4" stroke="#b69f89" strokeWidth="1" />
          </g>
        </svg>
      )}

      {/* Unified True 2.5D Side-Profile Character + Puppy SVG (centered on spine x = 59) */}
      <div
        className={styles.characterRig}
        style={{
          transform: `translateY(${bodyYOffset}px) scaleX(${facingScale}) rotate(${bodyLeanDeg}deg)`,
          filter: 'drop-shadow(0 6px 10px rgba(32, 22, 18, 0.14))',
        }}
      >
        <svg width="260" height="168" viewBox="-71 0 260 168" aria-label="Park walker character">
          {/* Flowing back hair / ponytail swept gently behind the head */}
          <g transform={`rotate(${breeze * 0.7} 48 34)`}>
            {season === 'summer' ? (
              <>
                <path d="M48 33 Q28 38 25 56 Q34 61 42 50 Q46 42 50 36 Z" fill={hairColor} />
                <path d="M45 36 Q32 42 30 52" fill="none" stroke={hairHighlight} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
              </>
            ) : (
              <>
                <path d="M47 31 Q34 48 34 72 Q45 76 53 66 Q51 48 53 33 Z" fill={hairColor} />
                <path d="M44 37 Q37 52 38 66" fill="none" stroke={hairHighlight} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
              </>
            )}
          </g>

          {/* Back Arm (subtle depth shading) */}
          <g transform={`rotate(${isSeated ? -12 : backArmAngle} ${SHOULDER_X - 3} ${SHOULDER_Y + 1})`}>
            <path
              d="M57 67 L55 95"
              stroke={
                season === 'spring'
                  ? '#ede1d4'
                  : season === 'summer'
                    ? skinShade
                    : season === 'autumn'
                      ? '#b88656'
                      : '#25354c'
              }
              strokeWidth={season === 'winter' ? 11 : 8.5}
              strokeLinecap="round"
            />
            <circle cx="55" cy="97" r={season === 'winter' ? 4.8 : 3.8} fill={season === 'winter' ? '#a8343a' : skinShade} />
          </g>

          {/* Legs in clean side-profile */}
          {!isSeated ? (
            <>
              {/* Back Leg */}
              <g transform={`rotate(${backLegAngle} 57 104)`}>
                <path
                  d={
                    season === 'autumn' || season === 'winter'
                      ? 'M53 104 L61 104 L60 144 L53 144 Z'
                      : 'M54 104 L61 104 L60 147 L53 147 Z'
                  }
                  fill={season === 'winter' ? '#252f3c' : season === 'autumn' ? '#362c28' : skinShade}
                />
                <path
                  d={
                    season === 'autumn' || season === 'winter'
                      ? 'M51 135 L62 135 L62 149 L70 151 Q72 155 67 156 L51 156 Z'
                      : 'M51 146 L62 146 L69 151 Q71 155 66 156 L51 156 Z'
                  }
                  fill={shoeColor}
                />
              </g>

              {/* Front Leg */}
              <g transform={`rotate(${frontLegAngle} 59 104)`}>
                <path
                  d={
                    season === 'autumn' || season === 'winter'
                      ? 'M55 104 L64 104 L63 144 L55 144 Z'
                      : 'M56 104 L64 104 L63 147 L55 147 Z'
                  }
                  fill={season === 'winter' ? '#2c3745' : season === 'autumn' ? '#40342f' : skinColor}
                />
                <path
                  d={
                    season === 'autumn' || season === 'winter'
                      ? 'M54 135 L65 135 L65 149 L73 151 Q75 155 70 156 L54 156 Z'
                      : 'M54 146 L65 146 L72 151 Q74 155 69 156 L54 156 Z'
                  }
                  fill={shoeColor}
                />
              </g>
            </>
          ) : isSittingBench ? (
            <g>
              <path
                d="M52 104 L76 104 Q82 104 82 112 L82 136 L73 136 L73 114 L52 114 Z"
                fill={season === 'winter' ? '#2c3745' : season === 'autumn' ? '#362c28' : skinColor}
              />
              <path d="M71 132 L85 132 L92 137 Q94 141 88 142 L71 142 Z" fill={shoeColor} />
            </g>
          ) : (
            <g>
              <path
                d="M48 106 Q70 102 88 112 Q92 118 84 120 L50 118 Z"
                fill={season === 'winter' ? '#2c3745' : season === 'autumn' ? '#362c28' : skinColor}
              />
              <ellipse cx="89" cy="116" rx="7" ry="4.5" fill={shoeColor} />
            </g>
          )}

          {/* Side-Profile Torso & Seasonal Outfits (front edge aligned right!) */}
          {season === 'spring' && (
            <g>
              {/* Graceful A-line pleated floral midi dress */}
              <path
                d={
                  isSeated
                    ? 'M50 84 L67 84 Q78 100 84 114 Q62 120 40 114 Z'
                    : `M51 82 L67 82 Q75 102 ${82 + breeze * 0.75} 123 Q60 129 ${34 - breeze * 0.65} 122 Q45 102 51 82 Z`
                }
                fill="#f6c5d4"
                stroke="#e09eb3"
                strokeWidth="0.9"
              />
              {/* Soft flowing pleat fold lines */}
              {!isSeated && (
                <g stroke="#e096ae" strokeWidth="1.2" opacity="0.65" fill="none">
                  <path d={`M55 86 Q${51 - breeze * 0.25} 106 ${45 - breeze * 0.4} 121`} />
                  <path d={`M61 86 Q${62 + breeze * 0.2} 106 ${63 + breeze * 0.35} 124`} />
                  <path d={`M65 86 Q${70 + breeze * 0.4} 104 ${74 + breeze * 0.55} 122`} />
                </g>
              )}
              {/* Delicate floral accents */}
              <circle cx="52" cy="108" r="2" fill="#fff5f7" />
              <circle cx="66" cy="104" r="1.9" fill="#df7f9e" />
              <circle cx="59" cy="116" r="2.1" fill="#fff5f7" />

              {/* Side-profile cream knit cardigan angled slightly forward */}
              <path
                d="M50 61 Q59 57 68 62 Q71 76 69 89 Q58 92 48 88 Z"
                fill="#fff6ec"
                stroke="#e6d6c7"
                strokeWidth="0.9"
              />
              {/* Front edge opening highlight */}
              <line x1="65.5" y1="62" x2="67" y2="88" stroke="#e0cbb8" strokeWidth="1.4" />
              {/* Ribbon waist tie near front */}
              <path d="M50 85 Q60 88 69 85" fill="none" stroke="#df8fa8" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          )}

          {season === 'summer' && (
            <g>
              {/* Side-profile denim shorts */}
              <path
                d={isSeated ? 'M48 92 L69 92 L76 110 L48 110 Z' : 'M50 92 L68 92 L71 112 L50 112 Z'}
                fill="#5882b0"
              />
              <path d="M52 106 H69" stroke="#7aa3cf" strokeWidth="1.4" opacity="0.7" />
              {/* Fitted side-profile mint striped t-shirt */}
              <path
                d="M49 61 Q59 57 68 61 Q71 78 68 94 L49 94 Z"
                fill="#edf8f3"
                stroke="#cbe5da"
                strokeWidth="0.9"
              />
              <path d="M49.5 72 Q60 74 69 72" stroke="#5fb899" strokeWidth="2.8" fill="none" />
              <path d="M49.5 80 Q60 82 68.5 80" stroke="#9ad5bf" strokeWidth="2.1" fill="none" />
            </g>
          )}

          {season === 'autumn' && (
            <g>
              {/* True side-profile camel trench coat */}
              <path
                d={
                  isSeated
                    ? 'M47 61 L69 61 Q78 90 84 118 Q60 124 38 118 Z'
                    : `M48 61 Q59 57 69 62 Q73 94 ${78 + breeze * 0.65} 127 Q57 132 ${37 - breeze * 0.5} 125 Q45 96 48 61 Z`
                }
                fill="#cf9d6b"
                stroke="#b07f4f"
                strokeWidth="1"
              />
              {/* Back vent fold shading */}
              {!isSeated && (
                <path
                  d={`M52 92 Q${48 - breeze * 0.25} 112 ${45 - breeze * 0.35} 124`}
                  stroke="#b38252"
                  strokeWidth="1.4"
                  fill="none"
                  opacity="0.75"
                />
              )}
              {/* Side-profile lapel tilted along the FRONT chest edge */}
              <path d="M62 60 L71 77 L63 82 L58 66 Z" fill="#b88655" />
              {/* Coat front closure edge & buttons SAT sát mép trước thân áo (x = 67), NOT center stomach! */}
              <line x1="67" y1="74" x2={isSeated ? 70 : 71 + breeze * 0.22} y2="125" stroke="#a67445" strokeWidth="1.2" opacity="0.7" />
              <circle cx="67.5" cy="83" r="1.7" fill="#634025" />
              <circle cx={isSeated ? 69 : 68.5} cy="97" r="1.7" fill="#634025" />
              <circle cx={isSeated ? 70.5 : 70} cy="111" r="1.7" fill="#634025" />
              {/* Waist belt hugging side profile */}
              <path d="M47 88 Q59 92 69 89" fill="none" stroke="#96653b" strokeWidth="4.6" strokeLinecap="round" />
              <rect x="64.5" y="86.5" width="4.8" height="6" rx="1" fill="#e5c58e" />
              {/* Burgundy scarf peek at front collar */}
              <path d="M51 58 Q61 64 69 59 L69 64 Q60 68 51 64 Z" fill="#8f3638" />
            </g>
          )}

          {season === 'winter' && (
            <g>
              {/* Side-profile quilted navy puffer jacket */}
              <path
                d="M46 60 Q58 56 70 61 Q74 84 72 106 Q56 112 44 105 Z"
                fill="#344a66"
                stroke="#26384e"
                strokeWidth="1"
              />
              <path d="M46 74 Q60 77 72 74" stroke="#243549" strokeWidth="1.5" fill="none" />
              <path d="M45 86 Q60 89 73 86" stroke="#243549" strokeWidth="1.5" fill="none" />
              <path d="M45 97 Q60 100 72 97" stroke="#243549" strokeWidth="1.5" fill="none" />
              {/* Front zipper along front edge */}
              <line x1="69" y1="63" x2="70.5" y2="105" stroke="#6d84a3" strokeWidth="1.4" />

              {/* Prominent RED knit scarf trailing backward */}
              <g>
                <path
                  d={`M51 62 Q${34 - breeze * 1.1} 74 ${23 - breeze * 1.8} ${86 + Math.sin(time * 3.1) * 2.5} L${33 - breeze * 1.7} ${90 + Math.sin(time * 3.1) * 2.5} Q${44 - breeze * 0.9} 76 58 65 Z`}
                  fill="#c9363c"
                />
                <path
                  d={`M${27 - breeze * 1.6} ${81 + Math.sin(time * 3.1) * 2} L${36 - breeze * 1.5} ${85 + Math.sin(time * 3.1) * 2}`}
                  stroke="#f8e3d9"
                  strokeWidth="2.4"
                />
                <path d="M46 55 Q60 64 71 57 L71 67 Q59 73 46 66 Z" fill="#d93e44" />
              </g>
            </g>
          )}

          {/* Side-Profile Head (delicate chin, nose bridge, ear, silky bangs) */}
          <g transform={`translate(0, ${season === 'summer' && isSittingBench ? 2 : 0})`}>
            {/* Neck tilted gently forward */}
            <path d="M54 49 L62 49 L64 62 L54 62 Z" fill={skinShade} />
            {/* Side-profile face contour with soft nose & chin */}
            <path
              d="M46 37 Q46 23 61 23 Q74 23 74 35 L77.5 40 Q77.5 42 74.2 43 Q74 51 66 53 Q55 54 48 47 Z"
              fill={skinColor}
            />
            {/* Rosy cheek */}
            <ellipse cx="67.5" cy="43.5" rx="3.2" ry="1.9" fill={season === 'winter' ? '#e88b8e' : '#f2aaa5'} opacity="0.62" />
            {/* Side eye */}
            {isSeated ? (
              <path d="M66.5 37.8 Q69.5 35.6 72 37.8" fill="none" stroke="#3c2821" strokeWidth="1.9" strokeLinecap="round" />
            ) : (
              <circle cx="69.5" cy="38" r="2" fill="#3c2821" />
            )}
            {/* Gentle smile */}
            <path d="M69 46.5 Q71.5 47.8 73.5 46" fill="none" stroke="#9e6252" strokeWidth="1.5" strokeLinecap="round" />

            {/* Side-swept front hair & bangs */}
            <path
              d="M44 37 Q44 20 62 21 Q74 22 75 33 Q69 27 62 32 Q55 30 51 39 Q46 43 44 37 Z"
              fill={hairColor}
            />
            <path d="M52 26 Q62 23 70 28" fill="none" stroke={hairHighlight} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />

            {/* Spring hair ribbon */}
            {season === 'spring' && (
              <g transform="translate(48, 29)">
                <path d="M0 0 L-8 -5 L-6 4 Z" fill="#e57f9e" />
                <path d="M0 0 L-6 6 L1 4 Z" fill="#f3a6be" />
                <circle cx="0" cy="0" r="2.4" fill="#d45e82" />
              </g>
            )}

            {/* Winter knit beanie */}
            {season === 'winter' && (
              <g>
                <path d="M43 32 Q44 14 60 14 Q74 14 75 31 Z" fill="#c93e44" />
                <rect x="42" y="27.5" width="34" height="6.8" rx="3.4" fill="#f6efe8" />
                <circle cx="56" cy="11" r="5.8" fill="#f8f2ec" />
              </g>
            )}

            {/* Winter breath puffs drifting forward */}
            {season === 'winter' && (
              <g transform="translate(79, 43)">
                <circle className={styles.breathPuff} cx="0" cy="0" r="3.4" fill="#ffffff" />
                <circle className={styles.breathPuffDelay} cx="2" cy="-2" r="2.8" fill="#eaf3fc" />
              </g>
            )}
          </g>

          {/* FRONT ARM + FOREGROUND PROPS (coffee / flower / ice cream / kraft bag!) */}
          <g transform={`rotate(${frontArmAngleDeg} ${SHOULDER_X} ${SHOULDER_Y})`}>
            <path
              d={`M ${SHOULDER_X} ${SHOULDER_Y} L ${SHOULDER_X + 4} ${SHOULDER_Y + 31}`}
              stroke={
                season === 'spring'
                  ? '#fff7f0'
                  : season === 'summer'
                    ? skinColor
                    : season === 'autumn'
                      ? '#d9a977'
                      : '#3d5675'
              }
              strokeWidth={season === 'winter' ? 11.5 : 9}
              strokeLinecap="round"
            />
            <circle
              cx={SHOULDER_X + 4}
              cy={SHOULDER_Y + 31}
              r={season === 'winter' ? 5.2 : 4.2}
              fill={season === 'winter' ? '#c93e44' : skinColor}
            />

            {/* Spring: Coffee cup OR fresh flower bouquet held forward naturally */}
            {season === 'spring' && !isPicnic && !isPettingCat && !heldFlower && (
              <g transform={`translate(${SHOULDER_X + 3}, ${SHOULDER_Y + 19}) rotate(${-frontArmAngleDeg})`}>
                <polygon points="0,4 13,4 11,20 2,20" fill="#fffaf5" stroke="#c8b8ab" strokeWidth="1" />
                <rect x="0.8" y="9" width="11.4" height="6" fill="#d9a173" />
                <rect x="-1.5" y="1" width="16" height="3.5" rx="1.2" fill="#5e453b" />
                <path d="M4 -1 Q2 -6 5 -11" className={styles.steamCurl} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M9 -2 Q11 -7 8 -12" className={styles.steamCurlDelay} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            )}

            {season === 'spring' && heldFlower && heldFlowerMeta && !isPicnic && !isPettingCat && (
              <g transform={`translate(${SHOULDER_X + 3}, ${SHOULDER_Y + 8}) rotate(${-frontArmAngleDeg + 14})`}>
                <path d="M2 28 Q0 16 4 6" stroke="#5f9458" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <path d="M-2 22 L7 22 L5 31 L0 31 Z" fill="#f2dce2" opacity="0.92" />
                <circle cx="4" cy="4" r="6.8" fill={heldFlowerMeta.color} />
                <circle cx="4" cy="4" r="2.8" fill={heldFlowerMeta.accent} />
              </g>
            )}

            {/* Summer: Custom ice cream cone held clearly forward */}
            {season === 'summer' && heldIceCream && heldFlavorMeta && !isSittingBench && !isPicnic && (
              <g transform={`translate(${SHOULDER_X + 1}, ${SHOULDER_Y + 12}) rotate(${-frontArmAngleDeg})`}>
                <polygon points="2,14 14,14 8,30" fill="#d9a160" stroke="#9e6b34" strokeWidth="0.9" />
                <circle cx="8" cy="11" r="6.8" fill={heldFlavorMeta.color} />
                {heldIceCream.topping === 'chocolate' && (
                  <path d="M2 10 Q8 3 14 10 Q11 13 8 10 Q5 13 2 10 Z" fill="#5c3624" />
                )}
                {heldIceCream.topping === 'sprinkles' && (
                  <g strokeWidth="1.4" strokeLinecap="round">
                    <line x1="5" y1="8" x2="7" y2="7" stroke="#f06584" />
                    <line x1="9" y1="8" x2="11" y2="9" stroke="#53b3cb" />
                    <line x1="7" y1="12" x2="9" y2="12" stroke="#f7c948" />
                  </g>
                )}
                {heldIceCream.topping === 'wafer' && (
                  <rect x="10" y="1" width="3.2" height="10" rx="1" fill="#e6b87d" transform="rotate(24 10 1)" />
                )}
              </g>
            )}

            {/* Autumn: Brown kraft paper bakery bag held naturally IN FRONT of coat at hip level */}
            {season === 'autumn' && heldPastry && !isPicnic && (
              <g transform={`translate(${SHOULDER_X - 7}, ${SHOULDER_Y + 29}) rotate(${-frontArmAngleDeg})`}>
                <path d="M5 6 Q11 -6 17 6" fill="none" stroke="#855b38" strokeWidth="1.9" strokeLinecap="round" />
                <polygon points="0,6 22,6 24,33 -2,33" fill="#c99d6e" stroke="#8c6239" strokeWidth="1.3" />
                <path d="M1 6 L5 13 L17 13 L21 6" fill="none" stroke="#a6794d" strokeWidth="1.1" opacity="0.72" />
                <circle cx="11" cy="20" r="3.2" fill="#fff3e0" opacity="0.88" />
              </g>
            )}

            {/* Winter: Steaming hot cocoa mug carried warmly in mittened hand! */}
            {season === 'winter' && heldCocoa && !isPicnic && (
              <g transform={`translate(${SHOULDER_X + 2}, ${SHOULDER_Y + 18}) rotate(${-frontArmAngleDeg})`}>
                <rect x="0" y="6" width="14" height="16" rx="3" fill="#c94b4b" stroke="#8f3030" strokeWidth="1" />
                <ellipse cx="7" cy="7" rx="6" ry="2" fill="#6b3e28" />
                {heldCocoa.flavor === 'marshmallow' && (
                  <>
                    <circle cx="5" cy="5.5" r="2" fill="#fffaf2" />
                    <circle cx="9" cy="5.5" r="1.8" fill="#fffaf2" />
                  </>
                )}
                <path d="M4 1 Q2 -5 5 -11" className={styles.steamCurl} fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M10 0 Q12 -6 9 -12" className={styles.steamCurlDelay} fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* Summer leash locked EXACTLY from (handX, handY) to dog's red collar (collarX, collarY) */}
          {season === 'summer' && !isPicnic && (
            <path
              d={`M ${handX} ${handY} Q ${leashMidX} ${leashMidY} ${collarX} ${collarY}`}
              fill="none"
              stroke="#d96b43"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.92"
            />
          )}

          {/* Summer Golden Puppy inside same rigid SVG coordinate space */}
          {season === 'summer' && (
            <g transform={`translate(${dogX}, ${dogY})`} aria-label="Little golden dog">
              {isSittingBench && (
                <path
                  className={styles.petHeart}
                  d="M36 14 C36 10 30 9 30 14 C30 17 36 21 36 21 C36 21 42 17 42 14 C42 9 36 10 36 14 Z"
                  fill="#eb6c82"
                />
              )}
              <g
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'right bottom',
                  transform: `rotate(${dogTailWag}deg)`,
                }}
              >
                <path d="M17 34 Q8 26 14 21" fill="none" stroke="#df9e54" strokeWidth="5.5" strokeLinecap="round" />
              </g>
              <rect
                x="18"
                y="40"
                width="6"
                height="13"
                rx="3"
                fill="#cf8c44"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'top center',
                  transform: `rotate(${dogLegSwing}deg)`,
                }}
              />
              <rect
                x="40"
                y="40"
                width="6"
                height="13"
                rx="3"
                fill="#cf8c44"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'top center',
                  transform: `rotate(${-dogLegSwing}deg)`,
                }}
              />
              <ellipse cx="32" cy="36" rx="18" ry="11" fill="#e6a65c" />
              <ellipse cx="36" cy="39" rx="12" ry="6.5" fill="#fff2dc" />
              <rect x="40" y="28" width="9" height="4.5" rx="2" fill="#d95c48" />
              <circle cx="44" cy="30" r="2.2" fill="#f7d58b" />
              <circle cx="51" cy="26" r="11" fill="#e6a65c" />
              <ellipse cx="56" cy="29" rx="6.5" ry="5" fill="#fff2dc" />
              <path d="M43 18 L41 8 L49 16 Z" fill="#cf8c44" />
              <path d="M51 16 L55 7 L58 17 Z" fill="#cf8c44" />
              <circle cx="53" cy="23.5" r="1.9" fill="#2e221b" />
              <circle cx="60" cy="27.5" r="2.1" fill="#2e221b" />
              <ellipse cx="58.5" cy="32" rx="1.8" ry="2.6" fill="#ee8192" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
