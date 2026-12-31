import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { BOOK_QUOTES, PHONE_MESSAGES } from '../../constants/seasons';
import type { TimeOfDay } from '../../types/park';
import styles from './PhoneBoothView.module.css';

interface PhoneBoothViewProps {
  timeOfDay: TimeOfDay;
  phoneMessageIndex: number | null;
  bookQuoteIndex: number | null;
  onDial: () => void;
  onRotaryTick: (digit: number) => void;
  onRing: () => void;
  onOpenBook: () => void;
  onPrevBook: () => void;
  onCloseBook: () => void;
}

const BOOK_COLORS = [
  { color: '#c95c3c', w: 18, h: 58 },
  { color: '#d99e46', w: 16, h: 48 },
  { color: '#5b8266', w: 20, h: 64 },
  { color: '#6b7aa1', w: 15, h: 52 },
  { color: '#a84a54', w: 17, h: 60 },
];

// Rotary dial geometry: finger stop sits at +35 deg (4 o'clock)
const DIAL_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as const;
const STOP_DEG = 35;

function getDigitRestAngle(digit: number): number {
  const idx = DIAL_DIGITS.indexOf(digit as (typeof DIAL_DIGITS)[number]);
  return -30 - idx * 29;
}

function getDigitMaxSpin(digit: number): number {
  return STOP_DEG - getDigitRestAngle(digit);
}

function getPointerDeg(clientX: number, clientY: number, el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
}

