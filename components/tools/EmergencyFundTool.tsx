'use client';
import {
  calculateEmergencyFund,
  formatCurrency,
  formatMonths,
} from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import {
  InsightBox,
  NumberField,
  PresetChips,
  SliderField,
  StatTile,
} from './SimulatorWidgets';

interface State {
  housing: number;
  food: number;
  utilitiesTransport: number;
  otherEssentials: number;
  currentSavings: number;
  monthlyContribution: number;
  targetMonths: number;
}

const DEFAULT_STATE: State = {
  housing: 18000,
  food: 8000,
  utilitiesTransport: 5000,
  otherEssentials: 4000,
  currentSavings: 70000,
  monthlyContribution: 10000,
  targetMonths: 6,
};

const TARGET_PRESETS = [
  { id: '3', label: '3 Months (Dual Income)' },
  { id: '6', label: '6 Months (Standard)' },
  { id: '9', label: '9 Months (Freelance / Variable)' },
] as const;

export default function EmergencyFundTool() {
  const { state, setState, reset } = useToolState('emergency-fund', DEFAULT_STATE);
  const res = calculateEmergencyFund(state);

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Essential Monthly Costs & Savings</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <div className="sim-two-col">
          <NumberField
            label="Housing (Rent / Home EMI)"
            prefix="₹"
            value={state.housing}
            step={500}
            onChange={(v) => setState((p) => ({ ...p, housing: v }))}
          />
          <NumberField
            label="Groceries & Essentials"
            prefix="₹"
            value={state.food}
            step={500}
            onChange={(v) => setState((p) => ({ ...p, food: v }))}
          />
          <NumberField
            label="Bills, Wi-Fi & Commute"
            prefix="₹"
            value={state.utilitiesTransport}
            step={500}
            onChange={(v) => setState((p) => ({ ...p, utilitiesTransport: v }))}
          />
          <NumberField
            label="Insurance & Min Bills"
            prefix="₹"
            value={state.otherEssentials}
            step={500}
            onChange={(v) => setState((p) => ({ ...p, otherEssentials: v }))}
          />
        </div>

        <p className="sim-sub-label">Target Cushion Size</p>
        <PresetChips
          options={TARGET_PRESETS.map((t) => ({ id: t.id, label: t.label }))}
          active={String(state.targetMonths) as '3' | '6' | '9'}
          onSelect={(id) => setState((p) => ({ ...p, targetMonths: Number(id) }))}
        />

        <SliderField
          label="Current Emergency Savings"
          value={state.currentSavings}
          min={0}
          max={1_500_000}
          step={5000}
          displayValue={formatCurrency(state.currentSavings)}
          onChange={(v) => setState((p) => ({ ...p, currentSavings: v }))}
        />

        <SliderField
          label="Monthly Auto-Save Contribution"
          value={state.monthlyContribution}
          min={0}
          max={150_000}
          step={1000}
          displayValue={`${formatCurrency(state.monthlyContribution)}/mo`}
          onChange={(v) => setState((p) => ({ ...p, monthlyContribution: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Your Financial Runway</h4>

        <div className="sim-stats-grid">
          <StatTile
            label="Current Runway"
            value={`${res.currentRunwayMonths.toFixed(1)} mos`}
            sub={`Burn rate: ${formatCurrency(res.monthlyEssentials)}/mo`}
            tone={res.currentRunwayMonths >= state.targetMonths ? 'success' : 'accent'}
          />
          <StatTile
            label={`${state.targetMonths}-Month Target`}
            value={formatCurrency(res.targetAmount)}
            sub={
              res.shortfall > 0
                ? `${formatCurrency(res.shortfall)} still needed`
                : 'Fully funded!'
            }
            tone="default"
          />
          <StatTile
            label="Time to Full Target"
            value={
              res.monthsToGoal === null
                ? 'Set savings > ₹0'
                : res.monthsToGoal === 0
                  ? 'Done! 🛡️'
                  : formatMonths(res.monthsToGoal)
            }
            sub={
              res.monthsToGoal && res.monthsToGoal > 0
                ? `At ${formatCurrency(state.monthlyContribution)}/mo`
                : 'Target achieved'
            }
            tone={res.monthsToGoal === 0 ? 'success' : 'default'}
          />
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          <div className="sim-field-head">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              Safety Net Funded ({formatCurrency(state.currentSavings)} /{' '}
              {formatCurrency(res.targetAmount)})
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {res.progressPct}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{
                width: `${res.progressPct}%`,
                background:
                  res.progressPct >= 100 ? 'var(--success)' : 'var(--accent)',
              }}
            />
          </div>
        </div>

        <div className="sim-runway-markers">
          {[1, 3, 6, 9].map((m) => {
            const reached = res.currentRunwayMonths >= m;
            return (
              <div key={m} className={`sim-marker${reached ? ' reached' : ''}`}>
                <span>{m} mo</span>
                <small>{formatCurrency(res.monthlyEssentials * m)}</small>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '1.2rem' }}>
          {res.shortfall === 0 ? (
            <InsightBox tone="success" icon="fa-shield-halved" title="Fully Protected!">
              Your emergency fund covers {state.targetMonths}+ months of essential bills.
              Park it in a savings account, sweep-in FD, or liquid mutual fund and direct
              extra cash toward SIPs or debt payoff!
            </InsightBox>
          ) : res.currentRunwayMonths < 1 ? (
            <InsightBox tone="warn" icon="fa-life-ring" title="First Milestone: 1 Month">
              Aim for your first 1-month starter cushion (
              <strong>{formatCurrency(res.monthlyEssentials)}</strong>) before aggressive
              investing so surprise bills don&apos;t land on high-interest credit cards.
            </InsightBox>
          ) : (
            <InsightBox tone="info" icon="fa-piggy-bank" title="Steady Progress">
              Automating {formatCurrency(state.monthlyContribution)}/mo on salary day gets you
              to a full {state.targetMonths}-month safety net in{' '}
              <strong>
                {res.monthsToGoal !== null ? formatMonths(res.monthsToGoal) : '—'}
              </strong>
              .
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
