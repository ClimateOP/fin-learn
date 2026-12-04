'use client';
import React from 'react';

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  hint,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  hint?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="sim-field">
      <div className="sim-field-head">
        <label>{label}</label>
        <span className="sim-field-val">{displayValue}</span>
      </div>
      <input
        type="range"
        className="sim-slider"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="sim-hint">{hint}</p>}
    </div>
  );
}

export function NumberField({
  label,
  value,
  min = 0,
  max = 10000000,
  step = 1,
  prefix,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="form-group" style={{ marginBottom: '0.9rem' }}>
      <label>{label}</label>
      <div className="sim-input-wrap">
        {prefix && <span className="sim-affix">{prefix}</span>}
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            onChange(Number.isNaN(parsed) ? 0 : parsed);
          }}
        />
        {suffix && <span className="sim-affix">{suffix}</span>}
      </div>
    </div>
  );
}

export function StatTile({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'accent' | 'success' | 'warn';
}) {
  return (
    <div className={`result-stat sim-stat sim-stat-${tone}`}>
      <div className="lbl">{label}</div>
      <div className="num">{value}</div>
      {sub && <div className="sim-stat-sub">{sub}</div>}
    </div>
  );
}

export function InsightBox({
  tone = 'info',
  icon,
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'warn';
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`sim-insight sim-insight-${tone}`}>
      <i className={`fa-solid ${icon}`} aria-hidden="true"></i>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function PresetChips<T extends string>({
  options,
  active,
  onSelect,
}: {
  options: { id: T; label: string }[];
  active?: T;
  onSelect: (id: T) => void;
}) {
  return (
    <div className="sim-chips">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`sim-chip${active === opt.id ? ' active' : ''}`}
          onClick={() => onSelect(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
