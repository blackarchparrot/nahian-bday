import {useState} from 'react';
import {Brain, Calendar, Compass, Heart, ShieldAlert, Sparkles} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode, PersonalityDimension} from '../../config/birthday.config';
import {getPersonalityDimensions, getPrimaryMetricCards} from '../../data/personality.data';
import {soundEngine} from '../../utils/soundEffects';
import {RadarChart} from '../RadarChart/RadarChart';
import {EmotionalGraph} from '../EmotionalGraph/EmotionalGraph';
import {LearningAdaptation} from '../LearningAdaptation/LearningAdaptation';

interface PersonalityAuditViewProps {
  lang: LangCode;
}

const CARD_ICONS: Record<PersonalityDimension['key'], typeof Compass> = {
  curiosity: Compass,
  riskAversion: ShieldAlert,
  logicBias: Brain,
  empathy: Heart,
  emotionalResponse: Sparkles,
  adaptability: Sparkles,
};

export function PersonalityAuditView({lang}: PersonalityAuditViewProps) {
  const dimensions = getPersonalityDimensions();
  const metricCards = getPrimaryMetricCards();

  const [activeKey, setActiveKey] = useState<PersonalityDimension['key']>('curiosity');
  const [timeframe, setTimeframe] = useState<'6m' | '12m'>('6m');

  const displayName =
    lang === 'bn' ? BIRTHDAY_CONFIG.recipient.bnName : BIRTHDAY_CONFIG.recipient.name;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--theme-primary)]">
            {lang === 'bn' ? 'স্বভাব-চরিত্র রিপোর্ট' : 'Personality Audit'}
          </h1>
          <p className="mt-0.5 text-xs text-[var(--theme-secondary)]">
            {lang === 'bn'
              ? `${displayName}-এর মজার এবং কাল্পনিক চরিত্র বিশ্লেষণ (শুধুই মজা করার জন্য!)`
              : `Fictional comedic personality report for ${displayName}.`}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-1">
          <Calendar className="ml-2 h-3.5 w-3.5 text-[var(--theme-secondary)]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonTap();
              setTimeframe('6m');
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              timeframe === '6m'
                ? 'bg-[var(--theme-primary)] text-white'
                : 'text-[var(--theme-secondary)] hover:text-[var(--theme-text)]'
            }`}
          >
            {lang === 'bn' ? 'গত ৬ মাস' : 'Last 6 month'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonTap();
              setTimeframe('12m');
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              timeframe === '12m'
                ? 'bg-[var(--theme-primary)] text-white'
                : 'text-[var(--theme-secondary)] hover:text-[var(--theme-text)]'
            }`}
          >
            {lang === 'bn' ? 'পুরো বছর' : 'Full Year'}
          </button>
        </div>
      </div>

      {/* Radar Chart on Top */}
      <section aria-label="Personality Radar" className="surface-card rounded-2xl p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[var(--theme-primary)]">
            {lang === 'bn' ? 'চরিত্রের রাডার চার্ট' : 'Radar of personality'}
          </h2>
          <span className="text-xs text-[var(--theme-secondary)]">{displayName}</span>
        </div>

        <RadarChart
          lang={lang}
          dimensions={dimensions}
          activeKey={activeKey}
          onSelectDimension={setActiveKey}
          timeframe={timeframe}
        />
      </section>

      {/* Four Clean Funny Trait Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card) => {
          const Icon = CARD_ICONS[card.key];
          const isSelected = activeKey === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => {
                soundEngine.playMeterTap();
                setActiveKey(card.key);
              }}
              className={`surface-card rounded-2xl p-4 text-left transition-all active:scale-[0.98] ${
                isSelected ? 'ring-2 ring-[var(--theme-accent)]' : 'hover:border-[var(--theme-accent)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" style={{color: card.accentColor}} />
                  <h3 className="font-display text-sm font-semibold text-[var(--theme-primary)]">
                    {card.label[lang]}
                  </h3>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-[var(--theme-primary)]">
                  {card.score}%
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--theme-secondary)]">
                {card.description[lang]}
              </p>
              <p className="mt-2.5 text-[11px] font-medium text-[var(--theme-accent)]">
                {card.deltaLabel[lang]}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <EmotionalGraph lang={lang} timeframe={timeframe} />
        <LearningAdaptation lang={lang} />
      </div>
    </div>
  );
}
