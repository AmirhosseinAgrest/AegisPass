
import { cn } from '../../utils/cn'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  showValue?: boolean
  className?: string
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  className,
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <label className="text-sm font-medium text-dark-700 dark:text-dark-200">
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm font-mono font-semibold text-primary-500">
              {value}
            </span>
          )}
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 bg-dark-200 dark:bg-dark-600 rounded-full appearance-none cursor-pointer slider-thumb"
          style={{
            background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${percentage}%, ${
              document.documentElement.classList.contains('dark') ? '#475569' : '#e2e8f0'
            } ${percentage}%, ${
              document.documentElement.classList.contains('dark') ? '#475569' : '#e2e8f0'
            } 100%)`,
          }}
        />
      </div>
      <style>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0ea5e9, #8b5cf6);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(14, 165, 233, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .slider-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 3px 10px rgba(14, 165, 233, 0.5);
        }
        .slider-thumb::-webkit-slider-thumb:active {
          transform: scale(0.95);
        }
        .slider-thumb::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border: none;
          border-radius: 50%;
          background: linear-gradient(135deg, #0ea5e9, #8b5cf6);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(14, 165, 233, 0.4);
        }
      `}</style>
    </div>
  )
}