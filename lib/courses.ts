import type { AgeGroup } from './auth';

export type ToolId =
  | 'allowance-jars'
  | 'needs-wants'
  | 'budget-builder'
  | 'compound-interest'
  | 'credit-trap'
  | 'emergency-fund'
  | 'debt-payoff'
  | 'retirement-planner';

export interface Course {
  topic: string;
  difficulty: string;
  emoji: string;
  summary: string;
  toolId: ToolId;
}

export interface ToolMeta {
  id: ToolId;
  title: string;
  shortTitle: string;
  ageGroup: AgeGroup;
  emoji: string;
  icon: string;
  description: string;
  primaryCourseTopic: string;
  primaryCourseDifficulty: string;
}

export const COURSES: Record<AgeGroup, Course[]> = {
  kids: [
    {
      topic: 'What is money?',
      difficulty: 'Beginner',
      emoji: '🪙',
      summary: 'How money works, where it comes from, and why people trade with it.',
      toolId: 'allowance-jars',
    },
    {
      topic: 'Saving vs. spending',
      difficulty: 'Beginner',
      emoji: '🐷',
      summary: 'Balance buying things today with saving up for bigger goals.',
      toolId: 'allowance-jars',
    },
    {
      topic: 'Needs vs. wants',
      difficulty: 'Beginner',
      emoji: '🧠',
      summary: 'Tell essential must-haves apart from fun nice-to-haves.',
      toolId: 'needs-wants',
    },
  ],
  teens: [
    {
      topic: 'Budgeting your allowance',
      difficulty: 'Beginner',
      emoji: '📒',
      summary: 'Give every rupee a job with a simple 50/30/20 pocket-money plan.',
      toolId: 'budget-builder',
    },
    {
      topic: 'How bank accounts work',
      difficulty: 'Intermediate',
      emoji: '🏦',
      summary: 'Savings accounts, UPI, debit cards, and earning bank interest safely.',
      toolId: 'budget-builder',
    },
    {
      topic: 'Intro to investing',
      difficulty: 'Intermediate',
      emoji: '📈',
      summary: 'See how compounding and SIPs turn small early deposits into huge growth.',
      toolId: 'compound-interest',
    },
    {
      topic: 'Understanding credit',
      difficulty: 'Advanced',
      emoji: '💳',
      summary: 'How credit scores, EMIs, APR, and minimum dues really work.',
      toolId: 'credit-trap',
    },
  ],
  adults: [
    {
      topic: 'Building an emergency fund',
      difficulty: 'Beginner',
      emoji: '🛟',
      summary: 'Calculate your monthly runway and build a 3–6 month cushion.',
      toolId: 'emergency-fund',
    },
    {
      topic: 'Stocks, bonds & mutual funds',
      difficulty: 'Intermediate',
      emoji: '📊',
      summary: 'Diversify across Indian equities, debt funds & FDs, and project SIP growth.',
      toolId: 'compound-interest',
    },
    {
      topic: 'Retirement planning basics',
      difficulty: 'Intermediate',
      emoji: '🧓',
      summary: 'Plan monthly SIPs, EPF/NPS contributions, and sustainable retirement income.',
      toolId: 'retirement-planner',
    },
    {
      topic: 'Taxes & deductions 101',
      difficulty: 'Advanced',
      emoji: '🧾',
      summary: 'Understand Indian tax slabs, exemptions, and planning your take-home pay.',
      toolId: 'budget-builder',
    },
    {
      topic: 'Debt payoff strategies',
      difficulty: 'Advanced',
      emoji: '⚖️',
      summary: 'Compare Snowball vs. Avalanche to clear cards and EMIs faster.',
      toolId: 'debt-payoff',
    },
  ],
};

