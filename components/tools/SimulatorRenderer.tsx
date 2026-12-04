'use client';
import Link from 'next/link';
import { AGE_TRACK_LABEL, getToolById, type ToolId } from '@/lib/courses';
import AllowanceJarsTool from './AllowanceJarsTool';
import NeedsWantsTool from './NeedsWantsTool';
import BudgetBuilderTool from './BudgetBuilderTool';
import CompoundInterestTool from './CompoundInterestTool';
import CreditTrapTool from './CreditTrapTool';
import EmergencyFundTool from './EmergencyFundTool';
import DebtPayoffTool from './DebtPayoffTool';
import RetirementPlannerTool from './RetirementPlannerTool';

const TOOL_COMPONENTS: Record<ToolId, React.ComponentType> = {
  'allowance-jars': AllowanceJarsTool,
  'needs-wants': NeedsWantsTool,
  'budget-builder': BudgetBuilderTool,
  'compound-interest': CompoundInterestTool,
  'credit-trap': CreditTrapTool,
  'emergency-fund': EmergencyFundTool,
  'debt-payoff': DebtPayoffTool,
  'retirement-planner': RetirementPlannerTool,
};

export default function SimulatorRenderer({
  toolId,
  mode = 'standalone',
}: {
  toolId: ToolId;
  mode?: 'standalone' | 'embedded';
}) {
  const meta = getToolById(toolId);
  const ToolComponent = TOOL_COMPONENTS[toolId];

  if (!meta || !ToolComponent) return null;

  return (
    <div className="glass-card sim-shell">
      <div className="sim-shell-head">
        <div>
          <div className="sim-shell-badges">
            <span className="difficulty-tag" style={{ marginBottom: 0 }}>
              {mode === 'embedded' ? 'Hands-On Lab' : AGE_TRACK_LABEL[meta.ageGroup]}
            </span>
          </div>
          <h3 className="sim-shell-title">
            {meta.emoji} {meta.title}
          </h3>
          <p className="sim-shell-desc">{meta.description}</p>
        </div>

        <div className="sim-shell-actions">
          {mode === 'embedded' ? (
            <Link
              href={`/tools?tool=${encodeURIComponent(meta.id)}`}
              className="btn btn-ghost sim-sm-btn"
            >
              <i className="fa-solid fa-up-right-from-square"></i> Full Lab
            </Link>
          ) : (
            <Link
              href={`/course?topic=${encodeURIComponent(meta.primaryCourseTopic)}&difficulty=${encodeURIComponent(meta.primaryCourseDifficulty)}`}
              className="btn btn-ghost sim-sm-btn"
            >
              <i className="fa-solid fa-book-open"></i> Read Matching Course
            </Link>
          )}
        </div>
      </div>

      <ToolComponent />
    </div>
  );
}
