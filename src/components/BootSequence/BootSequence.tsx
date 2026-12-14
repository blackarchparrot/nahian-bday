import {useCallback, useEffect, useRef, useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  FastForward,
  Power,
  ShieldAlert,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface BootSequenceProps {
  lang: LangCode;
  onToggleLang: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

type LineTone = 'green' | 'white' | 'cyan' | 'yellow' | 'red' | 'dim';

interface RenderedLine {
  id: number;
  text: string;
  tone: LineTone;
}

const SLEEP_SCALE = 1;

export function BootSequence({
  lang,
  onToggleLang,
  muted,
  onToggleMute,
  onComplete,
  onSkip,
}: BootSequenceProps) {
  const [started, setStarted] = useState(false);
  const [lines, setLines] = useState<RenderedLine[]>([]);
  const [stageText, setStageText] = useState('WAITING FOR SYSTEM INITIALIZATION...');
  const [progressLabel, setProgressLabel] = useState('SYSTEM STANDBY');
  const [progress, setProgress] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [showWarningPopup, setShowWarningPopup] = useState(false);

  const terminalRef = useRef<HTMLDivElement | null>(null);
  const cancelledRef = useRef(false);
  const lineIdRef = useRef(0);

  const inErrorPhase =
    stageText.includes('INTERRUPT') || stageText.includes('OVERRIDE') || showWarningPopup;

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      soundEngine.stopBootAmbience();
    };
  }, []);

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms * SLEEP_SCALE);
    });

  const triggerFlash = () => {
    setFlashActive(true);
    window.setTimeout(() => {
      if (!cancelledRef.current) setFlashActive(false);
    }, 65);
  };

  const triggerGlitch = () => {
    setGlitchActive(true);
    window.setTimeout(() => {
      if (!cancelledRef.current) setGlitchActive(false);
    }, 180);
  };

  const appendLine = (text: string, tone: LineTone = 'green') => {
    if (cancelledRef.current) return;
    lineIdRef.current += 1;
    const id = lineIdRef.current;
    setLines((prev) => [...prev.slice(-60), {id, text, tone}]);
  };

  const typeCommand = async (cmdText: string) => {
    if (cancelledRef.current) return;
    lineIdRef.current += 1;
    const id = lineIdRef.current;
    setLines((prev) => [...prev.slice(-60), {id, text: '', tone: 'yellow'}]);

    let current = '';
    for (const ch of cmdText) {
      if (cancelledRef.current) return;
      current += ch;
      if (ch !== ' ') soundEngine.playKeyClick();
      const snapshot = current;
      setLines((prev) => prev.map((l) => (l.id === id ? {...l, text: snapshot} : l)));
      await sleep(9);
    }
  };

  const runStage = async (
    name: string,
    items: [string, LineTone?][],
    startPct: number,
    endPct: number,
    delayMs = 42,
  ) => {
    if (cancelledRef.current) return;
    setStageText(name);
    setProgressLabel('INITIALIZING');
    setProgress(startPct);

    for (let i = 0; i < items.length; i++) {
      if (cancelledRef.current) return;
      const [text, tone = 'green'] = items[i];
      appendLine(text, tone);

      if (text.includes('[ OK ]') || text.includes('[PASS]')) {
        soundEngine.playHardwareOk();
      } else if (text.includes('[FAIL]') || text.includes('[ERR!]') || text.includes('[WARN]')) {
        soundEngine.playWarningInterrupt();
      } else {
        soundEngine.playTerminalTick(i);
      }

      const pct = Math.round(startPct + ((endPct - startPct) * (i + 1)) / items.length);
      setProgress(pct);

      if (Math.random() > 0.94) triggerGlitch();
      await sleep(delayMs);
    }

    if (!cancelledRef.current) {
      setProgress(endPct);
      setProgressLabel(name.includes('INTERRUPT') ? 'ALERT' : 'COMPLETE');
      await sleep(140);
    }
  };

  const runProgressTask = async (name: string, startPct: number, endPct: number) => {
    if (cancelledRef.current) return;
    setStageText(name);
    setProgressLabel('RUNNING');

    for (let i = 0; i <= 100; i += 10) {
      if (cancelledRef.current) return;
      const val = Math.round(startPct + ((endPct - startPct) * i) / 100);
      setProgress(val);
      soundEngine.playProgressTick(i);
      await sleep(24);
    }

    if (!cancelledRef.current) {
      setProgressLabel('COMPLETE');
    }
  };

  const startBootSequence = useCallback(async () => {
    if (started || cancelledRef.current) return;
    setStarted(true);
    soundEngine.unlockFromGesture();
    soundEngine.playBootPower();

    await sleep(360);
    if (cancelledRef.current) return;

    soundEngine.startBootAmbience();
    triggerFlash();

    appendLine('NAHIAN-BDAY SECURITY OPERATING ENVIRONMENT', 'cyan');
    appendLine('UEFI FIRMWARE VERSION 2.8.1 // BP OS ENGINE v21.0', 'white');
    appendLine('Boot session initialized.', 'dim');
    appendLine('──────────────────────────────────────────────', 'dim');

    await sleep(220);
    if (cancelledRef.current) return;
    soundEngine.playBiosBeep();

    await typeCommand('root@nahian-bday:~# firmware --initialize --verbose');
    await runStage(
      'UEFI / HARDWARE DETECTION',
      [
        ['[ OK ] UEFI firmware integrity verified'],
        ['[ OK ] Secure Boot configuration loaded'],
        ['[ OK ] ACPI power management initialized'],
        ['[ OK ] CPU architecture: x86_64', 'cyan'],
        ['[ OK ] NVMe storage & display adapter identified'],
      ],
      0,
      20,
      44,
    );

    await typeCommand('root@nahian-bday:~# grub --load-kernel 6.21.0-nahian');
    await runStage(
      'BOOTLOADER / KERNEL',
      [
        ['GRUB: Boot entry verified', 'cyan'],
        ['[ OK ] Linux kernel image & RAM filesystem loaded'],
        ['[ OK ] SMP multi-core processing enabled'],
        ['[ OK ] NahiaN Profile Matrix loaded (level=21, vibes=MAX)'],
      ],
      20,
      42,
      44,
    );

    await runProgressTask('KERNEL SUBSYSTEM INITIALIZATION', 42, 54);
    soundEngine.playDiskActivity();

    await runStage(
      'DRIVER & FRIEND SENSORS',
      [
        ['[ OK ] NVMe storage & USB host controllers active'],
        ['[ OK ] Mounted /dev/biryani_detector (treat_required=TRUE)'],
        ['[ OK ] Roadside Tea & Late-Night Adda module ready'],
      ],
      54,
      68,
      44,
    );

    await typeCommand('root@nahian-bday:~# security-audit --deep');
    await runStage(
      'SECURITY VERIFICATION',
      [
        ['[SCAN] Inspecting calendar & friendship laws...', 'white'],
        ['[PASS] Kernel signature verified', 'green'],
        ['[PASS] System calendar match: 12 DECEMBER DETECTED', 'cyan'],
      ],
      68,
      82,
      50,
    );

    await typeCommand('root@nahian-bday:~# systemctl start birthday-protocol.target');
    await runStage(
      'CRITICAL INTERRUPT // BIRTHDAY OVERRIDE',
      [
        ['[FAIL] KERNEL INTERRUPT: Normal routine forcefully aborted!', 'red'],
        ['[ERR!] OVERRIDE /etc/birthday.conf -> PRIORITY=MAX', 'red'],
        ['[WARN] SECURITY ALERT: Launching NahiaN Birthday Popup!!!', 'red'],
      ],
      82,
      100,
      115,
    );

    if (cancelledRef.current) return;

    triggerFlash();
    triggerGlitch();
    soundEngine.stopBootAmbience();
    soundEngine.playWarningInterrupt();
    setShowWarningPopup(true);
    window.setTimeout(() => {
      if (!cancelledRef.current) soundEngine.playReadyFanfare();
    }, 240);

    await sleep(3400);
    if (!cancelledRef.current) {
      onComplete();
    }
  }, [started, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!started && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void startBootSequence();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, startBootSequence]);

  const handleSkip = () => {
    cancelledRef.current = true;
    soundEngine.unlockFromGesture();
    soundEngine.stopBootAmbience();
    soundEngine.playEnterDashboard();
    onSkip();
  };

  return (
    <section
      aria-label="Linux Boot Intro"
      data-boot-stage={
        !started
          ? 'power-standby'
          : showWarningPopup
            ? 'error-zoom'
            : inErrorPhase
              ? 'error-lines'
              : 'kernel-stream'
      }
      className={`relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#020508] px-4 py-4 font-mono text-[#d7e5ed] select-none sm:px-8 sm:py-6 ${
        glitchActive ? 'translate-x-[3px] hue-rotate-15' : ''
      }`}
    >
      {/* Tactical Grid & Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 50% 45%, ${
              inErrorPhase ? 'rgba(239,68,68,0.14)' : 'rgba(0,255,128,0.09)'
            }, transparent 58%),
            linear-gradient(rgba(0,255,128,0.028) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,128,0.028) 1px, transparent 1px)
          `,
          backgroundSize: 'auto, 36px 36px, 36px 36px',
        }}
      />

      {/* CRT Scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 opacity-12"
        style={{
          backgroundImage:
            'repeating-linear-gradient(transparent 0px, transparent 3px, rgba(255,255,255,0.22) 4px)',
        }}
      />

      {/* Screen Flash */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-40 bg-white transition-opacity duration-75 ${
          flashActive ? 'opacity-15' : 'opacity-0'
        }`}
      />

      {/* Top Controls Bar */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00ff80]/60 bg-[#00ff80]/10 text-xs font-black tracking-tighter text-[#00ff80] shadow-[0_0_18px_rgba(0,255,128,0.24)]">
            NB
          </div>
          <div className="leading-tight">
            <p className="text-xs font-bold tracking-widest text-[#00ff80]">
              {BIRTHDAY_CONFIG.appName.toUpperCase()} OS
            </p>
            <p className="text-[10px] text-[#718695]">BP ENGINE v21.0 · UEFI x86_64</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockFromGesture();
              soundEngine.playButtonTap();
              onToggleLang();
            }}
            className="rounded-md border border-[#00ff80]/25 bg-[#0a131b]/90 px-2.5 py-1.5 text-xs font-semibold text-[#d7e5ed] transition-colors hover:border-[#00ff80] whitespace-nowrap"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockFromGesture();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#00ff80]/25 bg-[#0a131b]/90 px-2.5 py-1.5 text-xs font-medium text-[#00ff80] transition-colors hover:border-[#00ff80] whitespace-nowrap"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>
              {muted ? (lang === 'bn' ? 'মিউট' : 'SOUND OFF') : lang === 'bn' ? 'সাউন্ড' : 'SOUND ON'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#00d9ff]/50 bg-[#00d9ff]/15 px-3 py-1.5 text-xs font-semibold text-[#00d9ff] transition-colors hover:bg-[#00d9ff]/25 whitespace-nowrap"
          >
            <span>{lang === 'bn' ? 'এড়িয়ে যান' : 'Skip Intro'}</span>
            <FastForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content Area: Power-On Overlay OR Live Boot Console + Merged Warning Popup */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-3xl flex-col items-center justify-center py-4">
        {!started ? (
          <div
            data-testid="boot-power-overlay"
            onClick={() => void startBootSequence()}
            className="group flex w-full max-w-xl cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#00ff80]/35 bg-[#040a0f]/92 px-6 py-10 text-center shadow-[0_0_65px_rgba(0,255,128,0.14)] transition-all hover:border-[#00ff80]/75 hover:shadow-[0_0_90px_rgba(0,255,128,0.24)]"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#00ff80] bg-[#00ff80]/12 text-2xl font-black tracking-tighter text-[#00ff80] shadow-[0_0_28px_rgba(0,255,128,0.3)] transition-transform group-hover:scale-105">
              NB
            </div>
            <h1 className="text-3xl font-extrabold tracking-[0.22em] text-[#00ff80] drop-shadow-[0_0_20px_rgba(0,255,128,0.55)] sm:text-5xl">
              NAHIAN-BDAY
            </h1>
            <p className="mt-2.5 text-[11px] tracking-[0.22em] uppercase text-[#8cabb0]">
              {lang === 'bn' ? 'বিশেষ জন্মদিন সিস্টেম' : 'SPECIAL BIRTHDAY OPERATING SYSTEM'}
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void startBootSequence();
              }}
              className="relative mt-7 inline-flex items-center gap-3 rounded-2xl border-2 border-[#7efcd2] bg-gradient-to-r from-[#00ff80] via-[#00e5a8] to-[#00d9ff] px-7 py-3.5 text-sm font-extrabold tracking-wide text-[#03120c] shadow-[0_0_32px_rgba(0,255,128,0.5)] transition-all hover:scale-[1.04] hover:shadow-[0_0_46px_rgba(0,217,255,0.65)] active:scale-95 whitespace-nowrap sm:px-8 sm:py-4 sm:text-base"
            >
              <Power className="h-5 w-5 shrink-0 stroke-[2.5]" />
              <span>
                {lang === 'bn'
                  ? 'শুরু করতে এখানে ক্লিক করুন'
                  : 'CLICK HERE TO START'}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 stroke-[2.5] transition-transform group-hover:translate-x-1" />
            </button>

            <p className="mt-4 text-xs font-medium text-[#7dd3fc]">
              {lang === 'bn'
                ? 'অথবা স্ক্রিনের যেকোনো জায়গায় ক্লিক করুন / Enter চাপুন'
                : 'Or click anywhere on screen · Press Enter'}
            </p>
            <p className="mt-5 text-[10px] tracking-wider text-[#52646a]">
              UEFI FIRMWARE // KERNEL 6.21 // HIGH AUDIO ENABLED
            </p>
          </div>
        ) : (
          <div
            className={`w-full overflow-hidden rounded-xl border bg-[#050b10]/95 shadow-[0_24px_75px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all duration-200 ${
              showWarningPopup ? 'opacity-20 blur-[1px]' : 'opacity-100'
            } ${
              inErrorPhase
                ? 'border-[#ef4444]/65 shadow-[0_0_50px_rgba(239,68,68,0.22)]'
                : 'border-[#00ff80]/30 shadow-[0_0_45px_rgba(0,255,128,0.12)]'
            }`}
          >
            {/* Boot Header */}
            <div
              className={`flex items-center justify-between border-b px-4 py-2.5 text-[11px] ${
                inErrorPhase
                  ? 'border-[#ef4444]/35 bg-[#1b080c] text-[#fca5a5]'
                  : 'border-[#00ff80]/20 bg-[#0a151d] text-[#00ff80]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5" />
                <span className="font-semibold tracking-wider">
                  {inErrorPhase
                    ? 'SYSTEM INTERRUPT // BIRTHDAY OVERRIDE'
                    : 'NAHIAN-BDAY SYSTEM // BOOT CONSOLE'}
                </span>
              </div>
              <span className="text-[10px] text-[#718695]">UEFI x86_64</span>
            </div>

            {/* Boot Terminal Output */}
            <div
              ref={terminalRef}
              className="h-[320px] space-y-1 overflow-y-auto px-4 py-3.5 text-[11px] leading-relaxed sm:h-[350px] sm:px-5 sm:text-xs"
            >
              {lines.map((line) => {
                const toneClass =
                  line.tone === 'red'
                    ? 'font-bold text-[#ff5555]'
                    : line.tone === 'yellow'
                      ? 'font-semibold text-[#ffdc65]'
                      : line.tone === 'cyan'
                        ? 'font-semibold text-[#00d9ff]'
                        : line.tone === 'white'
                          ? 'text-[#d9e1e9]'
                          : line.tone === 'dim'
                            ? 'text-[#63717c]'
                            : 'text-[#00ff80]';

                return (
                  <div key={line.id} className={`break-words ${toneClass}`}>
                    {line.text}
                  </div>
                );
              })}
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-2 animate-pulse bg-[#00ff80] align-middle"
              />
            </div>

            {/* Boot Progress Footer */}
            <div
              className={`border-t px-4 py-3 sm:px-5 ${
                inErrorPhase
                  ? 'border-[#ef4444]/35 bg-[#14070a]'
                  : 'border-[#00ff80]/20 bg-[#081118]'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                <span className={inErrorPhase ? 'font-semibold text-[#fca5a5]' : 'text-[#00d9ff]'}>
                  {stageText}
                </span>
                <span className="font-semibold text-[#899ba8] tabular-nums">
                  {progressLabel} · {progress}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#15221f]">
                <div
                  className={`h-full transition-all duration-150 ${
                    inErrorPhase
                      ? 'bg-gradient-to-r from-[#ef4444] to-[#f97316] shadow-[0_0_14px_#ef4444]'
                      : 'bg-gradient-to-r from-[#00ff80] to-[#00d9ff] shadow-[0_0_14px_#00ff80]'
                  }`}
                  style={{width: `${progress}%`}}
                />
              </div>
            </div>
          </div>
        )}

        {/* Merged Warning Popup Showing It's NahiaN's Birthday */}
        <AnimatePresence>
          {showWarningPopup && (
            <motion.div
              initial={{opacity: 0, scale: 0.35}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0, scale: 1.05}}
              transition={{duration: 0.36, ease: [0.16, 1, 0.3, 1]}}
              data-testid="birthday-error-zoom"
              role="alertdialog"
              aria-labelledby="boot-bday-warning-title"
              className="absolute inset-0 z-20 flex items-center justify-center px-2"
            >
              <div className="w-full max-w-xl overflow-hidden rounded-2xl border-2 border-[#ef4444] bg-[#180509] shadow-[0_0_80px_rgba(239,68,68,0.68)]">
                <div className="flex items-center justify-between border-b border-[#ef4444]/40 bg-[#2d0910] px-4 py-2.5 text-xs">
                  <div className="flex items-center gap-2 font-bold tracking-wider text-[#fca5a5]">
                    <AlertTriangle className="h-4 w-4 text-[#ef4444]" />
                    <span>CRITICAL SYSTEM WARNING · EVENT 0x21</span>
                  </div>
                  <span className="rounded bg-[#ef4444]/25 px-2 py-0.5 text-[10px] font-bold text-[#fecaca]">
                    PRIORITY MAX
                  </span>
                </div>

                <div className="p-6 text-center sm:p-8">
                  <p className="mx-auto mb-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase text-[#fca5a5]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#ff5555]" />
                    <span>
                      {lang === 'bn'
                        ? 'সতর্কবার্তা · বিশেষ দিন শনাক্ত'
                        : 'SYSTEM ALERT · BIRTHDAY OVERRIDE'}
                    </span>
                  </p>

                  <h1
                    id="boot-bday-warning-title"
                    className="font-display text-2xl font-extrabold tracking-tight text-[#ff4d4d] drop-shadow-[0_0_18px_rgba(239,68,68,0.6)] sm:text-4xl"
                  >
                    Today is Nahian&apos;s Birthday!!!
                  </h1>

                  <p className="mt-3 text-xs leading-relaxed text-[#fecaca] sm:text-sm">
                    {lang === 'bn'
                      ? 'সব সাধারণ সিস্টেম থামানো হয়েছে — নাহিয়ানের ২১তম জন্মদিনের উৎসব ও ট্রিট প্রোটোকল চালু হচ্ছে!'
                      : 'Normal boot sequence halted — initializing NahiaN’s 21th Birthday celebration & treat audit!'}
                  </p>

                  <div className="mt-5 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        cancelledRef.current = true;
                        soundEngine.unlockFromGesture();
                        soundEngine.stopBootAmbience();
                        soundEngine.playEnterDashboard();
                        onComplete();
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#ef4444] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition-transform hover:bg-[#dc2626] active:scale-95 whitespace-nowrap sm:text-sm"
                    >
                      <span>
                        {lang === 'bn' ? 'সারপ্রাইজে প্রবেশ করুন' : 'Continue to Celebration'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Signature */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-[#718695]">
        <span>{BIRTHDAY_CONFIG.appName}</span>
        <span>{BIRTHDAY_CONFIG.developer.signature[lang]}</span>
      </div>
    </section>
  );
}
