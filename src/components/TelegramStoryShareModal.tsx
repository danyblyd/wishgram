import React, { useState } from 'react';
import { UserProfile, WishItem } from '../types';
import { Share2, Copy, Check, QrCode, X, Sparkles, Send, Flame, Gift } from 'lucide-react';

interface TelegramStoryShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  wishes: WishItem[];
  daysLeft: number;
}

export const TelegramStoryShareModal: React.FC<TelegramStoryShareModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  wishes,
  daysLeft,
}) => {
  if (!isOpen) return null;

  const [copied, setCopied] = useState(false);
  const shareUrl = `https://t.me/${userProfile.username}_wish_bot/app`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const topWishes = wishes.filter((w) => w.priority === 'urgent' || w.priority === 'high').slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl max-w-sm w-full p-5 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-400 hover:text-white"
        >
          <X size={16} />
        </button>

        <div className="text-center mb-4">
          <span className="text-[10px] font-bold text-[#2481cc] uppercase tracking-wider bg-[#2481cc]/10 px-2 py-0.5 rounded">
            Telegram Stories & Виральный шеринг
          </span>
          <h3 className="text-base font-bold text-white mt-1">Поделиться виш-листом</h3>
          <p className="text-xs text-slate-400">Друзья смогут открыть ваш список в один клик</p>
        </div>

        {/* Telegram Story Graphic Card Preview */}
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-950 p-4 border border-purple-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <img
                src={userProfile.avatar}
                alt={userProfile.displayName}
                className="w-10 h-10 rounded-full border-2 border-white/80 object-cover shadow"
              />
              <div>
                <div className="text-xs font-bold text-white">{userProfile.displayName}</div>
                <div className="text-[10px] text-purple-300">{userProfile.telegramHandle}</div>
              </div>
            </div>

            <div className="bg-amber-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
              <Flame size={11} className="fill-slate-950" />
              <span>ДР через {daysLeft} дня!</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/10 text-center space-y-1">
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wide flex items-center justify-center gap-1">
              <Gift size={13} />
              Мой виш-лист к празднику
            </div>
            <p className="text-[10px] text-slate-200">
              «Ребята, собрала свои заветные желания, чтобы вам не пришлось гадать!»
            </p>
          </div>

          {/* Mini Wish items snippet */}
          <div className="space-y-1.5">
            {topWishes.map((w) => (
              <div key={w.id} className="bg-black/40 rounded-lg p-1.5 flex items-center justify-between text-[10px]">
                <span className="text-slate-200 truncate pr-2">{w.title}</span>
                <span className="text-amber-400 font-bold shrink-0">{w.price.toLocaleString()} ₽</span>
              </div>
            ))}
          </div>

          <div className="pt-1 text-center">
            <div className="inline-flex items-center gap-1.5 bg-[#2481cc] text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow">
              <span>Открыть виш-лист в Telegram</span>
              <Send size={11} />
            </div>
          </div>
        </div>

        {/* Copy Link Section */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 bg-[#0e1621] p-1.5 rounded-xl border border-slate-800">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="bg-transparent text-xs text-slate-300 px-2 flex-1 focus:outline-none"
            />
            <button
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                copied ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-[#2481cc] text-white hover:bg-[#2b5278]'
              }`}
            >
              {copied ? (
                <>
                  <Check size={13} />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleCopy}
              className="flex-1 bg-[#242f3d] hover:bg-[#2b5278] text-slate-200 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Send size={14} className="text-[#2481cc]" />
              <span>В чат с друзьями</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
