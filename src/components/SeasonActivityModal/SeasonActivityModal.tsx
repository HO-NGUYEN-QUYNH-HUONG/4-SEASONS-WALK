import { type CSSProperties, useEffect, useState } from 'react';
import {
  AUTUMN_PASTRIES,
  COCOA_FLAVORS,
  FLOWER_OPTIONS,
  ICE_CREAM_FLAVORS,
  ICE_CREAM_TOPPINGS,
} from '../../constants/seasons';
import type {
  AutumnPastry,
  CocoaFlavor,
  FlowerKind,
  HeldCocoa,
  HeldFlower,
  HeldIceCream,
  IceCreamFlavor,
  IceCreamTopping,
} from '../../types/park';
import styles from './SeasonActivityModal.module.css';

interface SeasonActivityModalProps {
  mode: 'ice_cream' | 'bakery' | 'flower_card' | 'cocoa' | null;
  pendingFlower: HeldFlower | null;
  initialIceCream: HeldIceCream | null;
  initialPastry: AutumnPastry | null;
  initialCocoa: HeldCocoa | null;
  onConfirmIceCream: (choice: HeldIceCream) => void;
  onConfirmPastry: (pastry: AutumnPastry) => void;
  onConfirmCocoa: (cocoa: HeldCocoa) => void;
  onDrawAnotherFlower: () => void;
  onConfirmFlower: () => void;
  onClose: () => void;
}

function FlowerIllustration({ kind }: { kind: FlowerKind }) {
  if (kind === 'sakura') {
    return (
      <svg width="76" height="76" viewBox="0 0 74 74" aria-hidden="true">
        <path d="M36 68 Q34 46 38 28" stroke="#6c8d64" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <g transform="translate(38, 28)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-11" rx="6.5" ry="10" fill="#f8b4c8" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="5" fill="#ffe08a" />
        </g>
      </svg>
    );
  }
  if (kind === 'tulip') {
    return (
      <svg width="76" height="76" viewBox="0 0 74 74" aria-hidden="true">
        <path d="M37 68 V34" stroke="#5f9458" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M37 56 Q24 50 22 36 Q34 42 37 56 Z" fill="#77b36b" />
        <path d="M25 32 Q25 14 37 14 Q49 14 49 32 Q49 42 37 42 Q25 42 25 32 Z" fill="#ef767a" />
        <path d="M37 14 Q31 24 37 40 Q43 24 37 14 Z" fill="#f79da0" opacity="0.6" />
      </svg>
    );
  }
  if (kind === 'daisy') {
    return (
      <svg width="76" height="76" viewBox="0 0 74 74" aria-hidden="true">
        <path d="M37 68 Q35 48 37 30" stroke="#6d9c61" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <g transform="translate(37, 29)">
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
            <ellipse key={deg} cx="0" cy="-12" rx="4" ry="9" fill="#fffdf7" stroke="#e5dfd3" strokeWidth="0.9" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="6.8" fill="#f7cb52" />
        </g>
      </svg>
    );
  }
  return (
    <svg width="76" height="76" viewBox="0 0 74 74" aria-hidden="true">
      <path d="M37 68 V18" stroke="#698f66" strokeWidth="3" strokeLinecap="round" />
      {[18, 25, 32, 39].map((y, idx) => (
        <g key={y}>
          <ellipse cx={33} cy={y} rx="4" ry="2.8" fill={idx % 2 === 0 ? '#a285d6' : '#b89ce6'} transform={`rotate(-18 33 ${y})`} />
          <ellipse cx={41} cy={y + 2} rx="4" ry="2.8" fill={idx % 2 === 0 ? '#b89ce6' : '#9676cf'} transform={`rotate(18 41 ${y + 2})`} />
        </g>
      ))}
    </svg>
  );
}

