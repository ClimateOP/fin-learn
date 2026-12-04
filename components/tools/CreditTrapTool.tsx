'use client';
import {
  calculateCreditCardTrap,
  formatCurrency,
  formatMonths,
} from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { GrowthAreaChart } from './GrowthAreaChart';
import { InsightBox, SliderField, StatTile } from './SimulatorWidgets';

interface State {
  purchaseAmount: number;
  aprPct: number;
  minPct: number;
  minFloor: number;
  fixedPayment: number;
}

const DEFAULT_STATE: State = {
  purchaseAmount: 40000,
  aprPct: 36,
  minPct: 5,
  minFloor: 500,
  fixedPayment: 4000,
};

export default function CreditTrapTool() {
  const { state, setState, reset } = useToolState('credit-trap', DEFAULT_STATE);
  const res = calculateCreditCardTrap(state);

  const maxMonths = Math.max(res.minimumPlan.months, res.fixedPlan.months);
  const chartSeries = Array.from({ length: maxMonths + 1 }, (_, m) => {
    const minPt = res.minimumPlan.timeline[m];
    const fixPt = res.fixedPlan.timeline[m];
    return {
      xLabel: m % 12 === 0 ? `Yr ${m / 12}` : `M${m}`,
      primary: minPt ? minPt.balance : 0,
      secondary: fixPt ? fixPt.balance : 0,
    };
  });

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Card Balance & Payment Plan</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <SliderField
          label="Purchase / Card Outstanding"
          value={state.purchaseAmount}
          min={2000}
          max={300000}
          step={1000}
          displayValue={formatCurrency(state.purchaseAmount)}
          onChange={(v) => setState((p) => ({ ...p, purchaseAmount: v }))}
        />

        <SliderField
          label="Credit Card APR (Annual Interest)"
          value={state.aprPct}
          min={12}
          max={45}
          step={1}
          displayValue={`${state.aprPct}% APR`}
          hint="Most Indian credit cards charge 36%–42% APR (~3%–3.5% per month)."
          onChange={(v) => setState((p) => ({ ...p, aprPct: v }))}
        />

        <SliderField
          label="Minimum Amount Due (% of Balance)"
          value={state.minPct}
          min={2}
          max={10}
          step={0.5}
          displayValue={`${state.minPct}% (min ₹${state.minFloor})`}
          onChange={(v) => setState((p) => ({ ...p, minPct: v }))}
        />

        <SliderField
          label="Your Fixed Monthly Payment Plan"
          value={state.fixedPayment}
          min={500}
          max={50000}
          step={500}
          displayValue={`${formatCurrency(state.fixedPayment)}/mo`}
          onChange={(v) => setState((p) => ({ ...p, fixedPayment: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Minimum Due vs. Fixed Payment</h4>

        <div className="sim-stats-grid">
          <StatTile
            label="Minimum Due Only"
            value={
              res.minimumPlan.capped
                ? '50+ yrs!'
                : formatMonths(res.minimumPlan.months)
            }
            sub={`Interest: ${formatCurrency(res.minimumPlan.totalInterest)}`}
            tone="warn"
          />
          <StatTile
            label="Fixed Plan Payoff"
            value={
              res.fixedPlan.capped ? '50+ yrs!' : formatMonths(res.fixedPlan.months)
            }
            sub={`Interest: ${formatCurrency(res.fixedPlan.totalInterest)}`}
            tone="success"
          />
          <StatTile
            label="Interest You Save"
            value={formatCurrency(res.interestSaved)}
            sub={`${formatMonths(res.monthsSaved)} faster`}
            tone="accent"
          />
        </div>

        <GrowthAreaChart
          data={chartSeries}
          primaryLabel="Minimum Due Balance"
          secondaryLabel={`${formatCurrency(state.fixedPayment)}/mo Fixed Balance`}
          primaryColor="#f87171"
          secondaryColor="#22c55e"
        />

        <div style={{ marginTop: '1rem' }}>
          {res.fixedPlan.insufficientPayment ? (
            <InsightBox tone="warn" icon="fa-circle-exclamation" title="Payment Too Low">
              Your fixed payment doesn&apos;t cover monthly interest at {state.aprPct}% APR.
              Increase it above{' '}
              {formatCurrency(Math.ceil((state.purchaseAmount * (state.aprPct / 100)) / 12) + 200)}
              /mo to shrink the balance.
            </InsightBox>
          ) : (
            <InsightBox tone="info" icon="fa-credit-card" title="The True Price Tag">
              Paying only minimum dues turns a{' '}
              <strong>{formatCurrency(state.purchaseAmount)}</strong> purchase into{' '}
              <strong>{formatCurrency(res.minimumPlan.totalPaid)}</strong> total cost.
              Paying {formatCurrency(state.fixedPayment)}/mo saves you{' '}
              <strong>{formatCurrency(res.interestSaved)}</strong>!
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
