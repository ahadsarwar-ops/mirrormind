export default function Skeleton({ className = '', ...props }: { className?: string; [key: string]: any }) {
  return (
    <div
      className={`animate-pulse bg-white/10 rounded ${className}`}
      {...props}
    />
  )
}

