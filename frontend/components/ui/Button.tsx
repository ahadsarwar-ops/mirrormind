import React from 'react'
import Link from 'next/link'

interface ButtonProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'luxury'
  size?: 'sm' | 'md' | 'lg'
  href?: string
  onClick?: () => void
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
  style?: React.CSSProperties
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  style,
}: ButtonProps) {
  const baseStyles = 'font-light rounded-sm transition-all duration-400 inline-flex items-center justify-center gap-2.5 relative overflow-hidden group btn-press'
  
  const variants = {
    primary: 'bg-mind-violet hover:bg-mind-violet-dark text-white active:scale-[0.98] transition-all hover-lift-smooth',
    secondary: 'bg-white/10 text-white border border-white/20 hover:bg-white/20 hover:border-white/30 smooth-transition hover-lift-smooth',
    outline: 'bg-transparent border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/30 smooth-transition hover-lift-smooth',
    ghost: 'bg-transparent text-white/60 hover:bg-white/10 hover:text-white smooth-transition',
    luxury: 'bg-gradient-to-r from-mind-violet to-mind-violet-light text-white hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]',
  }
  
  const sizes = {
    sm: 'px-5 py-2.5 text-sm tracking-wide',
    md: 'px-7 py-3.5 text-base tracking-wide',
    lg: 'px-9 py-4 text-lg tracking-wide',
  }
  
  const styles = `${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`
  
  if (href && !disabled) {
    return (
      <Link href={href} className={styles} style={style}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={styles}
      style={style}
    >
      {children}
    </button>
  )
}
