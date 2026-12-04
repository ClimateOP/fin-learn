'use client';
import {
  calculateBudget503020,
  formatCurrency,
  type BudgetCategory,
  type BudgetLineItem,
} from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { InsightBox, NumberField, PresetChips, StatTile } from './SimulatorWidgets';

interface State {
  monthlyIncome: number;
  items: BudgetLineItem[];
}

const DEFAULT_ITEMS: BudgetLineItem[] = [
  { id: 'food', label: 'Tiffin / snacks', category: 'needs', amount: 600 },
  { id: 'transport', label: 'Metro / bus pass', category: 'needs', amount: 450 },
  { id: 'phone', label: 'Mobile recharge', category: 'needs', amount: 300 },
  { id: 'hangouts', label: 'Movies & outings', category: 'wants', amount: 550 },
  { id: 'subs', label: 'OTT & gaming', category: 'wants', amount: 350 },
  { id: 'emergency', label: 'Savings account / SIP', category: 'savings', amount: 600 },
];

const DEFAULT_STATE: State = {
  monthlyIncome: 3000,
  items: DEFAULT_ITEMS,
};

const INCOME_PRESETS = [
  { id: 'teen', label: 'Pocket Money (₹1,500)', income: 1500, scale: 0.5 },
  { id: 'intern', label: 'Internship (₹10,000)', income: 10000, scale: 3.33 },
  { id: 'grad', label: 'First Salary (₹40,000)', income: 40000, scale: 13.33 },
] as const;

const CATEGORY_META: Record<
  BudgetCategory,
  { title: string; targetPct: number; color: string }
> = {
  needs: { title: 'Needs (Target 50%)', targetPct: 50, color: '#0ea5e9' },
  wants: { title: 'Wants (Target 30%)', targetPct: 30, color: '#a855f7' },
  savings: { title: 'Savings & SIPs (Target 20%)', targetPct: 20, color: '#22c55e' },
};

