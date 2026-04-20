"use client";

import { useState, useRef, useEffect } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
  variant?: "light" | "dark";
}

export function FAQAccordion({ items, variant = "light" }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => (
        <FAQItemRow
          key={i}
          item={item}
          isOpen={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
          variant={variant}
        />
      ))}
    </div>
  );
}

function FAQItemRow({
  item,
  isOpen,
  onToggle,
  variant,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
  variant: "light" | "dark";
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    } else {
      setHeight(0);
    }
  }, [isOpen]);

  const isDark = variant === "dark";

  return (
    <div
      role="button"
      tabIndex={0}
      className={`cursor-pointer transition-all duration-300 ${isDark ? "card-neu-dark" : "card-neu-light"}`}
      aria-expanded={isOpen}
      onClick={onToggle}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } }}
    >
      <div className="p-5 flex items-center justify-between">
        <span className={`text-base font-medium pr-4 ${isDark ? "text-white" : "text-[var(--text-primary)]"}`}>
          {item.question}
        </span>
        <span
          className={`material-symbols-outlined flex-shrink-0 transition-transform duration-300 ${isDark ? "text-blue-300" : "text-accent"}`}
          style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
        >
          add
        </span>
      </div>
      <div
        className="overflow-hidden"
        style={{
          height,
          transition: "height 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div ref={contentRef} className="px-5 pb-5">
          <p className={`text-sm leading-relaxed ${isDark ? "text-white/50" : "text-muted"}`}>
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}
