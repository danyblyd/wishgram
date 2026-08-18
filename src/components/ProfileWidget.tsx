import React from 'react';
import { UserProfile, WishItem } from '../types';
import { Gift, Sparkles, ExternalLink, Calendar, Phone, Bell, Send, ArrowRight, Star, Flame, CheckCircle, Info } from 'lucide-react';

interface ProfileWidgetProps {
  userProfile: UserProfile;
  wishes: WishItem[];
  daysLeft: number;
  onOpenWishlist: () => void;
}

export const ProfileWidget: React.FC<ProfileWidgetProps> = ({
  userProfile,
  wishes,
  daysLeft,
  onOpenWishlist,
}) => {
  const urgentWishes = wishes.filter((w) => w.priority === 'urgent' || w.priority === 'high').slice(0, 3);

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Explanatory banner */}
      <div className="bg-[#17212b] border border-[#242f3d] rounded-xl p-3.5 text-xs text-slate-300 flex items-start gap-2.5 shadow-sm">
        <Info size={18} className="text-[#2481cc] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Как это работает в профиле Telegram:</span>
          <p className="mt-1 text-slate-400 leading-relaxed">
            Виш-лист закреплен в профиле пользователя. В обычные дни друзья видят кнопку виш-листа, а за 14 дней до праздника профиль автоматически включает активный виджет <strong className="text-amber-400">«Подарки сейчас»</strong> с обратным отсчетом!
          </p>
        </div>
      </div>

      {/* Realistic Telegram Mobile Profile View */}
      <div className="bg-[#0e1621] rounded-3xl border border-[#242f3d] overflow-hidden shadow-2xl">
        {/* Profile Header Image/Avatar */}
        <div className="relative h-48 bg-gradient-to-b from-[#2481cc]/40 to-[#0e1621] p-4 flex flex-col justify-end">
          <div className="flex items-center space-x-3.5">
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt={userProfile.displayName}
                className="w-20 h-20 rounded-full object-cover border-3 border-[#0e1621] shadow-lg"
              />
              <span className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#0e1621] flex items-center justify-center">
                <span className="w-2 h-2 bg-white rounded-full"></span>
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white leading-tight">{userProfile.displayName}</h2>
              <p className="text-xs text-[#2481cc] font-medium">{userProfile.telegramHandle}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">в сети недавно</p>
            </div>
          </div>
        </div>

        {/* Telegram Profile Info Blocks */}
        <div className="p-4 space-y-3 border-t border-[#17212b]">
          {/* Bio section */}
          <div className="bg-[#17212b] p-3 rounded-xl">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">О себе (Bio)</div>
            <div className="text-xs text-slate-200 mt-1">{userProfile.bio}</div>
          </div>

          {/* DYNAMIC TELEGRAM PROFILE WISHLIST INTEGRATION WIDGET */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c2c3d] via-[#1a2838] to-[#25394d] border-2 border-amber-500/50 p-4 shadow-xl">
            {/* Urgent Holiday Notification Pill */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center space-x-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                <Flame size={12} className="fill-amber-400" />
                <span>День Рождения через {daysLeft} дня!</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                Виш-лист активен
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Gift size={16} className="text-amber-400" />
                  Виш-лист & Подарки сейчас
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {wishes.length} желаний • Тайное бронирование • Сбор вскладчину
                </p>
              </div>
            </div>

            {/* Preview of Top Wishes in Profile */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {urgentWishes.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0e1621]/80 rounded-xl p-2 border border-slate-700/60 flex flex-col items-center text-center group cursor-pointer hover:border-amber-400 transition-all"
                  onClick={onOpenWishlist}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 h-12 rounded-lg object-cover mb-1.5 shadow-sm"
                  />
                  <div className="text-[10px] font-medium text-slate-200 line-clamp-1 w-full">{item.title}</div>
                  <div className="text-[9px] font-bold text-amber-400 mt-0.5">{item.price.toLocaleString()} ₽</div>
                </div>
              ))}
            </div>

            {/* Launch Mini App Button */}
            <button
              onClick={onOpenWishlist}
              className="mt-3.5 w-full bg-gradient-to-r from-[#2481cc] to-[#1c6eb3] hover:from-[#1c6eb3] hover:to-[#175b94] text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-[#2481cc]/20 transition-all cursor-pointer"
            >
              <span>🎁 Открыть виш-лист и выбрать подарок</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Standard Contact Actions */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button className="bg-[#17212b] hover:bg-[#242f3d] text-slate-300 py-2 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-colors">
              <Send size={15} className="text-[#2481cc]" />
              <span>Написать</span>
            </button>
            <button className="bg-[#17212b] hover:bg-[#242f3d] text-slate-300 py-2 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-colors">
              <Phone size={15} className="text-emerald-400" />
              <span>Позвонить</span>
            </button>
            <button className="bg-[#17212b] hover:bg-[#242f3d] text-slate-300 py-2 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition-colors">
              <Bell size={15} className="text-slate-400" />
              <span>Уведомления</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
