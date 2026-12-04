'use client';
import { calculateAllowanceJars, formatCurrency } from '@/lib/simulators';
import { useToolState } from '@/hooks/useToolState';
import { InsightBox, PresetChips, SliderField, StatTile } from './SimulatorWidgets';

interface State {
  weeklyAllowance: number;
  extraWeekly: number;
  savePct: number;
  spendPct: number;
  sharePct: number;
  goalName: string;
  goalAmount: number;
  currentSaved: number;
}

const DEFAULT_STATE: State = {
  weeklyAllowance: 150,
  extraWeekly: 50,
  savePct: 40,
  spendPct: 50,
  sharePct: 10,
  goalName: 'Cricket Bat',
  goalAmount: 1200,
  currentSaved: 250,
};

const GOAL_PRESETS = [
  { id: 'lego', label: '🧱 LEGO Set (₹800)', name: 'LEGO Set', amount: 800 },
  { id: 'bat', label: '🏏 Cricket Bat (₹1,200)', name: 'Cricket Bat', amount: 1200 },
  { id: 'audio', label: '🎧 Headphones (₹1,500)', name: 'Headphones', amount: 1500 },
  { id: 'bike', label: '🚲 Bicycle (₹5,000)', name: 'Bicycle', amount: 5000 },
] as const;

const SPLIT_PRESETS = [
  { id: 'classic', label: 'Classic (50/40/10)', spend: 50, save: 40, share: 10 },
  { id: 'saver', label: 'Super Saver (25/65/10)', spend: 25, save: 65, share: 10 },
  { id: 'generous', label: 'Balanced (40/40/20)', spend: 40, save: 40, share: 20 },
] as const;

