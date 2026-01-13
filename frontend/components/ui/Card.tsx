import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  padding?: 'sm' | 'md' | 'lg' | 'xl' | 'none'
  variant?: 'default' | 'luxury'
  style?: React.CSSProperties
}

export default function Card({ 
  children, 
  className = '', 
  hover = false,
  padding = 'md',
  variant = 'default',
  style
}: CardProps) {
  const paddings = {
    sm: 'p-5',
    md: 'p-7',
    lg: 'p-9',
    xl: 'p-12',
    none: '',
  }

  const variants = {
    default: 'bg-white backdrop-blur-md border border-gray-200 rounded-2xl shadow-md',
    luxury: 'bg-white rounded-2xl shadow-lg border border-gray-200',
  }
  
  return (
    <div 
      className={`
        ${variants[variant]}
        ${paddings[padding]}
        ${hover ? 'hover:shadow-luxury-lg hover-lift smooth-transition cursor-pointer' : ''}
        ${className}
      `}
      style={style}
    >
      {children}
    </div>
  )
}
