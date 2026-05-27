import Link from "next/link";
import { TelegramIcon, WhatsAppIcon, MailIcon, BRAND_COLORS } from "../utilities/BrandIcons";

export function AgencyFooter() {
  return (
    <footer className="section-spacing">
      <div className="max-container">
        <div className="neumorphic-raised rounded-3xl p-10 md:p-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-1">
              <Link
                href="/"
                className="headline-font text-xl font-medium block mb-3"
              >
                WebDesigner
              </Link>
              <p className="text-sm leading-relaxed text-muted">
                Создаем цифровые решения для бизнеса
              </p>
              <div className="flex gap-3 mt-6">
                {/* TODO: подставить ссылку на рабочий Telegram-бот */}
                <a href="https://t.me/WebDesigner_ru_bot" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:opacity-85" style={{ background: BRAND_COLORS.telegram }} aria-label="Telegram">
                  <TelegramIcon size={18} />
                </a>
                {/* TODO: подставить ссылку на WhatsApp Business */}
                <a href="#" className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:opacity-85" style={{ background: BRAND_COLORS.whatsapp }} aria-label="WhatsApp">
                  <WhatsAppIcon size={18} />
                </a>
              </div>
            </div>

            <div>
              <p className="label-font text-xs uppercase font-medium mb-5">
                Услуги
              </p>
              <ul className="flex flex-col gap-3">
                <li>
                  <Link href="/services" className="footer-link">
                    Лендинг
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="footer-link">
                    Бизнес-сайт
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="footer-link">
                    Интернет-магазин
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="footer-link">
                    Веб-платформа
                  </Link>
                </li>
                <li>
                  <Link href="/calculator" className="footer-link">
                    Калькулятор
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="label-font text-xs uppercase font-medium mb-5">
                Компания
              </p>
              <ul className="flex flex-col gap-3">
                <li>
                  <Link href="/about" className="footer-link">
                    О нас
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="footer-link">
                    Портфолио
                  </Link>
                </li>
                <li>
                  <Link href="/process" className="footer-link">
                    Процесс работы
                  </Link>
                </li>
                <li>
                  <Link href="/client/login" className="footer-link">
                    Личный кабинет
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="label-font text-xs uppercase font-medium mb-5">
                Контакты
              </p>
              <ul className="flex flex-col gap-3">
                <li>
                  <a href="mailto:hello@webdesigner.ru" className="text-sm font-medium flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: BRAND_COLORS.email }}><MailIcon size={14} /></span>
                    hello@webdesigner.ru
                  </a>
                </li>
                <li>
                  {/* TODO: подставить ссылку на рабочий Telegram-бот */}
                  <a href="https://t.me/WebDesigner_ru_bot" target="_blank" rel="noopener noreferrer" className="text-sm font-medium flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: BRAND_COLORS.telegram }}><TelegramIcon size={14} /></span>
                    Telegram
                  </a>
                </li>
                <li>
                  {/* TODO: подставить ссылку на WhatsApp Business */}
                  <a href="#" className="text-sm font-medium flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: BRAND_COLORS.whatsapp }}><WhatsAppIcon size={14} /></span>
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="section-divider mb-8" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted">
              &copy; 2026 WebDesigner. Все права защищены.
              <span className="hidden md:inline">
                {" · "}ООО «Платформа24» · ИНН 7719472781 · ОГРН 5177746034824
              </span>
            </p>
            <div className="flex gap-6">
              <Link href="/privacy" className="footer-link">
                Политика конфиденциальности
              </Link>
              <Link href="/offer" className="footer-link">
                Оферта
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
