import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'success' | 'warning' | 'info' | 'luxury'
  className?: string
}

export default function Badge({ 
  children, 
  variant = 'primary',
  className = '' 
}: BadgeProps) {
  const variants = {
    primary: 'bg-blue-50 text-blue-700 border border-blue-200',
    success: 'bg-green-50 text-green-700 border border-green-200',
    warning: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
    luxury: 'bg-pink-50 text-pink-700 border border-pink-200',
  }
  
  return (
    <span className={`
      inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium
      ${variants[variant]}
      ${className}
    `}>
      {children}
    </span>
  )
}
