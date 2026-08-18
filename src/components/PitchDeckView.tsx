import React, { useState } from 'react';
import { PitchSlide, UserProfile } from '../types';
import { PITCH_DECK_SLIDES } from '../data/mockData';
import {
  Sparkles,
  Rocket,
  TrendingUp,
  Users,
  Send,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  DollarSign,
  Calculator,
  MessageSquare,
  ExternalLink,
  ShieldCheck,
  Lightbulb,
  Award,
  Loader2,
} from 'lucide-react';

interface PitchDeckViewProps {
  userProfile: UserProfile;
}

export const PitchDeckView: React.FC<PitchDeckViewProps> = ({ userProfile }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'slides' | 'calculator' | 'application' | 'ai_advisor'>('slides');

  // Revenue Calculator state
  const [mau, setMau] = useState(25000); // 25k users
  const [birthdayConversion, setBirthdayConversion] = useState(8); // 8% have active holidays/month
  const [avgGiftCheck, setAvgGiftCheck] = useState(8000); // 8000 rub
  const [affiliateRate, setAffiliateRate] = useState(6); // 6%
  const [crowdfundTakeRate, setCrowdfundTakeRate] = useState(3.5); // 3.5%

  // Application Generator state
  const [founderName, setFounderName] = useState(userProfile.displayName);
  const [telegramHandle, setTelegramHandle] = useState(userProfile.telegramHandle);
  const [botUsername, setBotUsername] = useState('@wishgram_bot');
  const [appUrl, setAppUrl] = useState(window.location.origin);
  const [lang, setLang] = useState<'ru' | 'en'>('ru');
  const [copiedApp, setCopiedApp] = useState(false);

  // AI Advisor Chat
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Привет! Я ваш AI-консультант по запуску и монетизации проектов в экосистеме Telegram & TON. Задайте любой вопрос: о подаче на гранты TON Foundation ($10k-$100k), монетизации через Telegram Stars или о том, как привлечь первых 10 000 пользователей!',
    },
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const currentSlide = PITCH_DECK_SLIDES[currentSlideIndex];

  // Calculator calculations
  const activeWishlistsPerMonth = Math.round((mau * birthdayConversion) / 100);
  const totalGiftsTurnover = activeWishlistsPerMonth * avgGiftCheck;
  const affiliateRevenue = (totalGiftsTurnover * (affiliateRate / 100)) * 0.6; // 60% via affiliate
  const crowdfundRevenue = (totalGiftsTurnover * (crowdfundTakeRate / 100)) * 0.4; // 40% via group pot
  const starsFeaturesRevenue = activeWishlistsPerMonth * 150; // 150 rub in Stars for customization
  const totalMonthlyRevenue = Math.round(affiliateRevenue + crowdfundRevenue + starsFeaturesRevenue);
  const annualARR = totalMonthlyRevenue * 12;

  const handleNextSlide = () => {
    if (currentSlideIndex < PITCH_DECK_SLIDES.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleAskAi = async (customPrompt?: string) => {
    const q = customPrompt || aiQuestion;
    if (!q.trim() || isAiLoading) return;

    const newMessages = [...aiMessages, { role: 'user' as const, text: q }];
    setAiMessages(newMessages);
    setAiQuestion('');
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai/pitch-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, userStage: 'MVP и презентация идеи' }),
      });
      const data = await res.json();
      setAiMessages([...newMessages, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setAiMessages([
        ...newMessages,
        {
          role: 'assistant',
          text: 'Для подачи проекта рекомендуется подать заявку в TON Grants (ton.org/grants) и каталог Telegram Apps Center. Готовый работающий прототип дает вам огромное преимущество перед простыми идеями!',
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const applicationTextRU = `Здравствуйте, команда TON Foundation и Telegram Apps Center!

Меня зовут ${founderName} (${telegramHandle}). Я представляю проект WishGram — виральный Telegram Mini App персонального виш-листа с глубокой интеграцией в профиль пользователя и режимом «Подарки сейчас».

🔹 ПРОБЛЕМА:
950+ млн пользователей Telegram ежедневно отмечают праздники, но выбор подарков остается неловким и неудобным процессом: люди дарят ненужные вещи или не знают, чего хочет именинник.

🔹 НАШЕ РЕШЕНИЕ:
1. Постоянная ссылка/кнопка виш-листа прямо в био и профиле Telegram.
2. Режим «Подарки сейчас» — за 14 дней до праздника профиль автоматически подсвечивает актуальные желания с обратным отсчетом.
3. Тайное бронирование подарков друзьями — исключает одинаковые подарки без спойлеров для именинника.
4. Сбор вскладчину на дорогие подарки с нативной поддержкой Telegram Stars и TON.

🔹 МОНЕТИЗАЦИЯ & ЭКОСИСТЕМА:
- Монетизация через Telegram Stars (кастомизация, премиум темы, сбор средств).
- E-Commerce партнерские комиссии (Affiliate) с маркетплейсов (Ozon, WB, Yandex Market).
- Высокая органическая виральность (K-factor > 2.5): каждый именинник приглашает от 5 до 10 друзей.

🚀 РАБОТАЮЩИЙ MVP / ПРОТОТИП:
Демо-версия Mini App: ${appUrl}
Бот в Telegram: ${botUsername}

Мы подаем заявку на участие в программе грантов TON Grants и каталоге Telegram Apps Center для масштабирования сервиса в глобальной аудитории Telegram.

Будем рады обсудить интеграцию и фичеринг!
С уважением,
${founderName} (${telegramHandle})`;

  const applicationTextEN = `Hello TON Foundation & Telegram Ecosystem Team!

My name is ${founderName} (${telegramHandle}). I am introducing WishGram — a viral Telegram Mini App for personal wishlists with seamless Telegram profile integration and a dynamic "Gifts Right Now" holiday mode.

🔹 THE PROBLEM:
Over 950M Telegram users celebrate birthdays, weddings, and milestones every day, yet gifting remains stressful and awkward. People often buy duplicate or unwanted items.

🔹 OUR SOLUTION:
1. Permanent wishlist link/widget pinned directly in the user's Telegram profile/bio.
2. "Gifts Right Now" Mode — 14 days before a birthday or holiday, the profile activates an urgent countdown highlighting top desires.
3. Secret Gift Booking — friends secretly reserve items so the birthday person gets a surprise without duplicate gifts.
4. Group Crowdfunding — friends can pool money together using Telegram Stars and TON.

🔹 MONETIZATION & TRACTION:
- Telegram Stars microtransactions (group pot collections, AI gift generator, premium cards).
- E-commerce Affiliate commissions with major marketplaces.
- Built-in social viral loop (K-factor > 2.5): every user invites 5-10 friends to view the wishlist.

🚀 WORKING MVP / DEMO:
Live TMA Web App: ${appUrl}
Bot Handle: ${botUsername}

We are applying for the TON Grants program and Telegram Apps Center listing to scale the product across the Telegram ecosystem.

Looking forward to your feedback and partnership!
Best regards,
${founderName} (${telegramHandle})`;

  const handleCopyApplication = () => {
    const text = lang === 'ru' ? applicationTextRU : applicationTextEN;
    navigator.clipboard.writeText(text);
    setCopiedApp(true);
    setTimeout(() => setCopiedApp(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12 animate-fadeIn">
      {/* Top Banner with Pitch & Strategy Guidance */}
      <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-purple-500/20 border border-amber-500/40 rounded-3xl p-5 sm:p-6 text-white shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-slate-950 font-black text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                💼 Бизнес-стратегия & Питч
              </span>
              <span className="text-xs text-amber-300 font-semibold">WishGram for Telegram</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5 leading-tight">
              Как продать и запустить эту идею в Telegram
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              В IT-индустрии идеи не покупают на словах. Но работающий прототип с понятной виральностью привлекает{' '}
              <strong className="text-amber-400">гранты от $10k до $100k от TON Foundation</strong>, партнерство с
              Telegram Apps Center и миллионы пользователей.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://ton.org/grants"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#2481cc] hover:bg-[#1c6eb3] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#2481cc]/20 transition-all"
            >
              <span>Подать в TON Grants</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-4 mt-4 border-t border-amber-500/20 text-xs">
          <button
            onClick={() => setActiveTab('slides')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'slides'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-[#17212b] text-slate-300 hover:bg-[#242f3d]'
            }`}
          >
            <Sparkles size={14} />
            <span>1. Питч-презентация (Слайды)</span>
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'calculator'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-[#17212b] text-slate-300 hover:bg-[#242f3d]'
            }`}
          >
            <Calculator size={14} />
            <span>2. Калькулятор дохода ($)</span>
          </button>

          <button
            onClick={() => setActiveTab('application')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'application'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-[#17212b] text-slate-300 hover:bg-[#242f3d]'
            }`}
          >
            <Send size={14} />
            <span>3. Готовое письмо / Заявка</span>
          </button>

          <button
            onClick={() => setActiveTab('ai_advisor')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'ai_advisor'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-[#17212b] text-slate-300 hover:bg-[#242f3d]'
            }`}
          >
            <MessageSquare size={14} className="text-purple-400" />
            <span>4. AI Советник по Telegram</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SLIDE PITCH DECK */}
      {activeTab === 'slides' && (
        <div className="space-y-4">
          <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl p-6 shadow-xl text-white relative min-h-[420px] flex flex-col justify-between">
            {/* Slide Header */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                  {currentSlide.badge} • Слайд {currentSlideIndex + 1} из {PITCH_DECK_SLIDES.length}
                </span>

                <div className="flex items-center gap-1">
                  {PITCH_DECK_SLIDES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlideIndex(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === currentSlideIndex ? 'w-6 bg-amber-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">{currentSlide.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">{currentSlide.subtitle}</p>

              {/* Main Content Paragraph */}
              <div className="mt-4 bg-[#0e1621] p-4 rounded-2xl border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed">
                {currentSlide.content}
              </div>

              {/* 3 Key Bullets */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                {currentSlide.bulletPoints.map((bp, i) => (
                  <div key={i} className="bg-[#242f3d]/60 border border-slate-700/60 p-3.5 rounded-2xl space-y-1">
                    {bp.metric && (
                      <div className="text-[11px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded inline-block">
                        {bp.metric}
                      </div>
                    )}
                    <h5 className="text-xs font-bold text-white mt-1">{bp.title}</h5>
                    <p className="text-[11px] text-slate-400 leading-snug">{bp.desc}</p>
                  </div>
                ))}
              </div>

              {/* Highlight Box */}
              {currentSlide.highlightBox && (
                <div className="mt-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 p-3.5 rounded-2xl text-xs space-y-1">
                  <div className="font-bold text-amber-300">{currentSlide.highlightBox.title}</div>
                  <p className="text-slate-300 text-[11px]">{currentSlide.highlightBox.text}</p>
                </div>
              )}
            </div>

            {/* Slide Navigation Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-[#242f3d] mt-6">
              <button
                onClick={handlePrevSlide}
                disabled={currentSlideIndex === 0}
                className="bg-[#242f3d] hover:bg-[#2b5278] disabled:opacity-30 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
                <span>Назад</span>
              </button>

              <span className="text-xs text-slate-400 font-medium">
                {currentSlideIndex + 1} / {PITCH_DECK_SLIDES.length}
              </span>

              <button
                onClick={handleNextSlide}
                disabled={currentSlideIndex === PITCH_DECK_SLIDES.length - 1}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-30 text-slate-950 px-5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-amber-500/20"
              >
                <span>Далее</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UNIT ECONOMICS & REVENUE CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl p-6 shadow-xl text-white space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <Calculator size={18} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Интерактивный расчет дохода (Unit Economics)</h3>
                <p className="text-xs text-slate-400">
                  Поиграйте с параметрами аудитории, чтобы показать инвесторам потенциал проекта
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sliders */}
            <div className="space-y-4 bg-[#0e1621] p-4 rounded-2xl border border-slate-800">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Активных пользователей в месяц (MAU):</span>
                  <span className="text-amber-400 font-bold">{mau.toLocaleString()} чел.</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="200000"
                  step="5000"
                  value={mau}
                  onChange={(e) => setMau(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Конверсия в активный виш-лист праздника:</span>
                  <span className="text-amber-400 font-bold">{birthdayConversion}% ({activeWishlistsPerMonth} виш-листов)</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="20"
                  step="1"
                  value={birthdayConversion}
                  onChange={(e) => setBirthdayConversion(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Средний чек подарков на 1 виш-лист:</span>
                  <span className="text-amber-400 font-bold">{avgGiftCheck.toLocaleString()} ₽</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="30000"
                  step="1000"
                  value={avgGiftCheck}
                  onChange={(e) => setAvgGiftCheck(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Комиссия партнерки маркетплейсов (Affiliate):</span>
                  <span className="text-emerald-400 font-bold">{affiliateRate}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  step="0.5"
                  value={affiliateRate}
                  onChange={(e) => setAffiliateRate(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Комиссия за сбор вскладчину:</span>
                  <span className="text-emerald-400 font-bold">{crowdfundTakeRate}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="0.5"
                  value={crowdfundTakeRate}
                  onChange={(e) => setCrowdfundTakeRate(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Results Card */}
            <div className="bg-gradient-to-br from-[#1c2c3d] via-[#1a2838] to-[#0e1621] p-5 rounded-2xl border border-amber-500/40 flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded">
                  Прогноз выручки сервиса
                </span>

                <div className="mt-4">
                  <div className="text-xs text-slate-400">Чистый доход в месяц (MRR):</div>
                  <div className="text-3xl sm:text-4xl font-black text-amber-400 mt-1">
                    {totalMonthlyRevenue.toLocaleString()} ₽
                    <span className="text-sm font-normal text-slate-400 ml-2">/ мес</span>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-slate-400">Годовой оборот (ARR):</div>
                  <div className="text-xl font-bold text-emerald-400">
                    ≈ {annualARR.toLocaleString()} ₽ / год ($
                    {Math.round(annualARR / 92).toLocaleString()})
                  </div>
                </div>

                {/* Breakdown */}
                <div className="mt-4 pt-4 border-t border-slate-700/80 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Маркетплейсы (CPA партнерка):</span>
                    <span className="font-bold text-white">{Math.round(affiliateRevenue).toLocaleString()} ₽</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Комиссия за сборы вскладчину:</span>
                    <span className="font-bold text-white">{Math.round(crowdfundRevenue).toLocaleString()} ₽</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Telegram Stars (Премиум фичи):</span>
                    <span className="font-bold text-white">{Math.round(starsFeaturesRevenue).toLocaleString()} ₽</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200 leading-snug">
                💡 <strong>Оценка стартапа:</strong> При таком темпе компания оценивается венчурными фондами Telegram в{' '}
                <strong>${Math.round((annualARR / 92) * 4).toLocaleString()} – $
                {Math.round((annualARR / 92) * 8).toLocaleString()}</strong> (множитель 4x–8x ARR).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: APPLICATION EMAIL GENERATOR */}
      {activeTab === 'application' && (
        <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl p-6 shadow-xl text-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Готовое письмо-заявка в TON Grants & Telegram</h3>
              <p className="text-xs text-slate-400">
                Заполните ваши данные и скопируйте официальное письмо для отправки в форму ton.org/grants или боту
              </p>
            </div>

            {/* Language toggle */}
            <div className="flex bg-[#0e1621] p-1 rounded-xl border border-slate-800 self-start">
              <button
                onClick={() => setLang('ru')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  lang === 'ru' ? 'bg-[#2481cc] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Русский (RU)
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  lang === 'en' ? 'bg-[#2481cc] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                English (EN)
              </button>
            </div>
          </div>

          {/* Quick Info Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0e1621] p-3.5 rounded-2xl border border-slate-800">
            <div>
              <label className="text-[10px] text-slate-400 font-semibold">Ваше имя / Фамилия</label>
              <input
                type="text"
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-2.5 py-1.5 rounded-lg mt-0.5 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-semibold">Ваш ник в Telegram</label>
              <input
                type="text"
                value={telegramHandle}
                onChange={(e) => setTelegramHandle(e.target.value)}
                className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-2.5 py-1.5 rounded-lg mt-0.5 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-semibold">Юзернейм бота</label>
              <input
                type="text"
                value={botUsername}
                onChange={(e) => setBotUsername(e.target.value)}
                className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-2.5 py-1.5 rounded-lg mt-0.5 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Generated Text Box */}
          <div className="relative">
            <textarea
              readOnly
              rows={14}
              value={lang === 'ru' ? applicationTextRU : applicationTextEN}
              className="w-full bg-[#0e1621] border border-slate-700 font-mono text-xs text-slate-200 p-4 rounded-2xl focus:outline-none resize-none leading-relaxed"
            />
            <button
              onClick={handleCopyApplication}
              className={`absolute top-4 right-4 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg ${
                copiedApp
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              }`}
            >
              {copiedApp ? (
                <>
                  <Check size={14} />
                  <span>Скопировано в буфер!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Скопировать письмо</span>
                </>
              )}
            </button>
          </div>

          {/* Useful Official Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <a
              href="https://ton.org/grants"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#242f3d] hover:bg-[#2b5278] p-3 rounded-xl border border-slate-700 flex items-center justify-between text-xs transition-colors"
            >
              <div>
                <div className="font-bold text-white">TON Grants Portal</div>
                <div className="text-[10px] text-slate-400">Гранты от $10k до $100k</div>
              </div>
              <ExternalLink size={14} className="text-[#2481cc]" />
            </a>

            <a
              href="https://t.me/tappsbot"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#242f3d] hover:bg-[#2b5278] p-3 rounded-xl border border-slate-700 flex items-center justify-between text-xs transition-colors"
            >
              <div>
                <div className="font-bold text-white">@tappsbot (Каталог)</div>
                <div className="text-[10px] text-slate-400">Публикация в Telegram Apps</div>
              </div>
              <ExternalLink size={14} className="text-[#2481cc]" />
            </a>

            <a
              href="https://core.telegram.org/bots/webapps"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#242f3d] hover:bg-[#2b5278] p-3 rounded-xl border border-slate-700 flex items-center justify-between text-xs transition-colors"
            >
              <div>
                <div className="font-bold text-white">Telegram Bot Docs</div>
                <div className="text-[10px] text-slate-400">Официальная документация TMA</div>
              </div>
              <ExternalLink size={14} className="text-[#2481cc]" />
            </a>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE AI STRATEGY ADVISOR */}
      {activeTab === 'ai_advisor' && (
        <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl p-6 shadow-xl text-white space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">AI-Консультант по экосистеме Telegram</h3>
              <p className="text-xs text-slate-400">
                Задайте любой вопрос о том, как презентовать, монетизировать и юридически оформить TMA
              </p>
            </div>
          </div>

          {/* Quick Prompt suggestions */}
          <div className="flex flex-wrap gap-1.5">
            {[
              'Как получить грант от TON Foundation?',
              'Как подключить оплату Telegram Stars?',
              'Как найти первых 1000 пользователей?',
              'Нужно ли юрлицо для запуска Mini App?',
            ].map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleAskAi(preset)}
                className="text-[11px] bg-[#242f3d] hover:bg-[#2b5278] text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Chat message box */}
          <div className="bg-[#0e1621] p-4 rounded-2xl border border-slate-800 max-h-[380px] overflow-y-auto space-y-3">
            {aiMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5">
                    AI
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#2481cc] text-white rounded-tr-none'
                      : 'bg-[#17212b] border border-slate-700 text-slate-200 rounded-tl-none whitespace-pre-line'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isAiLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                <Loader2 size={14} className="animate-spin text-purple-400" />
                <span>AI формулирует стратегический ответ...</span>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAi();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Спросите AI (например: как работает комиссия маркетплейсов?)..."
              className="flex-1 bg-[#242f3d] border border-slate-700 text-white text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={isAiLoading || !aiQuestion.trim()}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send size={14} />
              <span>Спросить</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
