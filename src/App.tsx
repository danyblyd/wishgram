import React, { useState, useMemo } from 'react';
import { UserProfile, WishItem, AppViewMode, CategoryFilter } from './types';
import { INITIAL_USER_PROFILE, INITIAL_WISH_ITEMS } from './data/mockData';
import { TelegramHeader } from './components/TelegramHeader';
import { UrgentHolidayBanner } from './components/UrgentHolidayBanner';
import { ProfileWidget } from './components/ProfileWidget';
import { WishCard } from './components/WishCard';
import { AddWishModal } from './components/AddWishModal';
import { SecretBookingModal } from './components/SecretBookingModal';
import { CrowdfundModal } from './components/CrowdfundModal';
import { TelegramStoryShareModal } from './components/TelegramStoryShareModal';
import { PitchDeckView } from './components/PitchDeckView';
import { LaunchBotModal } from './components/LaunchBotModal';
import {
  Plus,
  Sparkles,
  Flame,
  Gift,
  Users,
  Search,
  Filter,
  SlidersHorizontal,
  Share2,
  Calendar,
  Star,
  CheckCircle2,
  Smartphone,
  Maximize2,
} from 'lucide-react';

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISH_ITEMS);
  const [viewMode, setViewMode] = useState<AppViewMode>('owner');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUrgentFilterActive, setIsUrgentFilterActive] = useState(false);
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);

  // Modals state
  const [isAddWishOpen, setIsAddWishOpen] = useState(false);
  const [bookingItem, setBookingItem] = useState<WishItem | null>(null);
  const [crowdfundItem, setCrowdfundItem] = useState<WishItem | null>(null);
  const [isStoryShareOpen, setIsStoryShareOpen] = useState(false);
  const [isLaunchBotOpen, setIsLaunchBotOpen] = useState(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Calculate days left to upcoming holiday
  const daysLeft = useMemo(() => {
    const targetDateStr = userProfile.customHolidayDate || userProfile.birthDate;
    const target = new Date(targetDateStr);
    const now = new Date('2026-08-18T00:00:00'); // current date in environment
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }, [userProfile.customHolidayDate, userProfile.birthDate]);

  // Handlers
  const handleToggleUrgentMode = () => {
    setUserProfile((prev) => ({
      ...prev,
      isUrgentGiftsModeActive: !prev.isUrgentGiftsModeActive,
    }));
    showToast(
      !userProfile.isUrgentGiftsModeActive
        ? '⚡ Режим «Подарки сейчас» активирован!'
        : 'Режим «Подарки сейчас» выключен'
    );
  };

  const handleUpdateHoliday = (title: string, date: string) => {
    setUserProfile((prev) => ({
      ...prev,
      customHolidayTitle: title,
      customHolidayDate: date,
    }));
    showToast('Праздник и дата обновлены!');
  };

  const handleAddWish = (newItemData: Omit<WishItem, 'id' | 'createdAt' | 'status'>) => {
    const newItem: WishItem = {
      ...newItemData,
      id: `wish_${Date.now()}`,
      createdAt: Date.now(),
      status: 'available',
    };
    setWishes((prev) => [newItem, ...prev]);
    showToast('✨ Новое желание добавлено в виш-лист!');
  };

  const handleTogglePriority = (item: WishItem) => {
    setWishes((prev) =>
      prev.map((w) => {
        if (w.id === item.id) {
          const nextPriority = w.priority === 'urgent' ? 'normal' : 'urgent';
          return { ...w, priority: nextPriority };
        }
        return w;
      })
    );
    showToast(
      item.priority === 'urgent'
        ? 'Снято с режима «Подарки сейчас»'
        : '🔥 Добавлено в топ подарков к празднику!'
    );
  };

  const handleDeleteItem = (id: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
    showToast('Подарок удален из списка');
  };

  const handleConfirmSecretBooking = (
    itemId: string,
    friendName: string,
    isAnonymous: boolean,
    note: string
  ) => {
    setWishes((prev) =>
      prev.map((w) => {
        if (w.id === itemId) {
          return {
            ...w,
            status: 'reserved',
            reservedBy: {
              name: friendName,
              isAnonymous,
              secretNote: note,
              reservedAt: new Date().toISOString().split('T')[0],
            },
          };
        }
        return w;
      })
    );
    showToast('🤫 Подарок тайно забронирован! Именинник увидит сюрприз');
  };

  const handleConfirmCrowdfund = (
    itemId: string,
    contributorName: string,
    amount: number,
    note: string
  ) => {
    setWishes((prev) =>
      prev.map((w) => {
        if (w.id === itemId) {
          const currentRaised = w.crowdfundRaised || 0;
          const newRaised = currentRaised + amount;
          const newContrib = {
            id: `c_${Date.now()}`,
            name: contributorName,
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            amount,
            currency: '₽',
            date: 'Только что',
            note,
          };
          return {
            ...w,
            crowdfundRaised: newRaised,
            contributors: [newContrib, ...(w.contributors || [])],
          };
        }
        return w;
      })
    );
    showToast(`💸 Вы внесли ${amount.toLocaleString()} ₽ в общий подарок!`);
  };

  // Filtered Wishes
  const filteredWishes = useMemo(() => {
    return wishes.filter((item) => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCat) return false;
      }

      // Urgent toggle filter
      if (isUrgentFilterActive && item.priority !== 'urgent') {
        return false;
      }

      // Category filter
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'urgent') return item.priority === 'urgent';
      if (selectedCategory === 'crowdfund') return item.isCrowdfunded;
      if (selectedCategory === 'reserved') return item.status === 'reserved';
      if (selectedCategory === 'gadgets') return item.category === 'Гаджеты';
      if (selectedCategory === 'cozy') return item.category === 'Уют и дом';
      if (selectedCategory === 'experience') return item.category === 'Впечатления';
      if (selectedCategory === 'books') return item.category === 'Книги';
      if (selectedCategory === 'fashion') return item.category === 'Одежда';

      return true;
    });
  }, [wishes, searchQuery, isUrgentFilterActive, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#0e1621] text-slate-100 font-sans selection:bg-[#2481cc] selection:text-white flex flex-col items-center">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#17212b] border border-amber-500/60 text-white px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={16} className="text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div
        className={`w-full transition-all duration-300 ${
          isPhoneFrame
            ? 'max-w-md my-4 rounded-[40px] border-8 border-slate-800 shadow-2xl overflow-hidden bg-[#0e1621]'
            : 'max-w-4xl'
        }`}
      >
        {/* Telegram Header */}
        <TelegramHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          userProfile={userProfile}
          onOpenStoryShare={() => setIsStoryShareOpen(true)}
          onOpenAddWish={() => setIsAddWishOpen(true)}
          onOpenLaunchBot={() => setIsLaunchBotOpen(true)}
          daysLeft={daysLeft}
        />

        {/* Frame Toggle & Environment Bar */}
        <div className="bg-[#17212b]/80 border-b border-[#242f3d] px-4 py-2 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-medium text-slate-300">
              {viewMode === 'owner' && 'Режим Владельца (добавление, редактирование)'}
              {viewMode === 'friend' && 'Режим Друга / Гостя (тайная бронь, складчина)'}
              {viewMode === 'profile_preview' && 'Симуляция профиля Telegram'}
              {viewMode === 'pitch_deck' && 'Бизнес-стратегия и Питч-презентация'}
            </span>
          </div>

          <button
            onClick={() => setIsPhoneFrame(!isPhoneFrame)}
            className="hidden sm:flex items-center gap-1 text-[11px] text-slate-300 hover:text-white bg-[#242f3d] px-2 py-1 rounded-lg transition-colors cursor-pointer"
            title="Переключить рамку смартфона"
          >
            {isPhoneFrame ? <Maximize2 size={12} /> : <Smartphone size={12} />}
            <span>{isPhoneFrame ? 'На весь экран' : 'Рамка Telegram Mobile'}</span>
          </button>
        </div>

        {/* Persistent Live Telegram Bot Connect Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-[#17212b] border-b border-emerald-500/30 px-3.5 sm:px-4 py-2 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
              TG
            </div>
            <div className="truncate">
              <span className="text-xs font-bold text-emerald-300">Открыть этот виш-лист в вашем реальном Telegram:</span>
              <span className="hidden sm:inline text-[11px] text-slate-300 ml-1.5">— 3 шага через @BotFather</span>
            </div>
          </div>
          <button
            onClick={() => setIsLaunchBotOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1 rounded-xl text-xs font-extrabold shadow-sm transition-all shrink-0 cursor-pointer flex items-center gap-1"
          >
            <span>🚀 Инструкция запуска</span>
          </button>
        </div>

        {/* CONTENT AREA BASED ON VIEW MODE */}
        <main className="p-3.5 sm:p-5 space-y-4">
          {/* 1. PROFILE PREVIEW MODE */}
          {viewMode === 'profile_preview' ? (
            <ProfileWidget
              userProfile={userProfile}
              wishes={wishes}
              daysLeft={daysLeft}
              onOpenWishlist={() => setViewMode('friend')}
            />
          ) : viewMode === 'pitch_deck' ? (
            /* 2. PITCH DECK & STRATEGY VIEW */
            <PitchDeckView userProfile={userProfile} />
          ) : (
            /* 3. WISHLIST MAIN VIEW (Owner & Friend modes) */
            <div className="space-y-4">
              {/* Urgent Holiday Countdown Banner */}
              <UrgentHolidayBanner
                userProfile={userProfile}
                daysLeft={daysLeft}
                isUrgentMode={userProfile.isUrgentGiftsModeActive}
                onToggleUrgentMode={handleToggleUrgentMode}
                onUpdateHoliday={handleUpdateHoliday}
                onFilterUrgentOnly={() => setIsUrgentFilterActive(!isUrgentFilterActive)}
                isUrgentFilterActive={isUrgentFilterActive}
                isOwner={viewMode === 'owner'}
              />

              {/* User Bio and Stats Card in TMA */}
              <div className="bg-[#17212b] border border-[#242f3d] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center space-x-3">
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.displayName}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#2481cc] shadow"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {userProfile.displayName}
                      <span className="text-[11px] font-normal text-[#2481cc]">{userProfile.telegramHandle}</span>
                    </h2>
                    <p className="text-xs text-slate-300 line-clamp-1">{userProfile.bio}</p>
                  </div>
                </div>

                {/* Quick Share & Add buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => setIsStoryShareOpen(true)}
                    className="bg-[#242f3d] hover:bg-[#2b5278] text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Share2 size={13} className="text-[#2481cc]" />
                    <span>Поделиться</span>
                  </button>

                  {viewMode === 'owner' && (
                    <button
                      onClick={() => setIsAddWishOpen(true)}
                      className="bg-[#2481cc] hover:bg-[#1c6eb3] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#2481cc]/20 transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Добавить желание</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search and Category Filter Bar */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск по названию подарка, категории или тегу..."
                    className="w-full bg-[#17212b] border border-[#242f3d] text-white text-xs pl-8.5 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                  />
                </div>

                {/* Category Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs">
                  {[
                    { id: 'all', label: 'Все желания', count: wishes.length },
                    {
                      id: 'urgent',
                      label: '🔥 Срочно к празднику',
                      count: wishes.filter((w) => w.priority === 'urgent').length,
                    },
                    {
                      id: 'crowdfund',
                      label: '👥 Вскладчину',
                      count: wishes.filter((w) => w.isCrowdfunded).length,
                    },
                    {
                      id: 'gadgets',
                      label: 'Гаджеты',
                      count: wishes.filter((w) => w.category === 'Гаджеты').length,
                    },
                    {
                      id: 'cozy',
                      label: 'Уют и дом',
                      count: wishes.filter((w) => w.category === 'Уют и дом').length,
                    },
                    {
                      id: 'experience',
                      label: 'Впечатления',
                      count: wishes.filter((w) => w.category === 'Впечатления').length,
                    },
                    {
                      id: 'books',
                      label: 'Книги',
                      count: wishes.filter((w) => w.category === 'Книги').length,
                    },
                    {
                      id: 'fashion',
                      label: 'Одежда',
                      count: wishes.filter((w) => w.category === 'Одежда').length,
                    },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id as CategoryFilter)}
                      className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap text-xs transition-all cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-[#2481cc] text-white shadow-sm'
                          : 'bg-[#17212b] text-slate-300 border border-[#242f3d] hover:bg-[#242f3d]'
                      }`}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Wishes Grid */}
              {filteredWishes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {filteredWishes.map((item) => (
                    <WishCard
                      key={item.id}
                      item={item}
                      isOwner={viewMode === 'owner'}
                      onSecretBook={(w) => setBookingItem(w)}
                      onContributeCrowdfund={(w) => setCrowdfundItem(w)}
                      onTogglePriority={handleTogglePriority}
                      onDeleteItem={handleDeleteItem}
                    />
                  ))}
                </div>
              ) : (
                /* Empty state */
                <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl p-8 text-center space-y-3">
                  <div className="w-14 h-14 bg-[#242f3d] text-[#2481cc] rounded-2xl flex items-center justify-center mx-auto">
                    <Gift size={28} />
                  </div>
                  <h3 className="text-sm font-bold text-white">В этой категории пока нет подарков</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    {viewMode === 'owner'
                      ? 'Добавьте свои желания вручную или используйте умный AI-генератор!'
                      : 'Попробуйте выбрать другую категорию или спросить у именинника!'}
                  </p>
                  {viewMode === 'owner' && (
                    <button
                      onClick={() => setIsAddWishOpen(true)}
                      className="bg-[#2481cc] hover:bg-[#1c6eb3] text-white px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      <span>Добавить первое желание</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Floating Quick Action button for Owner Mode */}
        {viewMode === 'owner' && (
          <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-2">
            <button
              onClick={() => setIsAddWishOpen(true)}
              className="bg-gradient-to-r from-[#2481cc] to-[#1c6eb3] hover:from-[#1c6eb3] hover:to-[#175b94] text-white p-3.5 rounded-full shadow-2xl shadow-[#2481cc]/50 flex items-center gap-2 font-bold text-xs hover:scale-105 transition-all cursor-pointer"
            >
              <Sparkles size={18} className="text-amber-300" />
              <span className="hidden sm:inline">Добавить желание</span>
            </button>
          </div>
        )}
      </div>

      {/* MODALS */}
      <AddWishModal
        isOpen={isAddWishOpen}
        onClose={() => setIsAddWishOpen(false)}
        onAddWish={handleAddWish}
      />

      <SecretBookingModal
        item={bookingItem}
        onClose={() => setBookingItem(null)}
        onConfirmBooking={handleConfirmSecretBooking}
      />

      <CrowdfundModal
        item={crowdfundItem}
        onClose={() => setCrowdfundItem(null)}
        onContribute={handleConfirmCrowdfund}
      />

      <TelegramStoryShareModal
        isOpen={isStoryShareOpen}
        onClose={() => setIsStoryShareOpen(false)}
        userProfile={userProfile}
        wishes={wishes}
        daysLeft={daysLeft}
      />

      <LaunchBotModal
        isOpen={isLaunchBotOpen}
        onClose={() => setIsLaunchBotOpen(false)}
        appUrl={window.location.origin}
      />
    </div>
  );
}
