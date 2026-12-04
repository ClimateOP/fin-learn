export function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function formatCurrency(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatCompactCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10_000_000) return `₹${(safe / 10_000_000).toFixed(1)}Cr`;
  if (safe >= 100_000) return `₹${(safe / 100_000).toFixed(1)}L`;
  if (safe >= 1_000) return `₹${Math.round(safe / 1_000)}k`;
  return `₹${Math.round(safe)}`;
}

export function formatMonths(totalMonths: number): string {
  const m = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(m / 12);
  const rem = m % 12;
  if (years === 0) return `${rem} mo${rem === 1 ? '' : 's'}`;
  if (rem === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years} yr${years === 1 ? '' : 's'} ${rem} mo${rem === 1 ? '' : 's'}`;
}

/* -------------------------------------------------------------------------- */
/* 1. Kids: 3-Jar Allowance Splitter & Goal Tracker                           */
/* -------------------------------------------------------------------------- */
export interface AllowanceJarInput {
  weeklyAllowance: number;
  extraWeekly: number;
  savePct: number;
  spendPct: number;
  sharePct: number;
  goalAmount: number;
  currentSaved: number;
}

export interface AllowanceJarResult {
  totalWeekly: number;
  weeklySave: number;
  weeklySpend: number;
  weeklyShare: number;
  yearlySave: number;
  remainingGoal: number;
  weeksToGoal: number | null;
  boostedWeeksToGoal: number | null;
  weeksSavedByBoost: number;
  progressPct: number;
}

export function calculateAllowanceJars(
  input: AllowanceJarInput,
): AllowanceJarResult {
  const weeklyAllowance = clampNum(input.weeklyAllowance, 0, 10000);
  const extraWeekly = clampNum(input.extraWeekly, 0, 10000);
  const totalWeekly = weeklyAllowance + extraWeekly;

  const rawSave = clampNum(input.savePct, 0, 100);
  const rawSpend = clampNum(input.spendPct, 0, 100);
  const rawShare = clampNum(input.sharePct, 0, 100);
  const sum = rawSave + rawSpend + rawShare || 100;

  const saveRatio = rawSave / sum;
  const spendRatio = rawSpend / sum;
  const shareRatio = rawShare / sum;

  const weeklySave = totalWeekly * saveRatio;
  const weeklySpend = totalWeekly * spendRatio;
  const weeklyShare = totalWeekly * shareRatio;

  const goalAmount = clampNum(input.goalAmount, 1, 100000);
  const currentSaved = clampNum(input.currentSaved, 0, 100000);
  const remainingGoal = Math.max(0, goalAmount - currentSaved);

  const weeksToGoal =
    remainingGoal === 0
      ? 0
      : weeklySave > 0
        ? Math.ceil(remainingGoal / weeklySave)
        : null;

  const boostedSaveRatio = Math.min(1, saveRatio + 0.1);
  const boostedWeeklySave = totalWeekly * boostedSaveRatio;
  const boostedWeeksToGoal =
    remainingGoal === 0
      ? 0
      : boostedWeeklySave > 0
        ? Math.ceil(remainingGoal / boostedWeeklySave)
        : null;

  const weeksSavedByBoost =
    weeksToGoal !== null && boostedWeeksToGoal !== null
      ? Math.max(0, weeksToGoal - boostedWeeksToGoal)
      : 0;

  return {
    totalWeekly,
    weeklySave,
    weeklySpend,
    weeklyShare,
    yearlySave: weeklySave * 52,
    remainingGoal,
    weeksToGoal,
    boostedWeeksToGoal,
    weeksSavedByBoost,
    progressPct: Math.min(100, Math.round((currentSaved / goalAmount) * 100)),
  };
}

/* -------------------------------------------------------------------------- */
/* 2. Kids: Needs vs. Wants Decision Challenge                                */
/* -------------------------------------------------------------------------- */
export interface NeedWantItem {
  id: string;
  label: string;
  emoji: string;
  price: number;
  category: 'need' | 'want';
  reason: string;
}

export const NEED_WANT_ITEMS: NeedWantItem[] = [
  {
    id: 'lunch',
    label: 'Healthy School Tiffin',
    emoji: '🍎',
    price: 60,
    category: 'need',
    reason: 'Nutritious food keeps your body and brain fueled to learn and play.',
  },
  {
    id: 'notebooks',
    label: 'Notebooks & Pencils',
    emoji: '📓',
    price: 90,
    category: 'need',
    reason: 'School supplies are essential for your classes and homework.',
  },
  {
    id: 'jacket',
    label: 'School Raincoat',
    emoji: '🧥',
    price: 150,
    category: 'need',
    reason: 'Monsoon-ready clothing protects your health when walking to school.',
  },
  {
    id: 'toothbrush',
    label: 'Toothpaste & Brush',
    emoji: '🪥',
    price: 50,
    category: 'need',
    reason: 'Daily hygiene items keep you healthy and avoid costly dental visits.',
  },
  {
    id: 'game-skin',
    label: 'Video Game Skin Pack',
    emoji: '🎮',
    price: 180,
    category: 'want',
    reason: 'Cosmetic game upgrades are fun, but you can still play without them.',
  },
  {
    id: 'mystery-toy',
    label: 'Mystery Toy Box',
    emoji: '🎁',
    price: 150,
    category: 'want',
    reason: 'Surprise toys are exciting, but not something you need to live or learn.',
  },
  {
    id: 'soda-candy',
    label: 'Chocolates & Cold Drink',
    emoji: '🍭',
    price: 80,
    category: 'want',
    reason: 'Special treats are a classic want—great occasionally after needs are covered.',
  },
  {
    id: 'stickers',
    label: 'Holographic Stickers',
    emoji: '✨',
    price: 60,
    category: 'want',
    reason: 'Cool for decorating, though totally optional.',
  },
];

/* -------------------------------------------------------------------------- */
/* 3. Teens/Adults: 50/30/20 Budget Builder                                   */
/* -------------------------------------------------------------------------- */
export type BudgetCategory = 'needs' | 'wants' | 'savings';

export interface BudgetLineItem {
  id: string;
  label: string;
  category: BudgetCategory;
  amount: number;
}

export interface BudgetSummary {
  income: number;
  needsTotal: number;
  wantsTotal: number;
  savingsTotal: number;
  totalAllocated: number;
  remaining: number;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
  annualSavings: number;
  status: 'balanced' | 'overspent' | 'low-savings' | 'high-wants';
}

export function calculateBudget503020(
  monthlyIncome: number,
  items: BudgetLineItem[],
): BudgetSummary {
  const income = clampNum(monthlyIncome, 0, 1_000_000);
  let needsTotal = 0;
  let wantsTotal = 0;
  let savingsTotal = 0;

  for (const item of items) {
    const val = clampNum(item.amount, 0, 1_000_000);
    if (item.category === 'needs') needsTotal += val;
    else if (item.category === 'wants') wantsTotal += val;
    else savingsTotal += val;
  }

  const totalAllocated = needsTotal + wantsTotal + savingsTotal;
  const remaining = income - totalAllocated;
  const denom = income > 0 ? income : Math.max(1, totalAllocated);

  const needsPct = Math.round((needsTotal / denom) * 100);
  const wantsPct = Math.round((wantsTotal / denom) * 100);
  const savingsPct = Math.round((savingsTotal / denom) * 100);

  let status: BudgetSummary['status'] = 'balanced';
  if (remaining < 0) status = 'overspent';
  else if (savingsPct < 15) status = 'low-savings';
  else if (wantsPct > 35) status = 'high-wants';

  return {
    income,
    needsTotal,
    wantsTotal,
    savingsTotal,
    totalAllocated,
    remaining,
    needsPct,
    wantsPct,
    savingsPct,
    annualSavings: savingsTotal * 12,
    status,
  };
}

/* -------------------------------------------------------------------------- */
/* 4. Teens/Adults: Compound Interest Time Machine                            */
/* -------------------------------------------------------------------------- */
export interface CompoundPoint {
  year: number;
  contributed: number;
  interestEarned: number;
  balance: number;
  delayedBalance: number;
}

export interface CompoundResult {
  finalBalance: number;
  totalContributed: number;
  totalInterest: number;
  delayedFinalBalance: number;
  costOfWaiting: number;
  crossoverYear: number | null;
  series: CompoundPoint[];
}

function simulateCompoundSeries(
  initialAmount: number,
  monthlyContribution: number,
  annualRatePct: number,
  years: number,
) {
  const monthlyRate = clampNum(annualRatePct, 0, 50) / 100 / 12;
  let balance = clampNum(initialAmount, 0, 10_000_000);
  let contributed = balance;
  const yearlyBalances: { year: number; contributed: number; balance: number }[] = [
    { year: 0, contributed, balance },
  ];

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
      contributed += monthlyContribution;
    }
    yearlyBalances.push({ year: y, contributed, balance });
  }
  return yearlyBalances;
}

export function calculateCompoundInterest(input: {
  initialAmount: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  delayYears: number;
}): CompoundResult {
  const initialAmount = clampNum(input.initialAmount, 0, 10_000_000);
  const monthlyContribution = clampNum(input.monthlyContribution, 0, 1_000_000);
  const annualRatePct = clampNum(input.annualRatePct, 0, 40);
  const years = Math.round(clampNum(input.years, 1, 60));
  const delayYears = Math.round(clampNum(input.delayYears, 0, years - 1));

  const mainSeries = simulateCompoundSeries(
    initialAmount,
    monthlyContribution,
    annualRatePct,
    years,
  );
  const delayedActiveYears = Math.max(0, years - delayYears);
  const delayedRaw =
    delayedActiveYears > 0
      ? simulateCompoundSeries(
          initialAmount,
          monthlyContribution,
          annualRatePct,
          delayedActiveYears,
        )
      : [{ year: 0, contributed: 0, balance: 0 }];

  let crossoverYear: number | null = null;
  const series: CompoundPoint[] = mainSeries.map((pt) => {
    const interestEarned = Math.max(0, pt.balance - pt.contributed);
    if (crossoverYear === null && pt.year > 0 && interestEarned > pt.contributed) {
      crossoverYear = pt.year;
    }
    const delayedIdx = pt.year - delayYears;
    const delayedBalance =
      delayedIdx < 0
        ? 0
        : (delayedRaw[Math.min(delayedIdx, delayedRaw.length - 1)]?.balance ?? 0);
    return {
      year: pt.year,
      contributed: pt.contributed,
      interestEarned,
      balance: pt.balance,
      delayedBalance,
    };
  });

  const last = series[series.length - 1];
  return {
    finalBalance: last.balance,
    totalContributed: last.contributed,
    totalInterest: last.interestEarned,
    delayedFinalBalance: last.delayedBalance,
    costOfWaiting: Math.max(0, last.balance - last.delayedBalance),
    crossoverYear,
    series,
  };
}

/* -------------------------------------------------------------------------- */
/* 5. Teens/Adults: Credit Card Minimum Payment Trap                          */
/* -------------------------------------------------------------------------- */
export interface CreditScenarioOutcome {
  months: number;
  totalInterest: number;
  totalPaid: number;
  capped: boolean;
  insufficientPayment: boolean;
  timeline: { month: number; balance: number }[];
}

export interface CreditTrapResult {
  minimumPlan: CreditScenarioOutcome;
  fixedPlan: CreditScenarioOutcome;
  interestSaved: number;
  monthsSaved: number;
}

function runSingleCardPayoff(
  purchaseAmount: number,
  aprPct: number,
  getMonthlyPayment: (balanceWithInterest: number, currentBalance: number) => number,
): CreditScenarioOutcome {
  const MAX_MONTHS = 600;
  let balance = clampNum(purchaseAmount, 1, 1_000_000);
  const monthlyRate = clampNum(aprPct, 0, 100) / 100 / 12;
  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;
  let insufficientPayment = false;
  const timeline: { month: number; balance: number }[] = [{ month: 0, balance }];

  while (balance > 0.01 && months < MAX_MONTHS) {
    const interest = balance * monthlyRate;
    const balanceWithInterest = balance + interest;
    const planned = getMonthlyPayment(balanceWithInterest, balance);

    if (planned <= interest + 0.01 && balance > 0.01) {
      insufficientPayment = true;
    }

    const payment = Math.min(balanceWithInterest, Math.max(0, planned));
    if (payment <= 0) break;

    balance = balanceWithInterest - payment;
    totalInterest += interest;
    totalPaid += payment;
    months += 1;
    timeline.push({ month: months, balance: Math.max(0, balance) });
  }

  return {
    months,
    totalInterest,
    totalPaid,
    capped: balance > 0.01,
    insufficientPayment,
    timeline,
  };
}

export function calculateCreditCardTrap(input: {
  purchaseAmount: number;
  aprPct: number;
  minPct: number;
  minFloor: number;
  fixedPayment: number;
}): CreditTrapResult {
  const purchaseAmount = clampNum(input.purchaseAmount, 50, 100_000);
  const aprPct = clampNum(input.aprPct, 0, 60);
  const minPct = clampNum(input.minPct, 1, 20);
  const minFloor = clampNum(input.minFloor, 10, 500);
  const fixedPayment = clampNum(input.fixedPayment, 10, 50_000);

  const minimumPlan = runSingleCardPayoff(purchaseAmount, aprPct, (withInt, cur) =>
    Math.min(withInt, Math.max(minFloor, cur * (minPct / 100))),
  );
  const fixedPlan = runSingleCardPayoff(purchaseAmount, aprPct, (withInt) =>
    Math.min(withInt, fixedPayment),
  );

  return {
    minimumPlan,
    fixedPlan,
    interestSaved: Math.max(0, minimumPlan.totalInterest - fixedPlan.totalInterest),
    monthsSaved: Math.max(0, minimumPlan.months - fixedPlan.months),
  };
}

/* -------------------------------------------------------------------------- */
/* 6. Adults: Emergency Fund Runway Calculator                                */
/* -------------------------------------------------------------------------- */
export interface EmergencyFundResult {
  monthlyEssentials: number;
  targetAmount: number;
  currentRunwayMonths: number;
  shortfall: number;
  monthsToGoal: number | null;
  progressPct: number;
}

export function calculateEmergencyFund(input: {
  housing: number;
  food: number;
  utilitiesTransport: number;
  otherEssentials: number;
  currentSavings: number;
  monthlyContribution: number;
  targetMonths: number;
}): EmergencyFundResult {
  const monthlyEssentials =
    clampNum(input.housing, 0, 500_000) +
    clampNum(input.food, 0, 500_000) +
    clampNum(input.utilitiesTransport, 0, 500_000) +
    clampNum(input.otherEssentials, 0, 500_000);

  const currentSavings = clampNum(input.currentSavings, 0, 10_000_000);
  const monthlyContribution = clampNum(input.monthlyContribution, 0, 1_000_000);
  const targetMonths = clampNum(input.targetMonths, 1, 24);

  const targetAmount = monthlyEssentials * targetMonths;
  const currentRunwayMonths =
    monthlyEssentials > 0 ? currentSavings / monthlyEssentials : 0;
  const shortfall = Math.max(0, targetAmount - currentSavings);
  const monthsToGoal =
    shortfall === 0
      ? 0
      : monthlyContribution > 0
        ? Math.ceil(shortfall / monthlyContribution)
        : null;

  const progressPct =
    targetAmount > 0
      ? Math.min(100, Math.round((currentSavings / targetAmount) * 100))
      : 100;

  return {
    monthlyEssentials,
    targetAmount,
    currentRunwayMonths,
    shortfall,
    monthsToGoal,
    progressPct,
  };
}

/* -------------------------------------------------------------------------- */
/* 7. Adults: Debt Payoff Simulator (Snowball vs. Avalanche)                  */
/* -------------------------------------------------------------------------- */
export interface DebtItem {
  id: string;
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

export interface StrategySimulation {
  strategy: 'avalanche' | 'snowball';
  months: number;
  totalInterest: number;
  totalPaid: number;
  capped: boolean;
  payoffOrder: { name: string; month: number }[];
  timeline: { month: number; totalBalance: number }[];
}

export interface DebtPayoffComparison {
  avalanche: StrategySimulation;
  snowball: StrategySimulation;
  interestSavedByAvalanche: number;
  monthsSavedByAvalanche: number;
  totalInitialDebt: number;
  totalMinPayments: number;
}

function runDebtStrategy(
  debts: DebtItem[],
  extraMonthlyPayment: number,
  strategy: 'avalanche' | 'snowball',
): StrategySimulation {
  const MAX_MONTHS = 600;
  const active = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({
      ...d,
      balance: clampNum(d.balance, 0, 10_000_000),
      apr: clampNum(d.apr, 0, 99),
      minPayment: clampNum(d.minPayment, 1, 1_000_000),
      paidOff: false,
    }));

  const totalBudget =
    active.reduce((sum, d) => sum + d.minPayment, 0) +
    clampNum(extraMonthlyPayment, 0, 1_000_000);

  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const payoffOrder: { name: string; month: number }[] = [];
  const timeline: { month: number; totalBalance: number }[] = [
    {
      month: 0,
      totalBalance: active.reduce((sum, d) => sum + d.balance, 0),
    },
  ];

  while (active.some((d) => d.balance > 0.01) && months < MAX_MONTHS) {
    months += 1;

    // 1. Accrue monthly interest
    for (const d of active) {
      if (d.balance <= 0.01) continue;
      const interest = d.balance * (d.apr / 100 / 12);
      d.balance += interest;
      totalInterest += interest;
    }

    // 2. Pay required minimums first
    let remainingBudget = totalBudget;
    for (const d of active) {
      if (d.balance <= 0.01) continue;
      const minDue = Math.min(d.balance, d.minPayment, remainingBudget);
      d.balance -= minDue;
      remainingBudget -= minDue;
      totalPaid += minDue;
      if (d.balance <= 0.01 && !d.paidOff) {
        d.balance = 0;
        d.paidOff = true;
        payoffOrder.push({ name: d.name, month: months });
      }
    }

    // 3. Apply remaining budget (extra + freed minimums) in strategy order
    const targets = active
      .filter((d) => d.balance > 0.01)
      .sort((a, b) =>
        strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance,
      );

    for (const target of targets) {
      if (remainingBudget <= 0.01) break;
      const extraPay = Math.min(target.balance, remainingBudget);
      target.balance -= extraPay;
      remainingBudget -= extraPay;
      totalPaid += extraPay;
      if (target.balance <= 0.01 && !target.paidOff) {
        target.balance = 0;
        target.paidOff = true;
        payoffOrder.push({ name: target.name, month: months });
      }
    }

    const totalBalance = active.reduce((sum, d) => sum + d.balance, 0);
    timeline.push({ month: months, totalBalance });
  }

  return {
    strategy,
    months,
    totalInterest,
    totalPaid,
    capped: active.some((d) => d.balance > 0.01),
    payoffOrder,
    timeline,
  };
}

export function simulateDebtPayoff(
  debts: DebtItem[],
  extraMonthlyPayment: number,
): DebtPayoffComparison {
  const avalanche = runDebtStrategy(debts, extraMonthlyPayment, 'avalanche');
  const snowball = runDebtStrategy(debts, extraMonthlyPayment, 'snowball');
  return {
    avalanche,
    snowball,
    interestSavedByAvalanche: Math.max(
      0,
      snowball.totalInterest - avalanche.totalInterest,
    ),
    monthsSavedByAvalanche: Math.max(0, snowball.months - avalanche.months),
    totalInitialDebt: debts.reduce((s, d) => s + Math.max(0, d.balance), 0),
    totalMinPayments: debts.reduce((s, d) => s + Math.max(0, d.minPayment), 0),
  };
}

/* -------------------------------------------------------------------------- */
/* 8. Adults: Retirement & Investment Growth Planner                          */
/* -------------------------------------------------------------------------- */
export interface RetirementPoint {
  age: number;
  contributed: number;
  employerMatch: number;
  growth: number;
  balance: number;
}

export interface RetirementResult {
  yearsToGrow: number;
  finalBalance: number;
  totalYourContributions: number;
  totalEmployerMatch: number;
  totalGrowth: number;
  estimatedMonthlyIncome: number;
  series: RetirementPoint[];
}

export function calculateRetirementProjection(input: {
  currentAge: number;
  retireAge: number;
  currentSavings: number;
  monthlyContribution: number;
  employerMatchPct: number;
  annualReturnPct: number;
  withdrawalRatePct?: number;
}): RetirementResult {
  const currentAge = Math.round(clampNum(input.currentAge, 16, 85));
  const retireAge = Math.round(
    clampNum(input.retireAge, currentAge + 1, 95),
  );
  const yearsToGrow = retireAge - currentAge;
  const currentSavings = clampNum(input.currentSavings, 0, 20_000_000);
  const monthlyContribution = clampNum(input.monthlyContribution, 0, 100_000);
  const employerMatchPct = clampNum(input.employerMatchPct, 0, 200);
  const monthlyRate = clampNum(input.annualReturnPct, 0, 25) / 100 / 12;
  const withdrawalRatePct = clampNum(input.withdrawalRatePct ?? 4, 1, 10);

  let balance = currentSavings;
  let yourContrib = currentSavings;
  let matchContrib = 0;
  const monthlyMatch = monthlyContribution * (employerMatchPct / 100);

  const series: RetirementPoint[] = [
    {
      age: currentAge,
      contributed: yourContrib,
      employerMatch: 0,
      growth: 0,
      balance,
    },
  ];

  for (let y = 1; y <= yearsToGrow; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution + monthlyMatch;
      yourContrib += monthlyContribution;
      matchContrib += monthlyMatch;
    }
    const growth = Math.max(0, balance - yourContrib - matchContrib);
    series.push({
      age: currentAge + y,
      contributed: yourContrib,
      employerMatch: matchContrib,
      growth,
      balance,
    });
  }

  const totalGrowth = Math.max(0, balance - yourContrib - matchContrib);
  const estimatedMonthlyIncome = (balance * (withdrawalRatePct / 100)) / 12;

  return {
    yearsToGrow,
    finalBalance: balance,
    totalYourContributions: yourContrib,
    totalEmployerMatch: matchContrib,
    totalGrowth,
    estimatedMonthlyIncome,
    series,
  };
}
