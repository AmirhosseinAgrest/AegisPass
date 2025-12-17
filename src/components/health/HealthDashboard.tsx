import { useMemo, useState } from 'react'
import { PasswordEntry, PasswordHealthResult } from '../../types'
import { analyzePasswordHealth, getHealthIssues, getHealthScoreGradient, getHealthScoreLabel } from '../../utils/health'
import { HealthCard } from './HealthCard'
import { PasswordHealthItem } from './PasswordHealthItem'
import { BreachChecker } from './BreachChecker'
import { Card } from '../common/Card'
import { ShieldIcon, AlertIcon, RefreshIcon, KeyIcon, CheckIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

interface HealthDashboardProps {
  entries: PasswordEntry[]
  onEditEntry: (entry: PasswordEntry) => void
}

export function HealthDashboard({ entries, onEditEntry }: HealthDashboardProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'weak' | 'reused' | 'old' | 'compromised'>('all')
  const [compromisedEntries, setCompromisedEntries] = useState<PasswordEntry[]>([])

  const healthResult: PasswordHealthResult = useMemo(() => {
    const result = analyzePasswordHealth(entries)
    result.compromisedPasswords = compromisedEntries
    return result
  }, [entries, compromisedEntries])

  const issues = useMemo(() => getHealthIssues(healthResult), [healthResult])

  const filteredIssues = useMemo(() => {
    if (selectedFilter === 'all') return issues
    return issues.filter(issue => issue.type === selectedFilter)
  }, [issues, selectedFilter])

  const handleBreachedFound = (breached: PasswordEntry[]) => {
    setCompromisedEntries(breached)
  }

  const filters = [
    { id: 'all' as const, label: 'All Issues', count: issues.length },
    { id: 'compromised' as const, label: 'Breached', count: compromisedEntries.length },
    { id: 'weak' as const, label: 'Weak', count: healthResult.weakPasswords.length },
    { id: 'reused' as const, label: 'Reused', count: healthResult.reusedPasswords.size },
    { id: 'old' as const, label: 'Old', count: healthResult.oldPasswords.length },
  ]

  return (
    <div className="space-y-4">
      <Card className="relative overflow-hidden">
        <div className={cn(
          'absolute inset-0 opacity-10 bg-gradient-to-br',
          getHealthScoreGradient(healthResult.healthScore)
        )} />
        
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-dark-200 dark:text-dark-700"
              />
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="url(#healthGradient)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(healthResult.healthScore / 100) * 226} 226`}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={healthResult.healthScore >= 60 ? '#22c55e' : '#ef4444'} />
                  <stop offset="100%" stopColor={healthResult.healthScore >= 60 ? '#10b981' : '#f97316'} />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-dark-900 dark:text-dark-100">
                {healthResult.healthScore}
              </span>
            </div>
          </div>
          
          <div className="flex-1">
            <h3 className="text-lg font-bold text-dark-900 dark:text-dark-100">
              {getHealthScoreLabel(healthResult.healthScore)}
            </h3>
            <p className="text-sm text-dark-500 dark:text-dark-400">
              {healthResult.totalPasswords} passwords analyzed
            </p>
            {healthResult.recommendations.length > 0 && (
              <p className="text-xs text-dark-500 dark:text-dark-400 mt-2">
                {healthResult.recommendations[0]}
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <HealthCard
          title="Weak"
          value={healthResult.weakPasswords.length}
          subtitle="passwords"
          icon={<AlertIcon size={18} className="text-white" />}
          color={healthResult.weakPasswords.length > 0 ? 'red' : 'green'}
          onClick={() => setSelectedFilter('weak')}
        />
        <HealthCard
          title="Reused"
          value={healthResult.reusedPasswords.size}
          subtitle="groups"
          icon={<RefreshIcon size={18} className="text-white" />}
          color={healthResult.reusedPasswords.size > 0 ? 'orange' : 'green'}
          onClick={() => setSelectedFilter('reused')}
        />
        <HealthCard
          title="Old"
          value={healthResult.oldPasswords.length}
          subtitle="6+ months"
          icon={<KeyIcon size={18} className="text-white" />}
          color={healthResult.oldPasswords.length > 0 ? 'yellow' : 'green'}
          onClick={() => setSelectedFilter('old')}
        />
        <HealthCard
          title="Safe"
          value={entries.length - issues.length}
          subtitle="passwords"
          icon={<CheckIcon size={18} className="text-white" />}
          color="green"
        />
      </div>

      <BreachChecker entries={entries} onBreachedFound={handleBreachedFound} />

      {issues.length > 0 && (
        <Card padding="sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-dark-900 dark:text-dark-100 text-sm">
              Security Issues
            </h3>
            <span className="text-xs text-dark-500 dark:text-dark-400">
              {filteredIssues.length} issue{filteredIssues.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-3">
            {filters.map(filter => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all',
                  selectedFilter === filter.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300'
                )}
              >
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
            {filteredIssues.map((issue, index) => (
              <PasswordHealthItem
                key={`${issue.entry.id}-${issue.type}-${index}`}
                issue={issue}
                onFix={() => onEditEntry(issue.entry)}
              />
            ))}
          </div>
        </Card>
      )}

      {issues.length === 0 && entries.length > 0 && (
        <Card>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldIcon size={32} className="text-green-500" />
            </div>
            <h3 className="font-semibold text-dark-900 dark:text-dark-100 mb-1">
              All Clear!
            </h3>
            <p className="text-sm text-dark-500 dark:text-dark-400">
              Your passwords are in great shape
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}