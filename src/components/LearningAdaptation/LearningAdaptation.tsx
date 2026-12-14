import {useState} from 'react';
import {GitCommitHorizontal} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';

interface LearningAdaptationProps {
  lang: LangCode;
}

export function LearningAdaptation({lang}: LearningAdaptationProps) {
  const stages = BIRTHDAY_CONFIG.learningStages;
  const [selectedId, setSelectedId] = useState(stages[stages.length - 1]?.id ?? stages[0].id);

  const selectedStage = stages.find((s) => s.id === selectedId) ?? stages[0];

  return (
    <section aria-label="Daily Life Stages" className="surface-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitCommitHorizontal className="h-4 w-4 text-[var(--theme-accent)]" />
          <h3 className="font-display text-base font-semibold text-[var(--theme-primary)]">
            {lang === 'bn' ? 'নাহিয়ানের সারাদিনের রুটিন' : 'A Day in NahiaN’s Life'}
          </h3>
        </div>
        <span className="text-xs text-[var(--theme-secondary)]">
          {lang === 'bn' ? '৬টি ধাপ' : '6 Phases'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {stages.map((item) => {
          const isSelected = item.id === selectedStage.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              onMouseEnter={() => setSelectedId(item.id)}
              className={`flex flex-col items-center rounded-xl border px-2 py-3 text-center transition-all ${
                isSelected
                  ? 'border-[var(--theme-accent)] bg-[var(--theme-surface-muted)]'
                  : 'border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-secondary)]'
              }`}
            >
              <div className="mb-2 flex h-8 w-2 items-end justify-center rounded-full bg-[var(--theme-border)]">
                <span
                  className="w-2 rounded-full transition-all"
                  style={{
                    height: `${Math.max(35, item.score)}%`,
                    backgroundColor: item.accent,
                  }}
                />
              </div>
              <span className="text-[11px] font-semibold text-[var(--theme-primary)]">
                {item.month[lang]}
              </span>
              <span className="mt-0.5 line-clamp-1 text-[10px] text-[var(--theme-secondary)]">
                {item.stage[lang]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{backgroundColor: selectedStage.accent}}
            />
            <span className="text-xs font-semibold text-[var(--theme-primary)]">
              {selectedStage.stage[lang]}
            </span>
            <span className="text-[11px] text-[var(--theme-secondary)]">
              · {selectedStage.status[lang]}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--theme-accent)]">
            {selectedStage.score}/100
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-secondary)]">
          {selectedStage.note[lang]}
        </p>
      </div>
    </section>
  );
}