export const TOOLS: ToolMeta[] = [
  {
    id: 'allowance-jars',
    title: '3-Jar Allowance Splitter & Goal Tracker',
    shortTitle: '3-Jar Splitter',
    ageGroup: 'kids',
    emoji: '🏺',
    icon: 'fa-jar',
    description:
      'Split your allowance into Spend, Save, and Share jars and see how many weeks it takes to buy your goal.',
    primaryCourseTopic: 'Saving vs. spending',
    primaryCourseDifficulty: 'Beginner',
  },
  {
    id: 'needs-wants',
    title: 'Needs vs. Wants Budget Challenge',
    shortTitle: 'Needs vs. Wants',
    ageGroup: 'kids',
    emoji: '🛒',
    icon: 'fa-basket-shopping',
    description:
      'Sort everyday items into Needs or Wants, then pack a smart shopping cart without blowing your budget.',
    primaryCourseTopic: 'Needs vs. wants',
    primaryCourseDifficulty: 'Beginner',
  },
  {
    id: 'budget-builder',
    title: '50/30/20 Interactive Budget Builder',
    shortTitle: '50/30/20 Budget',
    ageGroup: 'teens',
    emoji: '📒',
    icon: 'fa-chart-pie',
    description:
      'Map your income across Needs (50%), Wants (30%), and Savings (20%) with instant feedback on balance.',
    primaryCourseTopic: 'Budgeting your allowance',
    primaryCourseDifficulty: 'Beginner',
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest Time Machine',
    shortTitle: 'Compound Growth',
    ageGroup: 'teens',
    emoji: '⏳',
    icon: 'fa-chart-line',
    description:
      'Visualize how money snowballs over time—and see the real rupee cost of waiting 5 or 10 years to start.',
    primaryCourseTopic: 'Intro to investing',
    primaryCourseDifficulty: 'Intermediate',
  },
  {
    id: 'credit-trap',
    title: 'Credit Card Minimum Payment Trap',
    shortTitle: 'Credit Trap',
    ageGroup: 'teens',
    emoji: '💳',
    icon: 'fa-credit-card',
    description:
      'Compare paying only the minimum vs. a fixed monthly payment to see how APR quietly multiplies debt.',
    primaryCourseTopic: 'Understanding credit',
    primaryCourseDifficulty: 'Advanced',
  },
  {
    id: 'emergency-fund',
    title: 'Emergency Fund Runway Calculator',
    shortTitle: 'Emergency Runway',
    ageGroup: 'adults',
    emoji: '🛟',
    icon: 'fa-shield-halved',
    description:
      'Add up essential monthly expenses to measure how many months your safety net covers and plan your target.',
    primaryCourseTopic: 'Building an emergency fund',
    primaryCourseDifficulty: 'Beginner',
  },
  {
    id: 'debt-payoff',
    title: 'Debt Payoff: Snowball vs. Avalanche',
    shortTitle: 'Debt Payoff Lab',
    ageGroup: 'adults',
    emoji: '⚖️',
    icon: 'fa-scale-balanced',
    description:
      'Add your loans or cards and compare Debt Avalanche vs. Debt Snowball side-by-side to save interest.',
    primaryCourseTopic: 'Debt payoff strategies',
    primaryCourseDifficulty: 'Advanced',
  },
  {
    id: 'retirement-planner',
    title: 'Retirement & Investment Growth Planner',
    shortTitle: 'Retirement Planner',
    ageGroup: 'adults',
    emoji: '🧓',
    icon: 'fa-umbrella-beach',
    description:
      'Model monthly SIPs, EPF/employer match, and compound returns to estimate your retirement corpus.',
    primaryCourseTopic: 'Retirement planning basics',
    primaryCourseDifficulty: 'Intermediate',
  },
];

export const AGE_TRACK_LABEL: Record<AgeGroup, string> = {
  kids: 'Kids (8–12)',
  teens: 'Teens (13–19)',
  adults: 'Adults (20+)',
};

export function getToolById(id?: string | null): ToolMeta | undefined {
  if (!id) return undefined;
  return TOOLS.find((t) => t.id === id);
}

export function getToolForTopic(topic: string, ageGroup?: AgeGroup): ToolMeta {
  const normalized = topic.trim().toLowerCase();
  const allCourses = Object.values(COURSES).flat();
  const matchedCourse = allCourses.find(
    (c) => c.topic.toLowerCase() === normalized,
  );
  if (matchedCourse) {
    const found = getToolById(matchedCourse.toolId);
    if (found) return found;
  }

  // Keyword fallback for custom topics or direct URL parameters
  if (normalized.includes('debt') || normalized.includes('loan')) {
    return getToolById('debt-payoff')!;
  }
  if (normalized.includes('credit') || normalized.includes('apr')) {
    return getToolById('credit-trap')!;
  }
  if (normalized.includes('retire') || normalized.includes('401')) {
    return getToolById('retirement-planner')!;
  }
  if (normalized.includes('emergency') || normalized.includes('safety')) {
    return getToolById('emergency-fund')!;
  }
  if (normalized.includes('invest') || normalized.includes('stock') || normalized.includes('compound')) {
    return getToolById('compound-interest')!;
  }
  if (normalized.includes('need') || normalized.includes('want')) {
    return getToolById('needs-wants')!;
  }
  if (normalized.includes('budget') || normalized.includes('bank')) {
    return getToolById('budget-builder')!;
  }

  if (ageGroup === 'kids') return getToolById('allowance-jars')!;
  if (ageGroup === 'teens') return getToolById('budget-builder')!;
  return getToolById('compound-interest')!;
}