export default function AllowanceJarsTool() {
  const { state, setState, reset } = useToolState('allowance-jars', DEFAULT_STATE);
  const res = calculateAllowanceJars(state);

  function setSaveAndRebalance(nextSave: number) {
    setState((prev) => {
      const clampedSave = Math.min(100, Math.max(0, nextSave));
      const rem = 100 - clampedSave;
      const share = Math.min(prev.sharePct, rem);
      const spend = Math.max(0, rem - share);
      return { ...prev, savePct: clampedSave, spendPct: spend, sharePct: share };
    });
  }

  function setShareAndRebalance(nextShare: number) {
    setState((prev) => {
      const maxShare = 100 - prev.savePct;
      const clampedShare = Math.min(maxShare, Math.max(0, nextShare));
      const spend = Math.max(0, 100 - prev.savePct - clampedShare);
      return { ...prev, sharePct: clampedShare, spendPct: spend };
    });
  }

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Your Weekly Pocket Money & Jars</h4>
          <button type="button" className="sim-reset-btn" onClick={reset}>
            Reset
          </button>
        </div>

        <SliderField
          label="Weekly Pocket Money"
          value={state.weeklyAllowance}
          min={0}
          max={1000}
          step={10}
          displayValue={formatCurrency(state.weeklyAllowance)}
          onChange={(v) => setState((p) => ({ ...p, weeklyAllowance: v }))}
        />

        <SliderField
          label="Chore / Festival Gift Earnings"
          value={state.extraWeekly}
          min={0}
          max={1000}
          step={10}
          displayValue={formatCurrency(state.extraWeekly)}
          onChange={(v) => setState((p) => ({ ...p, extraWeekly: v }))}
        />

        <p className="sim-sub-label">Quick Jar Splits</p>
        <PresetChips
          options={SPLIT_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
          onSelect={(id) => {
            const p = SPLIT_PRESETS.find((x) => x.id === id);
            if (p) {
              setState((prev) => ({
                ...prev,
                spendPct: p.spend,
                savePct: p.save,
                sharePct: p.share,
              }));
            }
          }}
        />

        <SliderField
          label="🐷 Save Jar %"
          value={state.savePct}
          min={0}
          max={100}
          step={5}
          displayValue={`${state.savePct}%`}
          onChange={setSaveAndRebalance}
        />

        <SliderField
          label="🎁 Share / Kindness Jar %"
          value={state.sharePct}
          min={0}
          max={100 - state.savePct}
          step={5}
          displayValue={`${state.sharePct}%`}
          hint={`Remaining ${state.spendPct}% automatically goes into your Spend Jar.`}
          onChange={setShareAndRebalance}
        />

        <div className="sim-divider" />
        <h4 style={{ marginBottom: '0.8rem' }}>2. Pick a Savings Goal</h4>
        <PresetChips
          options={GOAL_PRESETS.map((g) => ({ id: g.id, label: g.label }))}
          onSelect={(id) => {
            const g = GOAL_PRESETS.find((x) => x.id === id);
            if (g) {
              setState((p) => ({ ...p, goalName: g.name, goalAmount: g.amount }));
            }
          }}
        />

        <div className="sim-two-col">
          <div className="form-group">
            <label>Goal Name</label>
            <input
              type="text"
              value={state.goalName}
              onChange={(e) => setState((p) => ({ ...p, goalName: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Goal Price (₹)</label>
            <input
              type="number"
              min={50}
              max={100000}
              step={50}
              value={state.goalAmount}
              onChange={(e) =>
                setState((p) => ({ ...p, goalAmount: Number(e.target.value) || 0 }))
              }
            />
          </div>
        </div>

        <SliderField
          label="Already Saved in Gullak / Jar"
          value={state.currentSaved}
          min={0}
          max={Math.max(500, state.goalAmount)}
          step={10}
          displayValue={formatCurrency(state.currentSaved)}
          onChange={(v) => setState((p) => ({ ...p, currentSaved: v }))}
        />
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>Your 3 Money Jars</h4>
        <div className="sim-jars">
          {[
            {
              title: 'Spend',
              emoji: '🛍️',
              pct: state.spendPct,
              weekly: res.weeklySpend,
              color: '#38bdf8',
              desc: 'Treats & small fun now',
            },
            {
              title: 'Save',
              emoji: '🐷',
              pct: state.savePct,
              weekly: res.weeklySave,
              color: '#22c55e',
              desc: `For: ${state.goalName || 'Goal'}`,
            },
            {
              title: 'Share',
              emoji: '💛',
              pct: state.sharePct,
              weekly: res.weeklyShare,
              color: '#fbbf24',
              desc: 'Gifts & helping others',
            },
          ].map((jar) => (
            <div key={jar.title} className="sim-jar-card">
              <div className="sim-jar-visual">
                <div
                  className="sim-jar-fill"
                  style={{ height: `${jar.pct}%`, background: jar.color }}
                />
                <span className="sim-jar-emoji">{jar.emoji}</span>
              </div>
              <strong>{jar.title}</strong>
              <span className="sim-jar-amt">{formatCurrency(jar.weekly)}/wk</span>
              <span className="sim-jar-pct">{jar.pct}% · {jar.desc}</span>
            </div>
          ))}
        </div>

        <div className="sim-stats-grid" style={{ marginTop: '1.25rem' }}>
          <StatTile
            label="Time to Goal"
            value={
              res.weeksToGoal === null
                ? 'Set Save > 0%'
                : res.weeksToGoal === 0
                  ? 'Goal Reached! 🎉'
                  : `${res.weeksToGoal} week${res.weeksToGoal === 1 ? '' : 's'}`
            }
            sub={
              res.remainingGoal > 0
                ? `${formatCurrency(res.remainingGoal)} left to save`
                : 'Ready to buy!'
            }
            tone="accent"
          />
          <StatTile
            label="1-Year Savings"
            value={formatCurrency(res.yearlySave)}
            sub={`From ${formatCurrency(res.totalWeekly)}/wk total`}
            tone="success"
          />
        </div>

        <div style={{ marginTop: '1rem' }}>
          <div className="sim-field-head">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              Progress toward {state.goalName || 'your goal'}
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {res.progressPct}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${res.progressPct}%`, background: 'var(--success)' }}
            />
          </div>
        </div>

        <div style={{ marginTop: '1.2rem' }}>
          {res.weeksToGoal === 0 ? (
            <InsightBox tone="success" icon="fa-trophy" title="Goal unlocked!">
              You already have enough in your Save jar for {state.goalName}!
            </InsightBox>
          ) : res.weeksSavedByBoost > 0 ? (
            <InsightBox tone="info" icon="fa-rocket" title="Super Saver Tip">
              Moving just 10% more into your Save jar cuts{' '}
              <strong>{res.weeksSavedByBoost} week{res.weeksSavedByBoost === 1 ? '' : 's'}</strong>{' '}
              off your wait time (reaching your goal in {res.boostedWeeksToGoal} weeks).
            </InsightBox>
          ) : (
            <InsightBox tone="warn" icon="fa-piggy-bank" title="Fill your Save jar">
              Increase your weekly pocket money or Save jar % so money grows toward your goal.
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
