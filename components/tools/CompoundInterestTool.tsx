'use client';
import { calculateCompoundInterest, formatCurrency } from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { GrowthAreaChart } from './GrowthAreaChart';
import { InsightBox, PresetChips, SliderField, StatTile } from './SimulatorWidgets';

interface State {
  initialAmount: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  delayYears: number;
}

const DEFAULT_STATE: State = {
  initialAmount: 10000,
  monthlyContribution: 2500,
  annualRatePct: 12,
  years: 25,
  delayYears: 5,
};

const RATE_PRESETS = [
  { id: 'bank', label: 'Savings Acct (3.5%)', rate: 3.5 },
  { id: 'fd', label: 'Bank FD / PPF (7%)', rate: 7 },
  { id: 'nifty', label: 'Nifty 50 / Equity SIP (12%)', rate: 12 },
] as const;

export default function CompoundInterestTool() {
  const { state, setState, reset } = useToolState('compound-interest', DEFAULT_STATE);
  const res = calculateCompoundInterest(state);

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. SIP & Compounding Parameters</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <SliderField
          label="Starting Lump Sum"
          value={state.initialAmount}
          min={0}
          max={1_000_000}
          step={5000}
          displayValue={formatCurrency(state.initialAmount)}
          onChange={(v) => setState((p) => ({ ...p, initialAmount: v }))}
        />

        <SliderField
          label="Monthly Investment (SIP)"
          value={state.monthlyContribution}
          min={0}
          max={100_000}
          step={500}
          displayValue={`${formatCurrency(state.monthlyContribution)}/mo`}
          onChange={(v) => setState((p) => ({ ...p, monthlyContribution: v }))}
        />

        <p className="sim-sub-label">Expected Annual Return</p>
        <PresetChips
          options={RATE_PRESETS.map((r) => ({ id: r.id, label: r.label }))}
          onSelect={(id) => {
            const p = RATE_PRESETS.find((x) => x.id === id);
            if (p) setState((prev) => ({ ...prev, annualRatePct: p.rate }));
          }}
        />

        <SliderField
          label="Annual Return Rate"
          value={state.annualRatePct}
          min={0}
          max={20}
          step={0.5}
          displayValue={`${state.annualRatePct}%`}
          onChange={(v) => setState((p) => ({ ...p, annualRatePct: v }))}
        />

        <SliderField
          label="Time Horizon"
          value={state.years}
          min={5}
          max={45}
          step={1}
          displayValue={`${state.years} years`}
          onChange={(v) =>
            setState((p) => ({
              ...p,
              years: v,
              delayYears: Math.min(p.delayYears, Math.max(0, v - 1)),
            }))
          }
        />

        <SliderField
          label="Compare: What If You Wait?"
          value={state.delayYears}
          min={0}
          max={Math.max(0, state.years - 1)}
          step={1}
          displayValue={state.delayYears === 0 ? 'No delay' : `Wait ${state.delayYears} yrs`}
          hint="Compares starting today vs. waiting to invest the exact same monthly SIP."
          onChange={(v) => setState((p) => ({ ...p, delayYears: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Growth Over {state.years} Years</h4>

        <div className="sim-stats-grid">
          <StatTile
            label="Projected Corpus"
            value={formatCurrency(res.finalBalance)}
            sub={`Only ${formatCurrency(res.totalContributed)} invested`}
            tone="accent"
          />
          <StatTile
            label="Wealth Gained"
            value={formatCurrency(res.totalInterest)}
            sub={
              res.finalBalance > 0
                ? `${Math.round((res.totalInterest / res.finalBalance) * 100)}% from compounding`
                : ''
            }
            tone="success"
          />
          {state.delayYears > 0 && (
            <StatTile
              label={`Cost of Waiting ${state.delayYears} Yrs`}
              value={formatCurrency(res.costOfWaiting)}
              sub={`Delayed corpus: ${formatCurrency(res.delayedFinalBalance)}`}
              tone="warn"
            />
          )}
        </div>

        <GrowthAreaChart
          data={res.series.map((pt) => ({
            xLabel: `Yr ${pt.year}`,
            primary: pt.balance,
            secondary: state.delayYears > 0 ? pt.delayedBalance : pt.contributed,
          }))}
          primaryLabel="Start Today"
          secondaryLabel={
            state.delayYears > 0 ? `Wait ${state.delayYears} Yrs` : 'Total Cash Invested'
          }
          primaryColor="#0ea5e9"
          secondaryColor={state.delayYears > 0 ? '#f87171' : '#22c55e'}
        />

        <div style={{ marginTop: '1rem' }}>
          {res.crossoverYear ? (
            <InsightBox tone="success" icon="fa-bolt" title="The Compound Crossover">
              By <strong>Year {res.crossoverYear}</strong>, your investment returns exceed
              every rupee you personally deposited. Starting {state.delayYears || 5} years
              sooner makes a massive difference!
            </InsightBox>
          ) : (
            <InsightBox tone="info" icon="fa-clock" title="Time Is Your Multiplier">
              Increase the time horizon or return rate to watch the curve bend upward as
              returns begin earning returns.
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
