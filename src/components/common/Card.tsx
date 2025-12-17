
import { cn } from '../../utils/cn'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  onClick?: () => void
}

export function Card({
  children,
  className,
  hover = false,
  padding = 'md',
  onClick,
}: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  }

  return (
    <div
      className={cn(
        'bg-white dark:bg-dark-800 rounded-2xl border border-dark-100 dark:border-dark-700 transition-all duration-200',
        hover && 'hover:shadow-lg hover:shadow-dark-200/50 dark:hover:shadow-dark-900/50 hover:border-dark-200 dark:hover:border-dark-600 cursor-pointer',
        paddingStyles[padding],
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}