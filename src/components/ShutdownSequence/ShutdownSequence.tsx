import {useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {RotateCcw} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface ShutdownSequenceProps {
  lang: LangCode;
  onRestart: () => void;
}

export function ShutdownSequence({lang, onRestart}: ShutdownSequenceProps) {
  const [visibleLines, setVisibleLines] = useState(1);
  const [finalStage, setFinalStage] = useState(false);

  const total = BIRTHDAY_CONFIG.shutdownMessages.length;

  useEffect(() => {
    soundEngine.playShutdown();
  }, []);

  useEffect(() => {
    if (visibleLines < total) {
      const timer = window.setTimeout(() => {
        setVisibleLines((prev) => prev + 1);
      }, 380);
      return () => window.clearTimeout(timer);
    }

    const fadeTimer = window.setTimeout(() => {
      setFinalStage(true);
    }, 750);

    return () => window.clearTimeout(fadeTimer);
  }, [visibleLines, total]);

  return (
    <section
      aria-label="Goodbye Screen"
      className="flex min-h-screen w-full flex-col items-center justify-center bg-[#151E2C] px-6 py-12 text-center text-[#F8FAFC]"
    >
      {!finalStage ? (
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#1D283A] p-6 text-left sm:p-8">
          <p className="mb-4 text-xs font-semibold tracking-wider text-[#7DD3FC]">
            {lang === 'bn' ? 'পার্টি গোছানো হচ্ছে...' : 'WRAPPING UP THE PARTY...'}
          </p>
          <div className="space-y-2.5 text-xs sm:text-sm">
            {BIRTHDAY_CONFIG.shutdownMessages.slice(0, visibleLines).map((line) => (
              <motion.div
                key={line.en}
                initial={{opacity: 0, x: -6}}
                animate={{opacity: 1, x: 0}}
                className="text-[#E2E8F0]"
              >
                <span className="mr-2 text-[#7DD3FC]">•</span>
                {line[lang]}
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
          className="max-w-xl"
        >
          <p className="text-xs font-medium tracking-widest text-[#94A3B8]">
            {lang === 'bn' ? 'সব শেষ, এবার ট্রিট দাও!' : 'ALL DONE — NOW WHERE IS THE TREAT?'}
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl text-balance">
            {BIRTHDAY_CONFIG.birthdayProtocol.shutdownMessage[lang]}
          </h1>
          <p className="mt-4 text-sm text-[#CBD5E1] sm:text-base">
            {BIRTHDAY_CONFIG.birthdayProtocol.shutdownSubtext[lang]}
          </p>

          <div className="mt-10 border-t border-white/15 pt-8">
            <p className="font-display text-base font-semibold text-[#7DD3FC]">
              {BIRTHDAY_CONFIG.developer.signature[lang]}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {BIRTHDAY_CONFIG.developer.tagline[lang]}
            </p>

            <button
              type="button"
              onClick={onRestart}
              className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'bn' ? 'আবার দেখুন' : 'Play Again'}</span>
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