function IceCreamPreview({
  flavor,
  topping,
}: {
  flavor: IceCreamFlavor;
  topping: IceCreamTopping;
}) {
  const f = ICE_CREAM_FLAVORS.find((item) => item.id === flavor) ?? ICE_CREAM_FLAVORS[0];
  return (
    <svg width="102" height="118" viewBox="0 0 96 114" aria-hidden="true">
      <polygon points="28,54 68,54 48,108" fill="#d9a160" stroke="#a66f34" strokeWidth="1.6" />
      <path d="M34 66 L58 76 M38 78 L54 85 M62 66 L38 78 M58 78 L42 88" stroke="#b67f41" strokeWidth="1.2" opacity="0.6" />
      <circle cx="48" cy="42" r="21" fill={f.color} />
      <path d="M29 47 Q38 59 48 56 Q58 59 67 47 Q61 52 54 50 Q48 55 41 50 Q35 53 29 47 Z" fill={f.shade} />
      {topping === 'chocolate' && (
        <path d="M31 35 Q40 20 48 21 Q58 21 65 35 Q62 42 57 38 Q52 46 48 39 Q43 44 38 38 Q34 42 31 35 Z" fill="#5c3624" />
      )}
      {topping === 'sprinkles' && (
        <g strokeWidth="2.8" strokeLinecap="round">
          <line x1="36" y1="32" x2="40" y2="29" stroke="#f06584" />
          <line x1="48" y1="28" x2="53" y2="30" stroke="#53b3cb" />
          <line x1="58" y1="36" x2="62" y2="33" stroke="#f7c948" />
          <line x1="41" y1="42" x2="46" y2="41" stroke="#7bc96f" />
          <line x1="52" y1="40" x2="56" y2="44" stroke="#f06584" />
        </g>
      )}
      {topping === 'wafer' && (
        <g transform="translate(55, 10) rotate(22)">
          <rect x="0" y="0" width="9" height="32" rx="3" fill="#e6b87d" stroke="#a66f34" strokeWidth="1.2" />
          <line x1="0" y1="8" x2="9" y2="12" stroke="#b67f41" strokeWidth="1.4" />
          <line x1="0" y1="18" x2="9" y2="22" stroke="#b67f41" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}

function PastryIcon({ pastry }: { pastry: AutumnPastry }) {
  if (pastry === 'croissant') {
    return (
      <svg width="46" height="36" viewBox="0 0 46 38" aria-hidden="true">
        <path d="M5 24 Q10 8 23 8 Q36 8 41 24 Q33 20 23 20 Q13 20 5 24 Z" fill="#d99441" stroke="#9c5e21" strokeWidth="1.5" />
        <path d="M16 10 Q14 16 15 21 M23 8 V20 M30 10 Q32 16 31 21" stroke="#9c5e21" strokeWidth="1.4" fill="none" />
      </svg>
    );
  }
  if (pastry === 'apple_tart') {
    return (
      <svg width="46" height="36" viewBox="0 0 46 38" aria-hidden="true">
        <path d="M6 18 L40 18 L36 31 L10 31 Z" fill="#c98541" stroke="#8a5221" strokeWidth="1.4" />
        <ellipse cx="23" cy="18" rx="17" ry="6" fill="#e8b878" stroke="#8a5221" strokeWidth="1.3" />
        <path d="M12 18 Q23 11 34 18" fill="none" stroke="#c75436" strokeWidth="2.4" />
      </svg>
    );
  }
  return (
    <svg width="46" height="36" viewBox="0 0 46 38" aria-hidden="true">
      <polygon points="6,26 40,26 35,34 11,34" fill="#b87638" />
      <polygon points="8,26 23,8 38,26" fill="#d96e2c" stroke="#91441b" strokeWidth="1.3" />
      <circle cx="23" cy="13" r="4" fill="#fffaf0" />
    </svg>
  );
}

function BakeryBagPreview({ pastry }: { pastry: AutumnPastry }) {
  return (
    <svg width="108" height="106" viewBox="0 0 108 106" aria-hidden="true">
      {/* Selected pastry peeking cozily from top of the kraft paper bag */}
      <g transform="translate(31, 6)">
        <PastryIcon pastry={pastry} />
      </g>
      {/* Looped rope handles */}
      <path d="M36 36 Q54 12 72 36" fill="none" stroke="#8c5f36" strokeWidth="3.2" strokeLinecap="round" />
      {/* Kraft paper bakery bag */}
      <polygon points="22,36 86,36 92,98 16,98" fill="#c99d6e" stroke="#8c6239" strokeWidth="2" />
      <path d="M24 36 L34 48 H74 L84 36" fill="none" stroke="#a6794d" strokeWidth="1.8" opacity="0.7" />
      <circle cx="54" cy="68" r="14" fill="#fff4e3" opacity="0.92" />
      <text x="41" y="71.5" fontSize="8.5" fontWeight="700" fill="#a8471f">
        BAKE
      </text>
    </svg>
  );
}

function CocoaPreview({ flavor, withWaffle }: { flavor: CocoaFlavor; withWaffle: boolean }) {
  const f = COCOA_FLAVORS.find((item) => item.id === flavor) ?? COCOA_FLAVORS[0];
  return (
    <svg width="136" height="106" viewBox="0 0 136 106" aria-hidden="true">
      {/* Steaming cocoa mug */}
      <g transform="translate(18, 18)">
        <path d="M52 28 Q68 28 64 48 Q60 58 50 54" fill="none" stroke="#c94b4b" strokeWidth="6" strokeLinecap="round" />
        <rect x="10" y="18" width="44" height="52" rx="12" fill="#c94b4b" stroke="#8f3030" strokeWidth="2" />
        <ellipse cx="32" cy="22" rx="19" ry="5.5" fill={f.color} />
        {flavor === 'marshmallow' && (
          <>
            <circle cx="24" cy="19" r="5" fill="#fffaf2" />
            <circle cx="34" cy="18" r="5.5" fill="#fffaf2" />
            <circle cx="42" cy="20" r="4.2" fill="#fffaf2" />
          </>
        )}
        {flavor === 'cinnamon' && (
          <rect x="34" y="2" width="6" height="22" rx="2" fill="#9c6236" transform="rotate(24 34 2)" />
        )}
        {flavor === 'dark_choco' && (
          <path d="M18 21 Q32 28 46 21" stroke="#2d170e" strokeWidth="3" fill="none" />
        )}
        <path d="M22 10 Q18 0 25 -8 M38 8 Q42 -2 35 -10" fill="none" stroke="rgba(160,175,190,0.8)" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* Optional crispy waffle plate beside mug */}
      {withWaffle && (
        <g transform="translate(76, 56)">
          <ellipse cx="26" cy="24" rx="26" ry="8" fill="#e8dfd3" />
          <rect x="8" y="6" width="36" height="20" rx="5" fill="#d99a52" stroke="#996126" strokeWidth="1.6" />
          <path d="M18 6 V26 M30 6 V26 M8 14 H44 M8 21 H44" stroke="#b07332" strokeWidth="1.2" />
          <circle cx="26" cy="6" r="4" fill="#fff6e0" />
        </g>
      )}
    </svg>
  );
}

export function SeasonActivityModal({
  mode,
  pendingFlower,
  initialIceCream,
  initialPastry,
  initialCocoa,
  onConfirmIceCream,
  onConfirmPastry,
  onConfirmCocoa,
  onDrawAnotherFlower,
  onConfirmFlower,
  onClose,
}: SeasonActivityModalProps) {
  const [flavor, setFlavor] = useState<IceCreamFlavor>(initialIceCream?.flavor ?? 'strawberry');
  const [topping, setTopping] = useState<IceCreamTopping>(initialIceCream?.topping ?? 'sprinkles');
  const [pastry, setPastry] = useState<AutumnPastry>(initialPastry ?? 'croissant');
  const [cocoaFlavor, setCocoaFlavor] = useState<CocoaFlavor>(initialCocoa?.flavor ?? 'marshmallow');
  const [withWaffle, setWithWaffle] = useState<boolean>(initialCocoa?.withWaffle ?? true);
  const [focusedRow, setFocusedRow] = useState<number>(0);

  // Keyboard navigation: Up/Down (or W/S) switches rows, Left/Right (or A/D) cycles items, Enter/E confirms!
  useEffect(() => {
    if (!mode) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (mode === 'flower_card') {
        if (event.code === 'Enter' || event.code === 'KeyE') {
          event.preventDefault();
          onConfirmFlower();
        } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'KeyA' || event.code === 'KeyD') {
          event.preventDefault();
          onDrawAnotherFlower();
        }
        return;
      }

      if (mode === 'ice_cream') {
        if (event.code === 'ArrowDown' || event.code === 'KeyS') {
          event.preventDefault();
          setFocusedRow((r) => Math.min(2, r + 1));
        } else if (event.code === 'ArrowUp' || event.code === 'KeyW') {
          event.preventDefault();
          setFocusedRow((r) => Math.max(0, r - 1));
        } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
          event.preventDefault();
          if (focusedRow === 0) {
            setFlavor((curr) => {
              const i = ICE_CREAM_FLAVORS.findIndex((f) => f.id === curr);
              return ICE_CREAM_FLAVORS[(i + 1) % ICE_CREAM_FLAVORS.length].id;
            });
          } else if (focusedRow === 1) {
            setTopping((curr) => {
              const i = ICE_CREAM_TOPPINGS.findIndex((t) => t.id === curr);
              return ICE_CREAM_TOPPINGS[(i + 1) % ICE_CREAM_TOPPINGS.length].id;
            });
          }
        } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
          event.preventDefault();
          if (focusedRow === 0) {
            setFlavor((curr) => {
              const i = ICE_CREAM_FLAVORS.findIndex((f) => f.id === curr);
              return ICE_CREAM_FLAVORS[(i - 1 + ICE_CREAM_FLAVORS.length) % ICE_CREAM_FLAVORS.length].id;
            });
          } else if (focusedRow === 1) {
            setTopping((curr) => {
              const i = ICE_CREAM_TOPPINGS.findIndex((t) => t.id === curr);
              return ICE_CREAM_TOPPINGS[(i - 1 + ICE_CREAM_TOPPINGS.length) % ICE_CREAM_TOPPINGS.length].id;
            });
          }
        } else if (event.code === 'Enter' || event.code === 'KeyE') {
          event.preventDefault();
          onConfirmIceCream({ flavor, topping });
        }
        return;
      }

      if (mode === 'cocoa') {
        if (event.code === 'ArrowDown' || event.code === 'KeyS') {
          event.preventDefault();
          setFocusedRow((r) => Math.min(2, r + 1));
        } else if (event.code === 'ArrowUp' || event.code === 'KeyW') {
          event.preventDefault();
          setFocusedRow((r) => Math.max(0, r - 1));
        } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
          event.preventDefault();
          if (focusedRow === 0) {
            setCocoaFlavor((curr) => {
              const i = COCOA_FLAVORS.findIndex((c) => c.id === curr);
              return COCOA_FLAVORS[(i + 1) % COCOA_FLAVORS.length].id;
            });
          } else if (focusedRow === 1) {
            setWithWaffle((w) => !w);
          }
        } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
          event.preventDefault();
          if (focusedRow === 0) {
            setCocoaFlavor((curr) => {
              const i = COCOA_FLAVORS.findIndex((c) => c.id === curr);
              return COCOA_FLAVORS[(i - 1 + COCOA_FLAVORS.length) % COCOA_FLAVORS.length].id;
            });
          } else if (focusedRow === 1) {
            setWithWaffle((w) => !w);
          }
        } else if (event.code === 'Enter' || event.code === 'KeyE') {
          event.preventDefault();
          onConfirmCocoa({ flavor: cocoaFlavor, withWaffle });
        }
        return;
      }

      // Bakery mode
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        event.preventDefault();
        setFocusedRow((r) => Math.min(1, r + 1));
      } else if (event.code === 'ArrowUp' || event.code === 'KeyW') {
        event.preventDefault();
        setFocusedRow((r) => Math.max(0, r - 1));
      } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
        event.preventDefault();
        setPastry((curr) => {
          const i = AUTUMN_PASTRIES.findIndex((p) => p.id === curr);
          return AUTUMN_PASTRIES[(i + 1) % AUTUMN_PASTRIES.length].id;
        });
      } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
        event.preventDefault();
        setPastry((curr) => {
          const i = AUTUMN_PASTRIES.findIndex((p) => p.id === curr);
          return AUTUMN_PASTRIES[(i - 1 + AUTUMN_PASTRIES.length) % AUTUMN_PASTRIES.length].id;
        });
      } else if (event.code === 'Enter' || event.code === 'KeyE') {
        event.preventDefault();
        onConfirmPastry(pastry);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    cocoaFlavor,
    flavor,
    focusedRow,
    mode,
    onClose,
    onConfirmCocoa,
    onConfirmFlower,
    onConfirmIceCream,
    onConfirmPastry,
    onDrawAnotherFlower,
    pastry,
    topping,
    withWaffle,
  ]);

  if (!mode) return null;

  const isIceCream = mode === 'ice_cream';
  const isFlowerCard = mode === 'flower_card';
  const isCocoa = mode === 'cocoa';
  const flowerMeta = pendingFlower
    ? (FLOWER_OPTIONS.find((f) => f.kind === pendingFlower.kind) ?? FLOWER_OPTIONS[0])
    : FLOWER_OPTIONS[0];
  const activeFlavorMeta = ICE_CREAM_FLAVORS.find((f) => f.id === flavor) ?? ICE_CREAM_FLAVORS[0];
  const activeToppingMeta = ICE_CREAM_TOPPINGS.find((t) => t.id === topping) ?? ICE_CREAM_TOPPINGS[0];
  const activePastryMeta = AUTUMN_PASTRIES.find((p) => p.id === pastry) ?? AUTUMN_PASTRIES[0];
  const activeCocoaMeta = COCOA_FLAVORS.find((c) => c.id === cocoaFlavor) ?? COCOA_FLAVORS[0];

  const style: CSSProperties = {
    ['--modal-accent' as string]: isFlowerCard
      ? '#d66b8c'
      : isIceCream
        ? '#2d936c'
        : isCocoa
          ? '#a83c3c'
          : '#c85c2d',
  };

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.card} style={style} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>
              {isFlowerCard
                ? 'Quầy hoa & Thiệp chữa lành'
                : isIceCream
                  ? 'Xe kem mát lạnh bên hồ'
                  : isCocoa
                    ? 'Xe Cacao Nóng & Bánh Quế'
                    : 'Tiệm bánh ngọt mùa thu'}
            </h2>
            <p className={styles.subtitle}>
              {isFlowerCard
                ? 'Một nhánh hoa tươi kèm lời chúc dịu dàng dành cho bạn'
                : isIceCream
                  ? 'Chọn 1 vị kem & 1 topping để mang theo khi dạo bộ'
                  : isCocoa
                    ? 'Giữ ấm đôi tay bằng ly cacao bốc khói giữa trời tuyết'
                    : 'Bánh được gói gọn trong túi giấy kraft nâu xinh xắn'}
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Đóng">
            ×
          </button>
        </div>

        {isFlowerCard ? (
          <>
            <div className={styles.postcard}>
              <FlowerIllustration kind={flowerMeta.kind} />
              <span className={styles.flowerName}>{flowerMeta.name}</span>
              <p className={styles.healingQuote}>“{pendingFlower?.message}”</p>
            </div>
            <div className={styles.cardActions}>
              <button type="button" className={styles.secondaryBtn} onClick={onDrawAnotherFlower}>
                Đổi nhánh khác
              </button>
              <button type="button" className={`${styles.confirmBtn} ${styles.flexGrow}`} onClick={onConfirmFlower}>
                Mang hoa đi dạo
              </button>
            </div>
            <div className={styles.kbdHint}>← / → đổi hoa · Enter / E nhận hoa · Esc đóng</div>
          </>
        ) : isIceCream ? (
          <>
            <div className={styles.previewBox}>
              <IceCreamPreview flavor={flavor} topping={topping} />
              <span className={styles.previewCaption}>
                Kem {activeFlavorMeta.label} · {activeToppingMeta.label}
              </span>
            </div>

            <div className={`${styles.sectionWrap} ${focusedRow === 0 ? styles.sectionFocused : ''}`}>
              <div className={styles.sectionLabel}>1. Chọn vị kem</div>
              <div className={styles.optionGrid}>
                {ICE_CREAM_FLAVORS.map((item) => {
                  const selected = flavor === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.optionBtn} ${selected ? styles.optionActive : ''} ${
                        focusedRow === 0 && selected ? styles.optionKeyboardFocus : ''
                      }`}
                      onClick={() => {
                        setFocusedRow(0);
                        setFlavor(item.id);
                      }}
                    >
                      <span className={styles.swatch} style={{ background: item.color }} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`${styles.sectionWrap} ${focusedRow === 1 ? styles.sectionFocused : ''}`}>
              <div className={styles.sectionLabel}>2. Chọn topping</div>
              <div className={styles.optionGrid}>
                {ICE_CREAM_TOPPINGS.map((item) => {
                  const selected = topping === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.optionBtn} ${selected ? styles.optionActive : ''} ${
                        focusedRow === 1 && selected ? styles.optionKeyboardFocus : ''
                      }`}
                      onClick={() => {
                        setFocusedRow(1);
                        setTopping(item.id);
                      }}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className={`${styles.confirmBtn} ${focusedRow === 2 ? styles.confirmFocused : ''}`}
              onClick={() => onConfirmIceCream({ flavor, topping })}
            >
              Nhận kem & đi dạo tiếp
            </button>
            <div className={styles.kbdHint}>↑↓ đổi hàng · ←→ chọn món · Enter / E xác nhận · Esc đóng</div>
          </>
        ) : isCocoa ? (
          <>
            <div className={styles.previewBox}>
              <CocoaPreview flavor={cocoaFlavor} withWaffle={withWaffle} />
              <span className={styles.previewCaption}>
                {activeCocoaMeta.label} {withWaffle ? '+ Bánh Quế Giòn' : ''}
              </span>
            </div>

            <div className={`${styles.sectionWrap} ${focusedRow === 0 ? styles.sectionFocused : ''}`}>
              <div className={styles.sectionLabel}>1. Chọn ly cacao nóng</div>
              <div className={styles.optionGrid}>
                {COCOA_FLAVORS.map((item) => {
                  const selected = cocoaFlavor === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.optionBtn} ${selected ? styles.optionActive : ''} ${
                        focusedRow === 0 && selected ? styles.optionKeyboardFocusWarm : ''
                      }`}
                      onClick={() => {
                        setFocusedRow(0);
                        setCocoaFlavor(item.id);
                      }}
                    >
                      <span className={styles.swatch} style={{ background: item.color }} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`${styles.sectionWrap} ${focusedRow === 1 ? styles.sectionFocused : ''}`}>
              <div className={styles.sectionLabel}>2. Gọi kèm bánh quế giòn?</div>
              <div className={styles.optionGrid} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <button
                  type="button"
                  className={`${styles.optionBtn} ${withWaffle ? styles.optionActive : ''} ${
                    focusedRow === 1 && withWaffle ? styles.optionKeyboardFocusWarm : ''
                  }`}
                  onClick={() => {
                    setFocusedRow(1);
                    setWithWaffle(true);
                  }}
                >
                  <span>Có bánh quế giòn</span>
                </button>
                <button
                  type="button"
                  className={`${styles.optionBtn} ${!withWaffle ? styles.optionActive : ''} ${
                    focusedRow === 1 && !withWaffle ? styles.optionKeyboardFocusWarm : ''
                  }`}
                  onClick={() => {
                    setFocusedRow(1);
                    setWithWaffle(false);
                  }}
                >
                  <span>Chỉ lấy ly cacao</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              className={`${styles.confirmBtn} ${focusedRow === 2 ? styles.confirmFocusedWarm : ''}`}
              onClick={() => onConfirmCocoa({ flavor: cocoaFlavor, withWaffle })}
            >
              Nhận cacao ấm & dạo tuyết tiếp
            </button>
            <div className={styles.kbdHint}>↑↓ đổi hàng · ←→ chọn món · Enter / E xác nhận · Esc đóng</div>
          </>
        ) : (
          <>
            <div className={styles.previewBox}>
              <BakeryBagPreview pastry={pastry} />
              <span className={styles.previewCaption}>
                {activePastryMeta.label} — {activePastryMeta.desc}
              </span>
            </div>

            <div className={`${styles.sectionWrap} ${focusedRow === 0 ? styles.sectionFocused : ''}`}>
              <div className={styles.sectionLabel}>Chọn loại bánh</div>
              <div className={styles.optionGrid}>
                {AUTUMN_PASTRIES.map((item) => {
                  const selected = pastry === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.optionBtn} ${selected ? styles.optionActive : ''} ${
                        focusedRow === 0 && selected ? styles.optionKeyboardFocusWarm : ''
                      }`}
                      onClick={() => {
                        setFocusedRow(0);
                        setPastry(item.id);
                      }}
                    >
                      <PastryIcon pastry={item.id} />
                      <span>{item.label.replace('Bánh ', '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className={`${styles.confirmBtn} ${focusedRow === 1 ? styles.confirmFocusedWarm : ''}`}
              onClick={() => onConfirmPastry(pastry)}
            >
              Lấy túi bánh & đi dạo tiếp
            </button>
            <div className={styles.kbdHint}>↑↓ đổi hàng · ←→ chọn bánh · Enter / E xác nhận · Esc đóng</div>
          </>
        )}
      </div>
    </div>
  );
}
