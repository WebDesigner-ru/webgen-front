interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div className={`liquid-glass-card p-8 ${className}`}>
      {children}
    </div>
  );
}
