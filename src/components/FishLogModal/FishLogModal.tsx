import { FISHING_CATCHES } from '../../constants/seasons';
import type { CatchId } from '../../types/park';
import styles from './FishLogModal.module.css';

interface FishLogModalProps {
  isOpen: boolean;
  caughtTypes: CatchId[];
  onClose: () => void;
}

const LEFT_IDS: CatchId[] = ['carp', 'minnow', 'turtle'];
const RIGHT_IDS: CatchId[] = ['starfish', 'boot'];

function MiniCatchSvg({ id }: { id: CatchId }) {
  if (id === 'carp') {
    return (
      <svg width="56" height="32" viewBox="0 0 78 44" aria-hidden="true">
        <polygon points="18,22 2,8 2,36" fill="#e69e4a" />
        <ellipse cx="42" cy="22" rx="26" ry="14" fill="#f7c865" stroke="#c98532" strokeWidth="1.5" />
        <circle cx="56" cy="18" r="2.6" fill="#2e221b" />
      </svg>
    );
  }
  if (id === 'minnow') {
    return (
      <svg width="54" height="28" viewBox="0 0 74 38" aria-hidden="true">
        <polygon points="16,19 4,9 4,29" fill="#5da9a2" />
        <ellipse cx="38" cy="19" rx="22" ry="9.5" fill="#8ad4ce" stroke="#478782" strokeWidth="1.4" />
        <circle cx="51" cy="16.5" r="2.2" fill="#243036" />
      </svg>
    );
  }
  if (id === 'turtle') {
    return (
      <svg width="52" height="34" viewBox="0 0 72 48" aria-hidden="true">
        <ellipse cx="18" cy="36" rx="7" ry="4" fill="#6d9c61" />
        <ellipse cx="44" cy="36" rx="7" ry="4" fill="#6d9c61" />
        <circle cx="56" cy="26" r="8" fill="#77ab6a" />
        <path d="M12 30 Q30 6 50 30 Z" fill="#4f7c46" stroke="#34572d" strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === 'starfish') {
    return (
      <svg width="42" height="40" viewBox="0 0 64 60" aria-hidden="true">
        <polygon
          points="32,4 39,22 58,22 43,34 48,54 32,42 16,54 21,34 6,22 25,22"
          fill="#f28c79"
          stroke="#c96151"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="42" height="38" viewBox="0 0 64 58" aria-hidden="true">
      <path d="M18 8 H36 V34 L52 38 Q58 40 56 48 H16 V8 Z" fill="#6c5a4e" stroke="#45372f" strokeWidth="2" />
      <rect x="18" y="8" width="18" height="7" fill="#8d786a" />
    </svg>
  );
}

function CatchEntry({ id, caught }: { id: CatchId; caught: boolean }) {
  const info = FISHING_CATCHES[id];
  return (
    <div className={`${styles.entryCard} ${caught ? '' : styles.entryLocked}`}>
      <div className={styles.thumb}>
        <div className={caught ? '' : styles.silhouette}>
          <MiniCatchSvg id={id} />
        </div>
        {!caught && <span className={styles.qMark}>?</span>}
      </div>
      <div className={styles.entryBody}>
        <span className={styles.entryName}>{caught ? info.name : 'Chưa khám phá'}</span>
        <span className={styles.entryNote}>{caught ? info.note : info.hint}</span>
      </div>
    </div>
  );
}

export function FishLogModal({ isOpen, caughtTypes, onClose }: FishLogModalProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="Sổ tay bộ sưu tập cá">
      <div className={styles.bookShell} onClick={(e) => e.stopPropagation()}>
        <div className={styles.bookPages}>
          <div className={styles.pageLeft}>
            <div className={styles.header}>
              <div>
                <h2 className={styles.title}>Sổ tay Câu cá</h2>
                <p className={styles.subtitle}>Đã sưu tầm {caughtTypes.length}/5 loài bên hồ</p>
              </div>
            </div>
            {LEFT_IDS.map((id) => (
              <CatchEntry key={id} id={id} caught={caughtTypes.includes(id)} />
            ))}
          </div>

          <div className={styles.pageRight}>
            <div className={styles.header}>
              <div>
                <h2 className={styles.title}>Báu vật lòng hồ</h2>
                <p className={styles.subtitle}>Mỗi sinh vật đều được thả lại về sông</p>
              </div>
              <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Đóng sổ tay">
                ×
              </button>
            </div>
            {RIGHT_IDS.map((id) => (
              <CatchEntry key={id} id={id} caught={caughtTypes.includes(id)} />
            ))}
            <div className={styles.footerNote}>
              Nhấn B hoặc Esc để đóng sổ tay
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
