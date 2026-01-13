import React from 'react'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  variant?: 'default' | 'luxury'
}

export default function Textarea({
  label,
  error,
  helperText,
  variant = 'default',
  className = '',
  ...props
}: TextareaProps) {
  const baseStyles = 'w-full px-4 py-3 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-0 resize-none'
  
  const variants = {
    default: 'border-luxury-300 bg-white text-luxury-900 placeholder:text-luxury-400 focus:border-primary-500 focus:ring-primary-500/20',
    luxury: 'border-luxury-200 bg-luxury-50 text-luxury-900 placeholder:text-luxury-400 focus:border-primary-500 focus:ring-primary-500/20 focus:bg-white',
  }

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-luxury-700 mb-2">
          {label}
        </label>
      )}
      <textarea
        className={`${baseStyles} ${variants[variant]} ${error ? 'border-red-500 focus:ring-red-500/20' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-2 text-sm text-luxury-500">{helperText}</p>
      )}
    </div>
  )
}


