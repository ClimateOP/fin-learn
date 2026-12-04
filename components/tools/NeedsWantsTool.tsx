'use client';
import { useState } from 'react';
import { NEED_WANT_ITEMS, formatCurrency } from '@/lib/simulators';
import { markToolPracticed } from '@/hooks/useToolState';
import { InsightBox, StatTile } from './SimulatorWidgets';

const WEEKLY_BUDGET = 500;

export default function NeedsWantsTool() {
  const [guesses, setGuesses] = useState<Record<string, 'need' | 'want'>>({});
  const [cart, setCart] = useState<string[]>(['lunch', 'notebooks']);

  function classify(id: string, choice: 'need' | 'want') {
    markToolPracticed('needs-wants');
    setGuesses((prev) => ({ ...prev, [id]: choice }));
  }

  function toggleCart(id: string) {
    markToolPracticed('needs-wants');
    setCart((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function resetAll() {
    setGuesses({});
    setCart(['lunch', 'notebooks']);
  }

  const classifiedCount = Object.keys(guesses).length;
  const correctCount = NEED_WANT_ITEMS.filter(
    (item) => guesses[item.id] === item.category,
  ).length;

  const cartItems = NEED_WANT_ITEMS.filter((item) => cart.includes(item.id));
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price, 0);
  const remainingBudget = WEEKLY_BUDGET - cartTotal;

  const allNeeds = NEED_WANT_ITEMS.filter((i) => i.category === 'need');
  const pickedNeedsCount = allNeeds.filter((i) => cart.includes(i.id)).length;
  const overBudget = remainingBudget < 0;

  return (
    <div className="sim-layout">
      <div className="sim-panel">
        <div className="sim-panel-head">
          <h4>1. Sort Needs vs. Wants</h4>
          <button type="button" className="sim-reset-btn" onClick={resetAll}>
            Reset
          </button>
        </div>
        <p className="sim-hint" style={{ marginBottom: '1rem' }}>
          Tap <strong>Need</strong> or <strong>Want</strong> for each item, then check the box
          to pack it into your {formatCurrency(WEEKLY_BUDGET)} weekly shopping cart!
        </p>

        <div className="sim-sort-list">
          {NEED_WANT_ITEMS.map((item) => {
            const guess = guesses[item.id];
            const isCorrect = guess === item.category;
            const inCart = cart.includes(item.id);
            return (
              <div key={item.id} className="sim-sort-item">
                <div className="sim-sort-top">
                  <label className="sim-cart-check">
                    <input
                      type="checkbox"
                      checked={inCart}
                      onChange={() => toggleCart(item.id)}
                    />
                    <span>
                      {item.emoji} <strong>{item.label}</strong>
                    </span>
                  </label>
                  <span className="sim-price-pill">{formatCurrency(item.price)}</span>
                </div>

                <div className="sim-sort-actions">
                  <button
                    type="button"
                    className={`sim-mini-btn${guess === 'need' ? ' active' : ''}`}
                    onClick={() => classify(item.id, 'need')}
                  >
                    Need
                  </button>
                  <button
                    type="button"
                    className={`sim-mini-btn${guess === 'want' ? ' active' : ''}`}
                    onClick={() => classify(item.id, 'want')}
                  >
                    Want
                  </button>
                  {guess && (
                    <span
                      className={`sim-badge ${isCorrect ? 'good' : 'bad'}`}
                    >
                      {isCorrect ? '✓ Spot on!' : `Actually a ${item.category}`}
                    </span>
                  )}
                </div>
                {guess && <p className="sim-hint">{item.reason}</p>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="sim-panel">
        <h4 style={{ marginBottom: '1rem' }}>2. Your Smart Shopping Cart</h4>
        <div className="sim-stats-grid">
          <StatTile
            label="Budget Left"
            value={formatCurrency(remainingBudget)}
            sub={`Out of ${formatCurrency(WEEKLY_BUDGET)} budget`}
            tone={overBudget ? 'warn' : 'success'}
          />
          <StatTile
            label="Sorting Score"
            value={`${correctCount} / ${NEED_WANT_ITEMS.length}`}
            sub={`${classifiedCount} sorted so far`}
            tone="accent"
          />
          <StatTile
            label="Needs Covered"
            value={`${pickedNeedsCount} / ${allNeeds.length}`}
            sub="Pack essentials first"
            tone={pickedNeedsCount === allNeeds.length ? 'success' : 'default'}
          />
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          <div className="sim-field-head">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              Budget Used ({formatCurrency(cartTotal)} / {formatCurrency(WEEKLY_BUDGET)})
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{
                width: `${Math.min(100, (cartTotal / WEEKLY_BUDGET) * 100)}%`,
                background: overBudget ? 'var(--error)' : 'var(--accent)',
              }}
            />
          </div>
        </div>

        <div className="sim-cart-summary">
          <h5>Items in Cart ({cartItems.length})</h5>
          {cartItems.length === 0 ? (
            <p className="sim-hint">Your cart is empty—select items on the left.</p>
          ) : (
            <ul>
              {cartItems.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.emoji} {item.label}{' '}
                    <em className="sim-tag-inline">{item.category}</em>
                  </span>
                  <strong>{formatCurrency(item.price)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ marginTop: '1.2rem' }}>
          {overBudget ? (
            <InsightBox tone="warn" icon="fa-triangle-exclamation" title="Over Budget!">
              You spent {formatCurrency(Math.abs(remainingBudget))} too much. Try removing a
              <strong> Want</strong> so you can afford all your Needs!
            </InsightBox>
          ) : pickedNeedsCount === allNeeds.length ? (
            <InsightBox tone="success" icon="fa-circle-check" title="Smart Shopper!">
              You covered every single Need and still stayed inside your{' '}
              {formatCurrency(WEEKLY_BUDGET)} budget—with {formatCurrency(remainingBudget)}{' '}
              left to put in your Save jar!
            </InsightBox>
          ) : (
            <InsightBox tone="info" icon="fa-lightbulb" title="Needs Come First">
              You still have {allNeeds.length - pickedNeedsCount} essential Need(s) missing
              from your cart. Try adding all Needs before choosing Wants.
            </InsightBox>
          )}
        </div>
      </div>
    </div>
  );
}