export default function BudgetBuilderTool() {
  const { state, setState, reset } = useToolState('budget-builder', DEFAULT_STATE);
  const res = calculateBudget503020(state.monthlyIncome, state.items);

  function updateAmount(id: string, amount: number) {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, amount: Math.max(0, amount) } : item,
      ),
    }));
  }

  function applyIncomePreset(presetId: (typeof INCOME_PRESETS)[number]['id']) {
    const preset = INCOME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setState({
      monthlyIncome: preset.income,
      items: DEFAULT_ITEMS.map((item) => ({
        ...item,
        amount: Math.round((item.amount * preset.scale) / 50) * 50,
      })),
    });
  }

  function autoBalance503020() {
    const inc = Math.max(0, state.monthlyIncome);
    const targets: Record<BudgetCategory, number> = {
      needs: Math.round(inc * 0.5),
      wants: Math.round(inc * 0.3),
      savings: Math.round(inc * 0.2),
    };
    setState((prev) => {
      const nextItems = prev.items.map((item) => ({ ...item }));
      (['needs', 'wants', 'savings'] as BudgetCategory[]).forEach((cat) => {
        const catItems = nextItems.filter((i) => i.category === cat);
        if (catItems.length === 0) return;
        const perItem = Math.floor(targets[cat] / catItems.length);
        let remainder = targets[cat] - perItem * catItems.length;
        for (const item of nextItems) {
          if (item.category === cat) {
            item.amount = perItem + (remainder > 0 ? 1 : 0);
            if (remainder > 0) remainder--;
          }
        }
      });
      return { ...prev, items: nextItems };
    });
  }

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Monthly Income & Expenses</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <PresetChips
          options={INCOME_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
          onSelect={applyIncomePreset}
        />

        <NumberField
          label="Monthly Take-Home Income"
          prefix="₹"
          value={state.monthlyIncome}
          min={0}
          max={10_000_000}
          step={100}
          onChange={(v) => setState((p) => ({ ...p, monthlyIncome: v }))}
        />

        {(['needs', 'wants', 'savings'] as BudgetCategory[]).map((cat) => (
          <div key={cat} className="sim-cat-group">
            <div className="sim-cat-header">
              <span
                className="sim-dot"
                style={{ background: CATEGORY_META[cat].color }}
              />
              <strong>{CATEGORY_META[cat].title}</strong>
            </div>
            <div className="sim-two-col">
              {state.items
                .filter((i) => i.category === cat)
                .map((item) => (
                  <NumberField
                    key={item.id}
                    label={item.label}
                    prefix="₹"
                    value={item.amount}
                    min={0}
                    max={10_000_000}
                    step={50}
                    onChange={(v) => updateAmount(item.id, v)}
                  />
                ))}
            </div>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
          onClick={autoBalance503020}
        >
          <i className="fa-solid fa-wand-magic-sparkles"></i> Auto-fit to 50 / 30 / 20
        </button>
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Your Budget Breakdown</h4>

        <div className="sim-stats-grid">
          <StatTile
            label="Left to Assign"
            value={formatCurrency(res.remaining)}
            sub={
              res.remaining >= 0
                ? 'Unallocated cash cushion'
                : 'Over budget—trim wants or needs'
            }
            tone={res.remaining < 0 ? 'warn' : 'accent'}
          />
          <StatTile
            label="Savings Rate"
            value={`${res.savingsPct}%`}
            sub={`${formatCurrency(res.annualSavings)} saved / year`}
            tone={res.savingsPct >= 20 ? 'success' : 'default'}
          />
        </div>

        <div className="sim-stacked-bar-wrap">
          <div className="sim-stacked-bar">
            <div
              style={{
                width: `${Math.min(100, res.needsPct)}%`,
                background: CATEGORY_META.needs.color,
              }}
              title={`Needs ${res.needsPct}%`}
            />
            <div
              style={{
                width: `${Math.min(100, res.wantsPct)}%`,
                background: CATEGORY_META.wants.color,
              }}
              title={`Wants ${res.wantsPct}%`}
            />
            <div
              style={{
                width: `${Math.min(100, res.savingsPct)}%`,
                background: CATEGORY_META.savings.color,
              }}
              title={`Savings ${res.savingsPct}%`}
            />
          </div>
        </div>

        <div className="sim-ratio-list">
          {(
            [
              ['needs', res.needsTotal, res.needsPct],
              ['wants', res.wantsTotal, res.wantsPct],
              ['savings', res.savingsTotal, res.savingsPct],
            ] as const
          ).map(([cat, total, pct]) => {
            const meta = CATEGORY_META[cat];
            return (
              <div key={cat} className="sim-ratio-row">
                <div>
                  <span className="sim-dot" style={{ background: meta.color }} />
                  <strong>{cat.toUpperCase()}</strong>
                  <span className="sim-hint" style={{ marginLeft: '0.5rem' }}>
                    Goal: {meta.targetPct}%
                  </span>
                </div>
                <div>
                  <strong>{formatCurrency(total)}</strong>{' '}
                  <span style={{ color: 'var(--text-dim)' }}>({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          {res.status === 'overspent' ? (
            <InsightBox tone="warn" icon="fa-triangle-exclamation" title="Spending Exceeds Income">
              You allocated {formatCurrency(Math.abs(res.remaining))} more than you earn.
              Trim Wants first before cutting Savings.
            </InsightBox>
          ) : res.status === 'low-savings' ? (
            <InsightBox tone="warn" icon="fa-piggy-bank" title="Boost Your Future Self">
              Your savings rate is {res.savingsPct}% (under the 20% target). Try shifting
              just {formatCurrency(Math.max(100, Math.round(state.monthlyIncome * 0.05)))} from
              Wants into Savings/SIP first (&ldquo;pay yourself first&rdquo;).
            </InsightBox>
          ) : res.status === 'high-wants' ? (
            <InsightBox tone="info" icon="fa-scale-balanced" title="Watch Lifestyle Creep">
              Wants take up {res.wantsPct}% of income (target ≤30%). Trimming a subscription or
              food delivery order frees up cash fast.
            </InsightBox>
          ) : (
            <InsightBox tone="success" icon="fa-circle-check" title="Healthy 50/30/20 Balance!">
              Great discipline—at {formatCurrency(res.savingsTotal)}/mo, you&apos;ll save{' '}
              <strong>{formatCurrency(res.annualSavings)}</strong> in just one year!
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
