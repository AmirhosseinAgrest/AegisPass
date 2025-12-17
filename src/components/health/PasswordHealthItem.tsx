
import { HealthIssue, getCategoryInfo } from '../../types'
import { getIssueIcon, getIssueSeverityColor } from '../../utils/health'
import { cn } from '../../utils/cn'
interface PasswordHealthItemProps {
  issue: HealthIssue
  onFix: () => void
}

export function PasswordHealthItem({ issue, onFix }: PasswordHealthItemProps) {
  const categoryInfo = getCategoryInfo(issue.entry.category)

  return (
    <div className={cn(
      'p-3 rounded-xl border transition-all duration-200',
      getIssueSeverityColor(issue.severity)
    )}>
      <div className="flex items-start gap-3">
        <span className="text-xl">{getIssueIcon(issue.type)}</span>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-medium text-sm truncate">
              {issue.entry.title}
            </p>
            <span className={cn(
              'text-[10px] font-medium px-1.5 py-0.5 rounded-full text-white shrink-0',
              categoryInfo.color
            )}>
              {categoryInfo.label}
            </span>
          </div>
          <p className="text-xs opacity-80 mt-0.5">
            {issue.details}
          </p>
          <p className="text-xs opacity-60 mt-1">
            {issue.entry.username}
          </p>
        </div>

        <button
          onClick={onFix}
          className="shrink-0 px-3 py-1.5 text-xs font-medium bg-white dark:bg-dark-800 rounded-lg shadow-sm hover:shadow transition-all"
        >
          Fix
        </button>
      </div>
    </div>
  )
}