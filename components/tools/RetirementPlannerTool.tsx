'use client';
import { calculateRetirementProjection, formatCurrency } from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { GrowthAreaChart } from './GrowthAreaChart';
import { InsightBox, SliderField, StatTile } from './SimulatorWidgets';

interface State {
  currentAge: number;
  retireAge: number;
  currentSavings: number;
  monthlyContribution: number;
  employerMatchPct: number;
  annualReturnPct: number;
}

const DEFAULT_STATE: State = {
  currentAge: 26,
  retireAge: 60,
  currentSavings: 250_000,
  monthlyContribution: 15_000,
  employerMatchPct: 25,
  annualReturnPct: 11,
};

export default function RetirementPlannerTool() {
  const { state, setState, reset } = useToolState('retirement-planner', DEFAULT_STATE);
  const res = calculateRetirementProjection(state);

  const matchPctNote =
    state.employerMatchPct > 0
      ? `Adds ${formatCurrency((state.monthlyContribution * state.employerMatchPct) / 100)}/mo via EPF / employer contribution`
      : 'No employer match included';

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Your Timeline & Contributions</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <div className="sim-two-col">
          <SliderField
            label="Current Age"
            value={state.currentAge}
            min={18}
            max={75}
            step={1}
            displayValue={`${state.currentAge}`}
            onChange={(v) =>
              setState((p) => ({
                ...p,
                currentAge: v,
                retireAge: Math.max(v + 1, p.retireAge),
              }))
            }
          />
          <SliderField
            label="Target Retirement Age"
            value={state.retireAge}
            min={Math.min(85, state.currentAge + 1)}
            max={85}
            step={1}
            displayValue={`${state.retireAge}`}
            onChange={(v) => setState((p) => ({ ...p, retireAge: v }))}
          />
        </div>

        <SliderField
          label="Current Corpus (EPF / PPF / Mutual Funds)"
          value={state.currentSavings}
          min={0}
          max={5_000_000}
          step={25000}
          displayValue={formatCurrency(state.currentSavings)}
          onChange={(v) => setState((p) => ({ ...p, currentSavings: v }))}
        />

        <SliderField
          label="Your Monthly Investment (SIP + PF)"
          value={state.monthlyContribution}
          min={0}
          max={200_000}
          step={1000}
          displayValue={`${formatCurrency(state.monthlyContribution)}/mo`}
          onChange={(v) => setState((p) => ({ ...p, monthlyContribution: v }))}
        />

        <SliderField
          label="EPF / Employer Match (% of your contribution)"
          value={state.employerMatchPct}
          min={0}
          max={100}
          step={5}
          displayValue={`${state.employerMatchPct}%`}
          hint={matchPctNote}
          onChange={(v) => setState((p) => ({ ...p, employerMatchPct: v }))}
        />

        <SliderField
          label="Expected Annual Return"
          value={state.annualReturnPct}
          min={4}
          max={16}
          step={0.5}
          displayValue={`${state.annualReturnPct}%`}
          onChange={(v) => setState((p) => ({ ...p, annualReturnPct: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>
          2. Projected Corpus at Age {state.retireAge} ({res.yearsToGrow} yrs)
        </h4>

        <div className="sim-stats-grid">
          <StatTile
            label="Projected Retirement Corpus"
            value={formatCurrency(res.finalBalance)}
            sub={`At ${state.annualReturnPct}% avg annual return`}
            tone="accent"
          />
          <StatTile
            label="Est. Monthly Income (4% Rule)"
            value={`${formatCurrency(res.estimatedMonthlyIncome)}/mo`}
            sub="Sustainable annual 4% SWP"
            tone="success"
          />
          <StatTile
            label="Employer / EPF Match"
            value={formatCurrency(res.totalEmployerMatch)}
            sub={`Your cash: ${formatCurrency(res.totalYourContributions)}`}
            tone="default"
          />
        </div>

        <GrowthAreaChart
          data={res.series.map((pt) => ({
            xLabel: `Age ${pt.age}`,
            primary: pt.balance,
            secondary: pt.contributed + pt.employerMatch,
          }))}
          primaryLabel="Total Corpus"
          secondaryLabel="Total Contributions + Match"
          primaryColor="#0ea5e9"
          secondaryColor="#22c55e"
        />

        <div style={{ marginTop: '1rem' }}>
          <InsightBox tone="info" icon="fa-umbrella-beach" title="Where Your Corpus Comes From">
            Out of your projected <strong>{formatCurrency(res.finalBalance)}</strong>,{' '}
            <strong>{formatCurrency(res.totalGrowth)}</strong> (
            {res.finalBalance > 0
              ? Math.round((res.totalGrowth / res.finalBalance) * 100)
              : 0}
            %) comes purely from compound market growth!
          </InsightBox>
        </div>
      </div>
    </div>
  );
}
