import type { CSSProperties } from 'react';
import { MEMORY_CATALOG, SEASONS, TIME_OF_DAY_META } from '../../constants/seasons';
import type { MemoryId, MemoryRecord } from '../../types/park';
import styles from './MemoryScrapbook.module.css';

interface MemoryScrapbookProps {
  isOpen: boolean;
  unlockedMemories: MemoryRecord[];
  onClose: () => void;
}

function MemoryIllustration({ id }: { id: MemoryId }) {
  switch (id) {
    case 'spring-cat':
      return (
        <svg width="78" height="58" viewBox="0 0 78 58" aria-hidden="true">
          <ellipse cx="39" cy="40" rx="22" ry="11" fill="#eda868" />
          <circle cx="28" cy="30" r="9" fill="#f0b074" />
          <path d="M21 25 L20 15 L28 22 Z M30 22 L37 15 L38 25 Z" fill="#e09450" />
          <path d="M56 14 C56 10 50 9 50 14 C50 17 56 21 56 21 C56 21 62 17 62 14 C62 9 56 10 56 14 Z" fill="#ef6b8c" />
        </svg>
      );
    case 'spring-flower':
      return (
        <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true">
          <line x1="32" y1="54" x2="32" y2="24" stroke="#689460" strokeWidth="3" />
          <circle cx="32" cy="20" r="10" fill="#f7a9c2" />
          <circle cx="32" cy="20" r="4" fill="#ffe08a" />
          <rect x="38" y="32" width="18" height="14" rx="2" fill="#fffaf5" stroke="#d66b8c" strokeWidth="1.2" />
        </svg>
      );
    case 'spring-painting':
      return (
        <svg width="68" height="58" viewBox="0 0 68 58" aria-hidden="true">
          <line x1="34" y1="8" x2="18" y2="54" stroke="#855b38" strokeWidth="3" strokeLinecap="round" />
          <line x1="34" y1="8" x2="50" y2="54" stroke="#754e2e" strokeWidth="3" strokeLinecap="round" />
          <rect x="14" y="12" width="40" height="30" rx="2" fill="#fbf6ed" stroke="#8a623f" strokeWidth="2.2" />
          <rect x="17" y="15" width="34" height="14" fill="#cfe4f8" />
          <rect x="17" y="29" width="34" height="10" fill="#a9d3ec" />
          <circle cx="27" cy="24" r="6" fill="#f29ab5" />
          <circle cx="43" cy="23" r="5.5" fill="#f9c2d3" />
        </svg>
      );
    case 'summer-ice_cream':
      return (
        <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true">
          <polygon points="18,28 40,28 29,54" fill="#d9a160" />
          <circle cx="29" cy="21" r="11" fill="#f7a8be" />
          <circle cx="26" cy="18" r="2" fill="#ffe680" />
          <circle cx="33" cy="20" r="2" fill="#53b3cb" />
        </svg>
      );
    case 'summer-fishing':
      return (
        <svg width="78" height="58" viewBox="0 0 78 58" aria-hidden="true">
          <rect x="0" y="32" width="78" height="26" fill="#7dc4d8" />
          <path d="M12 36 Q38 14 60 8" fill="none" stroke="#855a34" strokeWidth="2.6" />
          <line x1="60" y1="8" x2="58" y2="38" stroke="#fff" strokeWidth="1.2" />
          <circle cx="58" cy="39" r="3.6" fill="#eb5d52" />
        </svg>
      );
    case 'summer-gazebo':
      return (
        <svg width="78" height="58" viewBox="0 0 78 58" aria-hidden="true">
          <polygon points="8,24 39,6 70,24" fill="#7c5638" />
          <rect x="16" y="24" width="6" height="28" fill="#6b482d" />
          <rect x="56" y="24" width="6" height="28" fill="#6b482d" />
          <circle cx="39" cy="24" r="5" fill="#ffe6a3" />
        </svg>
      );
    case 'autumn-bakery':
      return (
        <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true">
          <path d="M22 22 Q32 8 42 22" fill="none" stroke="#855b38" strokeWidth="2.4" />
          <polygon points="14,22 50,22 54,54 10,54" fill="#c99d6e" stroke="#8c6239" strokeWidth="1.5" />
          <circle cx="32" cy="38" r="6" fill="#fff4e3" />
        </svg>
      );
    case 'autumn-kite':
      return (
        <svg width="74" height="58" viewBox="0 0 74 58" aria-hidden="true">
          <line x1="16" y1="54" x2="46" y2="22" stroke="#fff" strokeWidth="1.4" />
          <polygon points="46,8 62,22 46,36 30,22" fill="#e87e42" stroke="#fff4e3" strokeWidth="1.5" />
          <path d="M46 36 Q38 46 46 54" fill="none" stroke="#ffd280" strokeWidth="2" />
        </svg>
      );
    case 'autumn-phone':
      return (
        <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true">
          <rect x="16" y="10" width="26" height="44" rx="2" fill="rgba(255,226,142,0.55)" stroke="#8f2f2d" strokeWidth="3.2" />
          <path d="M14 10 Q29 2 44 10 Z" fill="#8f2f2d" />
          <line x1="29" y1="10" x2="29" y2="54" stroke="#8f2f2d" strokeWidth="1.6" />
          <line x1="16" y1="28" x2="42" y2="28" stroke="#8f2f2d" strokeWidth="1.6" />
        </svg>
      );
    case 'winter-snowman':
      return (
        <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true">
          <circle cx="32" cy="41" r="12" fill="#f5faff" stroke="#c8d8e8" strokeWidth="1.4" />
          <circle cx="32" cy="23" r="9" fill="#fbfdff" stroke="#c8d8e8" strokeWidth="1.4" />
          <path d="M23 30 Q32 34 41 30" stroke="#c93e44" strokeWidth="3.5" fill="none" />
          <polygon points="32,22 42,24 32,26" fill="#e67e36" />
        </svg>
      );
    case 'winter-cocoa':
      return (
        <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true">
          <rect x="20" y="24" width="24" height="24" rx="6" fill="#c94b4b" stroke="#8f3030" strokeWidth="1.5" />
          <path d="M44 29 Q52 29 50 38 Q48 42 43 41" fill="none" stroke="#c94b4b" strokeWidth="3" />
          <ellipse cx="32" cy="26" rx="10" ry="3.2" fill="#6b3e28" />
          <circle cx="28" cy="24" r="2.8" fill="#fffaf2" />
          <circle cx="35" cy="24" r="2.5" fill="#fffaf2" />
          <path d="M27 18 Q25 12 29 7 M35 16 Q37 10 33 5" fill="none" stroke="#9eb0c2" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'winter-bonfire':
      return (
        <svg width="68" height="58" viewBox="0 0 68 58" aria-hidden="true">
          <rect x="18" y="42" width="32" height="6" rx="3" fill="#5e3b22" transform="rotate(-10 34 45)" />
          <rect x="18" y="42" width="32" height="6" rx="3" fill="#4f301b" transform="rotate(10 34 45)" />
          <path d="M34 10 Q48 28 44 45 Q34 50 24 45 Q20 28 34 10 Z" fill="#eb6123" />
          <path d="M34 20 Q42 32 40 44 Q34 48 28 44 Q26 32 34 20 Z" fill="#f7a02e" />
          <path d="M34 30 Q39 38 37 44 Q34 46 31 44 Q29 38 34 30 Z" fill="#fff1a6" />
          <ellipse cx="34" cy="49" rx="18" ry="4" fill="#6f7c8a" />
        </svg>
      );
  }
}

export function MemoryScrapbook({ isOpen, unlockedMemories, onClose }: MemoryScrapbookProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="Nhật ký kỷ niệm 4 mùa">
      <div className={styles.album} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Nhật ký Kỷ niệm 4 Mùa</h2>
            <p className={styles.subtitle}>
              Đã lưu lại {unlockedMemories.length}/{MEMORY_CATALOG.length} khoảnh khắc dịu dàng trong công viên
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Đóng nhật ký">
            ×
          </button>
        </div>

        <div className={styles.grid}>
          {MEMORY_CATALOG.map((item, idx) => {
            const record = unlockedMemories.find((m) => m.id === item.id);
            const tilt = ((idx % 2 === 0 ? -1 : 1) * (1.2 + (idx % 3) * 0.6));
            const style: CSSProperties = { ['--tilt' as string]: `${tilt}deg` };
            return (
              <div
                key={item.id}
                className={`${styles.polaroid} ${record ? '' : styles.polaroidLocked}`}
                style={style}
              >
                <span className={styles.tape} style={{ background: item.accent }} />
                <div className={`${styles.frame} ${record ? '' : styles.frameLocked}`}>
                  {record ? <MemoryIllustration id={item.id} /> : '?'}
                </div>
                <div className={styles.meta}>
                  <span className={styles.cardTitle}>
                    {record ? item.title : SEASONS[item.season].name}
                  </span>
                  {record && (
                    <span className={styles.cardTime}>
                      {SEASONS[item.season].shortName} · {TIME_OF_DAY_META[record.timeOfDay].shortLabel}
                    </span>
                  )}
                  <span className={styles.cardLine}>
                    {record ? item.diaryLine : item.hint}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.kbdHint}>Nhấn J hoặc Esc để đóng album</div>
      </div>
    </div>
  );
}
