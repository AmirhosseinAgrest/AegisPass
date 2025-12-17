
import { cn } from '../../utils/cn'

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  tooltip?: string
}

export function IconButton({
  children,
  variant = 'ghost',
  size = 'md',
  tooltip,
  className,
  ...props
}: IconButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-90'

  const variants = {
    primary: 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 focus:ring-primary-500 shadow-lg shadow-primary-500/25',
    secondary: 'bg-dark-100 dark:bg-dark-700 text-dark-700 dark:text-dark-100 hover:bg-dark-200 dark:hover:bg-dark-600 focus:ring-dark-400 border border-dark-200 dark:border-dark-600',
    ghost: 'text-dark-500 dark:text-dark-400 hover:bg-dark-100 dark:hover:bg-dark-700 hover:text-dark-700 dark:hover:text-dark-200 focus:ring-dark-400',
    danger: 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 focus:ring-red-500',
  }

  const sizes = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  }

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      title={tooltip}
      {...props}
    >
      {children}
    </button>
  )
}