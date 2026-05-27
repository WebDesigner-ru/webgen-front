"use client";

import { useState, useRef, useEffect, useCallback, type FormEvent } from "react";
import { RevealSection } from "../animations/RevealSection";
import { submitContactForm } from "../../lib/api";

/* ---- Custom Select ---- */
function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  hasError?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o) => o.value === value);

  const errorShadow = "inset 8px 8px 24px rgba(239,68,68,0.15), inset -8px -8px 24px rgba(255,255,255,0.8), 0 0 0 3px rgba(239,68,68,0.4)";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="neumorphic-inset-soft rounded-xl p-4 text-sm outline-none w-full text-left flex items-center justify-between"
        style={hasError ? { boxShadow: errorShadow } : {}}
      >
        <span className={selected ? "text-slate-700" : "text-slate-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <span
          className="material-symbols-outlined text-base text-slate-400 transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        >
          expand_more
        </span>
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 card-neu-light rounded-xl overflow-hidden" style={{ boxShadow: "0 12px 40px rgba(0,0,0,0.12)" }}>
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                value === opt.value
                  ? "bg-blue-500/10 text-blue-600 font-medium"
                  : "text-slate-700 hover:bg-white/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const submitGuard = useRef(false);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (submitGuard.current) return;
    const newErrors: Record<string, boolean> = {};
    if (!name.trim()) newErrors.name = true;
    const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!email.trim() || !emailOK) newErrors.email = true;
    if (!projectType) newErrors.projectType = true;
    if (!consent) newErrors.consent = true;
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    submitGuard.current = true;
    setErrors({}); setSubmitError(false); setIsSubmitting(true);
    try {
      const msg = phone.trim() ? `Телефон: ${phone.trim()}\n\n${message.trim()}` : message.trim();
      await submitContactForm({ name: name.trim(), email: email.trim(), company: company.trim() || undefined, project_type: projectType, budget: budget || undefined, message: msg });
      setSubmitted(true);
    } catch { setSubmitError(true); submitGuard.current = false; } finally { setIsSubmitting(false); }
  }, [name, email, phone, company, projectType, budget, message, consent]);

  function clearError(field: string) { setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; }); }

  const projectOptions = [
    { value: "landing", label: "Лендинг" },
    { value: "business", label: "Бизнес-сайт" },
    { value: "ecommerce", label: "Интернет-магазин" },
    { value: "platform", label: "Веб-платформа" },
    { value: "unsure", label: "Не уверен" },
  ];
  const budgetOptions = [
    { value: "", label: "Не указан" },
    { value: "lt50", label: "до 50 000 ₽" },
    { value: "50-100", label: "50 000 – 100 000 ₽" },
    { value: "100-200", label: "100 000 – 200 000 ₽" },
    { value: "200-500", label: "200 000 – 500 000 ₽" },
    { value: "500-1m", label: "500 000 – 1 000 000 ₽" },
    { value: "gt1m", label: "от 1 000 000 ₽" },
    { value: "unsure", label: "Ещё не определились" },
  ];

  const inputCls = "neumorphic-inset-soft rounded-xl p-4 text-sm outline-none w-full";
  const errorShadow = "inset 8px 8px 24px rgba(239,68,68,0.15), inset -8px -8px 24px rgba(255,255,255,0.8), 0 0 0 3px rgba(239,68,68,0.4)";

  return (
    <section id="contact" className="scroll-mt-20 pt-[100px] pb-[216px]">
      <div className="max-container">
        <div className="mb-10">
          <h2 className="headline-font text-3xl md:text-4xl font-normal">Расскажите о проекте</h2>
        </div>

        <RevealSection>
          <div className="card-neu-light p-8 md:p-10 max-w-3xl mx-auto">
                <div>
                  {submitted ? (
                    <div className="flex flex-col items-center text-center gap-6 py-12">
                      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                        <span className="material-symbols-outlined text-3xl text-emerald-500">check_circle</span>
                      </div>
                      <div>
                        <h3 className="headline-font text-2xl font-normal mb-2">Заявка отправлена!</h3>
                        <p className="text-sm text-muted">Мы ответим в ближайшее время</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="headline-font text-xl font-medium mb-8 text-slate-800">
                        Оставить заявку
                      </h3>
                      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label htmlFor="contact-name" className="label-font text-xs uppercase font-medium text-slate-500">Имя</label>
                            <input id="contact-name" type="text" placeholder="Ваше имя" value={name}
                              onChange={(e) => { setName(e.target.value); clearError("name"); }}
                              className={inputCls}
                              style={errors.name ? { boxShadow: errorShadow } : {}}
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label htmlFor="contact-email" className="label-font text-xs uppercase font-medium text-slate-500">Email</label>
                            <input id="contact-email" type="email" required placeholder="email@example.com" value={email}
                              onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
                              className={inputCls}
                              style={errors.email ? { boxShadow: errorShadow } : {}}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label htmlFor="contact-phone" className="label-font text-xs uppercase font-medium text-slate-500">Телефон <span className="font-normal normal-case tracking-normal">(необязательно)</span></label>
                            <input id="contact-phone" type="tel" placeholder="+7 (___) ___-__-__" value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className={inputCls}
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="label-font text-xs uppercase font-medium text-slate-500">Тип проекта</label>
                            <CustomSelect
                              value={projectType}
                              onChange={(v) => { setProjectType(v); clearError("projectType"); }}
                              options={projectOptions}
                              placeholder="Выберите тип"
                              hasError={errors.projectType}
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="label-font text-xs uppercase font-medium text-slate-500">Бюджет <span className="font-normal normal-case tracking-normal">(необязательно)</span></label>
                            <CustomSelect
                              value={budget}
                              onChange={setBudget}
                              options={budgetOptions}
                              placeholder="Укажите бюджет"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label htmlFor="contact-company" className="label-font text-xs uppercase font-medium text-slate-500">Компания <span className="font-normal normal-case tracking-normal">(необязательно)</span></label>
                          <input id="contact-company" type="text" placeholder="Название компании" value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className={inputCls}
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label htmlFor="contact-message" className="label-font text-xs uppercase font-medium text-slate-500">Сообщение</label>
                          <textarea id="contact-message" rows={3} placeholder="Расскажите о проекте..." value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className={`${inputCls} resize-none`}
                          />
                        </div>

                        <div className="flex items-start gap-3">
                          <button type="button" onClick={() => { setConsent(!consent); clearError("consent"); }}
                            role="checkbox" aria-checked={consent} aria-label="Согласие на обработку персональных данных"
                            className="neumorphic-inset w-5 h-5 rounded-md flex-shrink-0 mt-0.5 flex items-center justify-center cursor-pointer"
                            style={errors.consent ? { boxShadow: errorShadow } : {}}
                          >
                            {consent && <span className="material-symbols-outlined text-sm leading-none text-blue-500">check</span>}
                          </button>
                          <label className="text-sm cursor-pointer leading-relaxed text-slate-500" onClick={() => { setConsent(!consent); clearError("consent"); }}>Согласен на обработку персональных данных</label>
                        </div>

                        {submitError && <p className="text-sm text-red-500 text-center">Ошибка отправки. Попробуйте позже.</p>}

                        <button type="submit" disabled={isSubmitting}
                          className="btn-primary w-full flex items-center justify-center gap-2 mt-1 disabled:opacity-60"
                        >
                          {isSubmitting ? "Отправка..." : "Отправить заявку"}
                          {!isSubmitting && <span className="material-symbols-outlined text-lg leading-none">send</span>}
                        </button>
                      </form>
                    </>
                  )}
                </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
