import {motion} from 'motion/react';
import {AlertTriangle, X} from 'lucide-react';
import {LangCode, SystemPopupTemplate} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface SystemErrorPopupProps {
  lang: LangCode;
  popup: SystemPopupTemplate | null;
  onDismiss: () => void;
}

export function SystemErrorPopup({lang, popup, onDismiss}: SystemErrorPopupProps) {
  if (!popup) return null;

  const handleDismiss = () => {
    soundEngine.playButtonTap();
    onDismiss();
  };

  return (
    <motion.div
      role="alertdialog"
      aria-labelledby="sys-popup-title"
      aria-describedby="sys-popup-desc"
      initial={{opacity: 0, y: 12, scale: 0.97}}
      animate={{opacity: 1, y: 0, scale: 1}}
      className="surface-card fixed bottom-16 left-4 z-50 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl p-5 shadow-xl sm:left-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
          <span className="text-[11px] font-semibold tracking-wider text-[#B45309]">
            {popup.severity[lang]}
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close alert"
          className="text-[var(--theme-secondary)] hover:text-[var(--theme-text)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h3
        id="sys-popup-title"
        className="mt-2.5 font-display text-base font-bold text-[var(--theme-primary)]"
      >
        {popup.title[lang]}
      </h3>
      <p id="sys-popup-desc" className="mt-1.5 text-xs leading-relaxed text-[var(--theme-secondary)]">
        {popup.message[lang]}
      </p>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg bg-[var(--theme-primary)] px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap"
        >
          {popup.actionLabel[lang]}
        </button>
      </div>
    </motion.div>
  );
}