export function PhoneBoothView({
  timeOfDay,
  phoneMessageIndex,
  bookQuoteIndex,
  onDial,
  onRotaryTick,
  onRing,
  onOpenBook,
  onPrevBook,
  onCloseBook,
}: PhoneBoothViewProps) {
  const [flipState, setFlipState] = useState<{ key: number; dir: 'next' | 'prev' } | null>(null);
  const [dialedDigits, setDialedDigits] = useState<string>('');
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [wheelMode, setWheelMode] = useState<'idle' | 'drag' | 'forward' | 'snap'>('idle');
  const [isHandsetOffHook, setIsHandsetOffHook] = useState<boolean>(false);
  const [isRinging, setIsRinging] = useState<boolean>(false);

  const dialPlateRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    digit: number;
    startDeg: number;
    maxSpin: number;
    currentSpin: number;
    moved: boolean;
  } | null>(null);
  const busyRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerCall = useCallback(() => {
    setIsHandsetOffHook(true);
    setIsRinging(true);
    onRing();
    const t = window.setTimeout(() => {
      setIsRinging(false);
      onDial();
    }, 950);
    timersRef.current.push(t);
  }, [onDial, onRing]);

  const commitDigit = useCallback(
    (digit: number) => {
      setIsHandsetOffHook(true);
      onRotaryTick(digit);
      setDialedDigits((prev) => {
        const next = prev.length >= 6 ? String(digit) : prev + String(digit);
        if (next.length === 4) {
          const t = window.setTimeout(() => {
            triggerCall();
          }, 380);
          timersRef.current.push(t);
        }
        return next;
      });
    },
    [onRotaryTick, triggerCall],
  );

  // Quick-click or keyboard 0-9 auto-spins wheel clockwise to finger stop then snaps back!
  const spinDigitAutomatically = useCallback(
    (digit: number) => {
      if (busyRef.current) return;
      busyRef.current = true;
      const targetSpin = getDigitMaxSpin(digit);
      setWheelMode('forward');
      setWheelAngle(targetSpin);

      const t1 = window.setTimeout(() => {
        setWheelMode('snap');
        setWheelAngle(0);
        commitDigit(digit);

        const t2 = window.setTimeout(() => {
          setWheelMode('idle');
          busyRef.current = false;
        }, 420);
        timersRef.current.push(t2);
      }, 250);
      timersRef.current.push(t1);
    },
    [commitDigit],
  );

  const handleHolePointerDown = (digit: number, e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (busyRef.current || !dialPlateRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const startDeg = getPointerDeg(e.clientX, e.clientY, dialPlateRef.current);
    dragRef.current = {
      digit,
      startDeg,
      maxSpin: getDigitMaxSpin(digit),
      currentSpin: 0,
      moved: false,
    };
    setWheelMode('drag');
  };

  const handleHolePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || !dialPlateRef.current) return;
    const nowDeg = getPointerDeg(e.clientX, e.clientY, dialPlateRef.current);
    let delta = nowDeg - drag.startDeg;
    if (delta < -180) delta += 360;
    if (delta > 180) delta -= 360;
    const clamped = Math.max(0, Math.min(drag.maxSpin, delta));
    if (clamped > 8) drag.moved = true;
    drag.currentSpin = clamped;
    setWheelAngle(clamped);
  };

  const handleHolePointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;

    if (!drag.moved) {
      // Quick tap / click -> run convenient auto-spin!
      spinDigitAutomatically(drag.digit);
      return;
    }

    const reachedThreshold = drag.currentSpin >= drag.maxSpin * 0.52;
    setWheelMode('snap');
    setWheelAngle(0);
    if (reachedThreshold) {
      commitDigit(drag.digit);
    }
    const t = window.setTimeout(() => setWheelMode('idle'), 480);
    timersRef.current.push(t);
  };

  const handleToggleHandset = () => {
    if (isHandsetOffHook) {
      setIsHandsetOffHook(false);
      setIsRinging(false);
      setDialedDigits('');
    } else {
      triggerCall();
    }
  };

  const handleNextPage = useCallback(() => {
    setFlipState((prev) => ({ key: (prev?.key ?? 0) + 1, dir: 'next' }));
    onOpenBook();
  }, [onOpenBook]);

  const handlePrevPage = useCallback(() => {
    setFlipState((prev) => ({ key: (prev?.key ?? 0) + 1, dir: 'prev' }));
    onPrevBook();
  }, [onPrevBook]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (bookQuoteIndex !== null) {
        if (event.code === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onCloseBook();
          return;
        }
        if (event.code === 'ArrowRight' || event.code === 'KeyD') {
          event.preventDefault();
          event.stopPropagation();
          handleNextPage();
          return;
        }
        if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
          event.preventDefault();
          event.stopPropagation();
          handlePrevPage();
          return;
        }
        return;
      }

      if (event.repeat) return;
      // Typing digits 0-9 spins the rotary dial smoothly!
      if (/^Digit[0-9]$/.test(event.code)) {
        event.preventDefault();
        const digit = Number(event.code.replace('Digit', ''));
        spinDigitAutomatically(digit);
      } else if (event.code === 'Enter') {
        event.preventDefault();
        triggerCall();
      } else if (event.code === 'KeyR') {
        event.preventDefault();
        handleNextPage();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [bookQuoteIndex, handleNextPage, handlePrevPage, onCloseBook, spinDigitAutomatically, triggerCall]);

  const outsideClass =
    timeOfDay === 'night'
      ? `${styles.outsideAutumn} ${styles.outsideNight}`
      : timeOfDay === 'sunset'
        ? `${styles.outsideAutumn} ${styles.outsideSunset}`
        : styles.outsideAutumn;

  const currentPhoneMsg =
    phoneMessageIndex !== null ? PHONE_MESSAGES[phoneMessageIndex % PHONE_MESSAGES.length] : null;
  const currentQuote =
    bookQuoteIndex !== null ? BOOK_QUOTES[bookQuoteIndex % BOOK_QUOTES.length] : null;

  const displayText = isRinging
    ? 'ĐANG GỌI...'
    : dialedDigits
      ? dialedDigits.length > 3
        ? `${dialedDigits.slice(0, 3)} - ${dialedDigits.slice(3)}`
        : dialedDigits
      : '090 - •••';

  const wheelClass =
    wheelMode === 'snap'
      ? `${styles.dialWheel} ${styles.dialWheelSnap}`
      : wheelMode === 'forward'
        ? `${styles.dialWheel} ${styles.dialWheelSpinForward}`
        : styles.dialWheel;

  return (
    <div className={styles.boothOverlay} role="region" aria-label="Bên trong bốt điện thoại cổ điển mùa thu">
      {/* Autumn park visible outside clear glass panes */}
      <div className={outsideClass}>
        <svg className={styles.outsideTrees} viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 260 V130 Q140 30 280 120 Q440 16 620 112 Q780 28 960 120 Q1100 40 1200 126 V260 Z" fill={timeOfDay === 'night' ? '#3a3442' : '#c96f32'} />
          <path d="M0 260 V168 Q180 86 380 162 Q580 78 780 156 Q990 92 1200 164 V260 Z" fill={timeOfDay === 'night' ? '#2c2734' : '#a84724'} />
        </svg>
        <div className={styles.outsidePath} />

        {[12, 24, 38, 52, 64, 78, 88].map((leftPct, i) => (
          <span
            key={leftPct}
            className={styles.fallingLeaf}
            style={{
              left: `${leftPct}%`,
              background: i % 2 === 0 ? '#e67e36' : '#f0b14b',
              animationDelay: `${i * 0.85}s`,
            }}
          />
        ))}
      </div>

      <div className={styles.pendantGlow} aria-hidden="true" />

      <div className={styles.glassFrame} aria-hidden="true">
        <div className={styles.frameWood} style={{ gridColumn: '1 / -1' }} />
        <div className={styles.frameWood} />
        <div style={{ position: 'relative' }}>
          <div className={styles.glassMullionV} />
          <div className={styles.glassMullionH} />
        </div>
        <div className={styles.frameWood} />
        <div className={styles.frameWood} style={{ gridColumn: '1 / -1' }} />
      </div>

      {/* Interactive Interior: Vintage Rotary Telephone (LEFT) & Mini Bookshelf (RIGHT) */}
      <div className={styles.interiorProps}>
        <div className={styles.phoneUnit}>
          <div className={styles.rotaryStage}>
            {/* Coiled vintage spring telephone cord */}
            <svg className={styles.cordSvg} width="44" height="128" viewBox="0 0 44 128" aria-hidden="true">
              <path
                d="M20 4 C4 12, 4 22, 22 26 C4 30, 4 40, 22 44 C4 48, 4 58, 22 62 C4 66, 4 76, 22 80 C4 84, 4 94, 24 98 C30 100, 36 106, 38 118"
                fill="none"
                stroke="#4d1416"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </svg>

            {/* Clickable Lifting Handset */}
            <button
              type="button"
              className={`${styles.handsetButton} ${isHandsetOffHook ? styles.handsetLifted : ''} ${
                isRinging ? styles.handsetRinging : ''
              }`}
              onClick={handleToggleHandset}
              aria-label={isHandsetOffHook ? 'Đặt ống nghe xuống' : 'Nhấc ống nghe'}
            >
              <svg width="194" height="50" viewBox="0 0 194 50">
                <path
                  d="M12 38 Q10 10 46 8 H148 Q184 10 182 38 L152 40 Q144 26 126 24 H68 Q50 26 42 40 Z"
                  fill="#8c2629"
                  stroke="#571517"
                  strokeWidth="2"
                />
                {/* Glossy bakelite highlight */}
                <path d="M44 13 H150" stroke="rgba(255,214,196,0.38)" strokeWidth="3" strokeLinecap="round" />
                {/* Speaker & mic caps */}
                <rect x="14" y="34" width="28" height="8" rx="4" fill="#d4af70" />
                <rect x="152" y="34" width="28" height="8" rx="4" fill="#d4af70" />
              </svg>
            </button>

            {/* Plump Vintage Rotary Body */}
            <div className={styles.phoneBody}>
              <div className={styles.cradleProngs} aria-hidden="true">
                <span className={styles.cradleProng} />
                <span className={styles.cradleProng} />
              </div>

              {/* Paper / LED number display */}
              <div className={styles.numberDisplay}>{displayText}</div>

              {/* Interactive Rotary Dial (drag clockwise OR tap any hole OR type 0-9!) */}
              <div ref={dialPlateRef} className={styles.dialPlateWrap}>
                {/* Static cream number plate underneath */}
                <div className={styles.dialNumbersStatic} aria-hidden="true">
                  {DIAL_DIGITS.map((digit) => {
                    const rad = (getDigitRestAngle(digit) * Math.PI) / 180;
                    const x = 50 + Math.cos(rad) * 38;
                    const y = 50 + Math.sin(rad) * 38;
                    return (
                      <span
                        key={digit}
                        className={styles.dialStaticDigit}
                        style={{ left: `${x}%`, top: `${y}%` }}
                      >
                        {digit}
                      </span>
                    );
                  })}
                </div>

                {/* Spinning clear acrylic wheel with draggable holes */}
                <div
                  className={wheelClass}
                  style={{ transform: `rotate(${wheelAngle}deg)` }}
                >
                  {DIAL_DIGITS.map((digit) => {
                    const rad = (getDigitRestAngle(digit) * Math.PI) / 180;
                    const x = 50 + Math.cos(rad) * 38;
                    const y = 50 + Math.sin(rad) * 38;
                    return (
                      <button
                        key={digit}
                        type="button"
                        className={styles.dialHoleBtn}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        aria-label={`Quay số ${digit}`}
                        onPointerDown={(e) => handleHolePointerDown(digit, e)}
                        onPointerMove={handleHolePointerMove}
                        onPointerUp={handleHolePointerUp}
                        onPointerCancel={handleHolePointerUp}
                      />
                    );
                  })}
                </div>

                {/* Brass finger stop */}
                <span className={styles.fingerStop} aria-hidden="true" />

                {/* Center vintage label */}
                <div className={styles.dialCenterCap} aria-hidden="true">
                  AUTUMN
                </div>
              </div>
            </div>
          </div>

          <div className={styles.phoneActionRow}>
            <button type="button" className={styles.phoneCallBtn} onClick={triggerCall}>
              {isRinging ? 'Reng reng...' : 'Gọi ngay'}
            </button>
            <button
              type="button"
              className={styles.phoneMiniBtn}
              onClick={() => {
                setDialedDigits('');
                setIsHandsetOffHook(false);
                setIsRinging(false);
              }}
            >
              Xóa
            </button>
          </div>
        </div>

        {/* Cozy Mini Public Bookshelf on right */}
        <div className={styles.bookShelf}>
          <div className={styles.bookSpines}>
            {BOOK_COLORS.map((book, idx) => (
              <button
                key={idx}
                type="button"
                className={styles.bookSpine}
                style={{ background: book.color, width: `${book.w}px`, height: `${book.h}px` }}
                onClick={handleNextPage}
                aria-label="Đọc sách chia sẻ"
              />
            ))}
          </div>
          <button type="button" className={styles.actionBtn} onClick={handleNextPage}>
            Đọc sách mini
          </button>
        </div>
      </div>

      {/* Warm voicemail subtitle after ringing */}
      {currentPhoneMsg && !currentQuote && (
        <div key={phoneMessageIndex} className={styles.voiceSubtitle} role="status" aria-live="polite">
          ☎ “{currentPhoneMsg}”
        </div>
      )}

      {/* Vintage Aged-Paper Open Book with 3D Page Flip animation! */}
      {currentQuote && bookQuoteIndex !== null && (
        <div
          className={styles.bookBackdrop}
          onClick={onCloseBook}
          role="dialog"
          aria-modal="true"
          aria-label="Trang sách mùa thu"
        >
          <div className={styles.bookStage} onClick={(e) => e.stopPropagation()}>
            <article className={styles.agedPage}>
              <span className={styles.bookmarkRibbon} aria-hidden="true" />

              {flipState && (
                <>
                  <span key={`shade-${flipState.key}`} className={styles.pageShadowSweep} aria-hidden="true" />
                  <span
                    key={`leaf-${flipState.key}`}
                    className={`${styles.flipLeaf} ${
                      flipState.dir === 'next' ? styles.flipNext : styles.flipPrev
                    }`}
                    aria-hidden="true"
                  />
                </>
              )}

              <svg className={styles.pressedLeaf} width="54" height="54" viewBox="0 0 64 64" aria-hidden="true">
                <path
                  d="M32 6 L37 22 L54 18 L43 32 L52 44 L36 41 L32 58 L28 41 L12 44 L21 32 L10 18 L27 22 Z"
                  fill="#b55d2f"
                  stroke="#7c3a1b"
                  strokeWidth="1.5"
                />
                <line x1="32" y1="22" x2="32" y2="56" stroke="#7c3a1b" strokeWidth="1.4" />
              </svg>

              <div className={styles.bookContent}>
                <h3 className={styles.quoteTitle}>{currentQuote.title}</h3>
                <span className={styles.quoteAuthor}>— {currentQuote.author}</span>
                <span className={styles.quoteRule} aria-hidden="true" />
                <p className={styles.quoteText}>“{currentQuote.text}”</p>
              </div>

              <footer className={styles.pageFooter}>
                <button type="button" className={styles.pageNavBtn} onClick={handlePrevPage}>
                  ← Trang trước
                </button>
                <span className={styles.pageNumber}>
                  — Trang {(bookQuoteIndex % BOOK_QUOTES.length) + 1} / {BOOK_QUOTES.length} —
                </span>
                <button type="button" className={styles.pageNavBtn} onClick={handleNextPage}>
                  Trang tiếp →
                </button>
              </footer>
            </article>
          </div>

          <button type="button" className={styles.closeBookBtn} onClick={onCloseBook}>
            Gấp sách lại (Esc)
          </button>
        </div>
      )}
    </div>
  );
}
