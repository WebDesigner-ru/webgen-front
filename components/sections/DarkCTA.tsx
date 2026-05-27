import Link from "next/link";

interface DarkCTAProps {
  subtitle: string;
  title: string;
  description: string;
  primaryText: string;
  primaryHref: string;
  secondaryText?: string;
  secondaryHref?: string;
}

export function DarkCTA({
  subtitle,
  title,
  description,
  primaryText,
  primaryHref,
  secondaryText,
  secondaryHref,
}: DarkCTAProps) {
  return (
    <section className="w-full py-20">
      <div className="max-container">
        <div
          className="relative rounded-3xl overflow-hidden px-8 md:px-16 py-14 md:py-20 text-center"
          style={{
            background: "rgba(255, 255, 255, 0.12)",
            backdropFilter: "blur(40px) saturate(180%)",
            WebkitBackdropFilter: "blur(40px) saturate(180%)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), 0 20px 60px rgba(0,0,0,0.1)",
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none rounded-t-3xl" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)" }} />

          <div className="relative z-10 flex flex-col items-center gap-6">
            <h2 className="webild-subheadline gradient-text-animated">{subtitle}</h2>
            <div className="webild-headline text-white headline-font">{title}</div>
            <p className="text-base text-white/60 max-w-lg">{description}</p>

            <div className="flex flex-wrap justify-center gap-4 mt-4">
              <Link href={primaryHref} className="btn-primary-dark">
                {primaryText}
              </Link>
              {secondaryText && secondaryHref && (
                <Link href={secondaryHref} className="btn-gradient-border-dark inline-flex items-center gap-2">
                  {secondaryText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
