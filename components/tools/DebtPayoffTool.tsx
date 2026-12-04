'use client';
import {
  formatCurrency,
  formatMonths,
  simulateDebtPayoff,
  type DebtItem,
} from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { GrowthAreaChart } from './GrowthAreaChart';
import { InsightBox, SliderField, StatTile } from './SimulatorWidgets';

interface State {
  debts: DebtItem[];
  extraMonthlyPayment: number;
}

const DEFAULT_STATE: State = {
  debts: [
    { id: 'cc', name: 'Credit Card Dues', balance: 65000, apr: 36, minPayment: 3250 },
    { id: 'personal', name: 'Personal / Bike Loan', balance: 120000, apr: 13.5, minPayment: 4000 },
    { id: 'edu', name: 'Education Loan', balance: 250000, apr: 9.5, minPayment: 5500 },
  ],
  extraMonthlyPayment: 5000,
};

export default function DebtPayoffTool() {
  const { state, setState, reset } = useToolState('debt-payoff', DEFAULT_STATE);
  const res = simulateDebtPayoff(state.debts, state.extraMonthlyPayment);

  function updateDebt(id: string, patch: Partial<DebtItem>) {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  }

  function addDebt() {
    setState((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        {
          id: `debt-${Date.now()}`,
          name: `Loan ${prev.debts.length + 1}`,
          balance: 50000,
          apr: 14,
          minPayment: 1500,
        },
      ],
    }));
  }

  function removeDebt(id: string) {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.length > 1 ? prev.debts.filter((d) => d.id !== id) : prev.debts,
    }));
  }

  const maxMonths = Math.max(res.avalanche.months, res.snowball.months);
  const chartData = Array.from({ length: maxMonths + 1 }, (_, m) => ({
    xLabel: m % 12 === 0 ? `Yr ${m / 12}` : `M${m}`,
    primary: res.avalanche.timeline[m]?.totalBalance ?? 0,
    secondary: res.snowball.timeline[m]?.totalBalance ?? 0,
  }));

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Your Loans / EMIs & Extra Payment</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <div className="sim-debt-list">
          {state.debts.map((d) => (
            <div key={d.id} className="sim-debt-card">
              <div className="sim-debt-head">
                <input
                  type="text"
                  className="sim-debt-name"
                  value={d.name}
                  aria-label="Debt name"
                  onChange={(e) => updateDebt(d.id, { name: e.target.value })}
                />
                {state.debts.length > 1 && (
                  <button
                    type="button"
                    className="sim-remove-btn"
                    title="Remove debt"
                    onClick={() => removeDebt(d.id)}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                )}
              </div>
              <div className="sim-three-col">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Balance (₹)</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={d.balance}
                    onChange={(e) =>
                      updateDebt(d.id, { balance: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>APR (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={d.apr}
                    onChange={(e) =>
                      updateDebt(d.id, { apr: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>EMI / Min (₹/mo)</label>
                  <input
                    type="number"
                    min={1}
                    step={250}
                    value={d.minPayment}
                    onChange={(e) =>
                      updateDebt(d.id, {
                        minPayment: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', margin: '0.75rem 0 1.25rem' }}
          onClick={addDebt}
        >
          <i className="fa-solid fa-plus"></i> Add another loan or card
        </button>

        <SliderField
          label="Extra Monthly Prepayment (Above EMIs)"
          value={state.extraMonthlyPayment}
          min={0}
          max={100_000}
          step={500}
          displayValue={`+${formatCurrency(state.extraMonthlyPayment)}/mo`}
          hint={`Total monthly debt budget: ${formatCurrency(res.totalMinPayments + state.extraMonthlyPayment)}/mo`}
          onChange={(v) => setState((p) => ({ ...p, extraMonthlyPayment: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Avalanche vs. Snowball Comparison</h4>

        <div className="sim-stats-grid">
          <StatTile
            label="🏔️ Avalanche (Highest APR)"
            value={
              res.avalanche.capped ? '50+ yrs' : formatMonths(res.avalanche.months)
            }
            sub={`Interest: ${formatCurrency(res.avalanche.totalInterest)}`}
            tone="accent"
          />
          <StatTile
            label="❄️ Snowball (Smallest Balance)"
            value={
              res.snowball.capped ? '50+ yrs' : formatMonths(res.snowball.months)
            }
            sub={`Interest: ${formatCurrency(res.snowball.totalInterest)}`}
            tone="default"
          />
          <StatTile
            label="Avalanche Savings"
            value={formatCurrency(res.interestSavedByAvalanche)}
            sub={
              res.monthsSavedByAvalanche > 0
                ? `${formatMonths(res.monthsSavedByAvalanche)} faster`
                : 'Same payoff month'
            }
            tone="success"
          />
        </div>

        <GrowthAreaChart
          data={chartData}
          primaryLabel="Avalanche Remaining Debt"
          secondaryLabel="Snowball Remaining Debt"
          primaryColor="#0ea5e9"
          secondaryColor="#a855f7"
        />

        <div className="sim-two-col" style={{ marginTop: '1rem' }}>
          <div className="sim-order-box">
            <h5>🏔️ Avalanche Order</h5>
            <ol>
              {res.avalanche.payoffOrder.map((p) => (
                <li key={p.name}>
                  <span>{p.name}</span>
                  <strong>Mo {p.month}</strong>
                </li>
              ))}
            </ol>
          </div>
          <div className="sim-order-box">
            <h5>❄️ Snowball Order</h5>
            <ol>
              {res.snowball.payoffOrder.map((p) => (
                <li key={p.name}>
                  <span>{p.name}</span>
                  <strong>Mo {p.month}</strong>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          {res.interestSavedByAvalanche >= 500 ? (
            <InsightBox tone="success" icon="fa-scale-balanced" title="Which Strategy Fits You?">
              <strong>Avalanche</strong> saves you{' '}
              <strong>{formatCurrency(res.interestSavedByAvalanche)}</strong> in interest by
              crushing high-APR credit card debt first. Choose <strong>Snowball</strong> if
              closing your smallest loan early keeps you motivated!
            </InsightBox>
          ) : (
            <InsightBox tone="info" icon="fa-bolt" title="Rollover Power">
              Notice how both strategies roll freed EMIs into the next loan—total debt of{' '}
              {formatCurrency(res.totalInitialDebt)} vanishes in{' '}
              <strong>{formatMonths(res.avalanche.months)}</strong>!
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
