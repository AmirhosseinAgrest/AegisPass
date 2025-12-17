
import { Category, CATEGORIES } from '../../types'
import { cn } from '../../utils/cn'

interface CategoryFilterProps {
  selected: Category
  onChange: (category: Category) => void
  counts: Record<Category, number>
}

export function CategoryFilter({ selected, onChange, counts }: CategoryFilterProps) {
  const allCategories: { id: Category; label: string; color: string }[] = [
    { id: 'all', label: 'All', color: 'bg-primary-500' },
    ...CATEGORIES
  ]

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
      {allCategories.map((category) => {
        const count = counts[category.id] || 0
        const isSelected = selected === category.id

        return (
          <button
            key={category.id}
            onClick={() => onChange(category.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200',
              isSelected
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-dark-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-dark-200 dark:hover:bg-dark-600'
            )}
          >
            <span className={cn(
              'w-2 h-2 rounded-full',
              isSelected ? 'bg-white' : category.color
            )} />
            {category.label}
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded-md',
              isSelected
                ? 'bg-white/20 text-white'
                : 'bg-dark-200 dark:bg-dark-600 text-dark-500 dark:text-dark-400'
            )}>
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}