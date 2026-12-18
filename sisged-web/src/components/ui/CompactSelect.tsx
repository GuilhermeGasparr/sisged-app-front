import type { SelectHTMLAttributes } from 'react'

type Option = { value: string; label: string }

type CompactSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  options: Option[]
  placeholder?: string
  'aria-label': string
}

export function CompactSelect({ options, placeholder, className = '', ...props }: CompactSelectProps) {
  return (
    <select
      className={`h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:opacity-50 ${className}`}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
