import React from 'react';
import { Sparkles, Eye, User, Share2, Briefcase, ChevronLeft, MoreVertical, Star, ShieldCheck } from 'lucide-react';
import { AppViewMode, UserProfile } from '../types';

interface TelegramHeaderProps {
  viewMode: AppViewMode;
  setViewMode: (mode: AppViewMode) => void;
  userProfile: UserProfile;
  onOpenStoryShare: () => void;
  onOpenAddWish: () => void;
  onOpenLaunchBot: () => void;
  daysLeft: number;
}

export const TelegramHeader: React.FC<TelegramHeaderProps> = ({
  viewMode,
  setViewMode,
  userProfile,
  onOpenStoryShare,
  onOpenAddWish,
  onOpenLaunchBot,
  daysLeft,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#17212b]/95 backdrop-blur-md border-b border-[#242f3d] text-white px-3 py-2.5 shadow-sm">
      {/* Top Telegram Native bar */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-full bg-[#242f3d] flex items-center justify-center text-slate-300 text-xs font-semibold cursor-pointer hover:bg-[#2b5278]">
            <ChevronLeft size={16} />
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              🎁 WishGram
              <span className="bg-[#2481cc] text-[10px] font-medium px-1.5 py-0.5 rounded text-white uppercase tracking-wider">
                TMA
              </span>
            </span>
          </div>
        </div>

        {/* Telegram Stars Balance & Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenLaunchBot}
            className="flex items-center space-x-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-sm transition-all cursor-pointer"
            title="Запустить бота в Telegram через @BotFather"
          >
            <span>🚀 Запуск в TG</span>
          </button>

          <div className="flex items-center space-x-1 bg-[#242f3d] px-2.5 py-1 rounded-full border border-amber-500/30 text-amber-300 text-xs font-medium">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span>{userProfile.starsBalance} Stars</span>
          </div>

          <button
            onClick={onOpenStoryShare}
            className="p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-300 transition-colors"
            title="Поделиться в Telegram Story / Чат"
          >
            <Share2 size={15} />
          </button>
        </div>
      </div>

      {/* Mode Navigation Pills */}
      <div className="flex items-center justify-start gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs">
        <button
          onClick={onOpenLaunchBot}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30 hover:brightness-110 cursor-pointer animate-pulse"
        >
          <span>🚀 Запустить в TG</span>
        </button>

        <button
          onClick={() => setViewMode('owner')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
            viewMode === 'owner'
              ? 'bg-[#2481cc] text-white shadow-sm'
              : 'bg-[#242f3d]/70 text-slate-300 hover:bg-[#242f3d]'
          }`}
        >
          <User size={13} />
          <span>Я (Владелец)</span>
        </button>

        <button
          onClick={() => setViewMode('friend')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
            viewMode === 'friend'
              ? 'bg-[#2481cc] text-white shadow-sm'
              : 'bg-[#242f3d]/70 text-slate-300 hover:bg-[#242f3d]'
          }`}
        >
          <Eye size={13} />
          <span>Взгляд Друга (Гость)</span>
        </button>

        <button
          onClick={() => setViewMode('profile_preview')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
            viewMode === 'profile_preview'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-[#242f3d]/70 text-slate-300 hover:bg-[#242f3d]'
          }`}
        >
          <ShieldCheck size={13} />
          <span>Вид в Профиле TG</span>
        </button>

        <button
          onClick={() => setViewMode('pitch_deck')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
            viewMode === 'pitch_deck'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold shadow-md shadow-amber-500/20'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
          }`}
        >
          <Briefcase size={13} />
          <span>💼 Как продать в TG / Питч</span>
        </button>
      </div>
    </header>
  );
};
