import React, { useState } from 'react';
import { WishItem } from '../types';
import { Lock, Sparkles, Heart, X, CheckCircle, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SecretBookingModalProps {
  item: WishItem | null;
  onClose: () => void;
  onConfirmBooking: (itemId: string, friendName: string, isAnonymous: boolean, note: string) => void;
}

export const SecretBookingModal: React.FC<SecretBookingModalProps> = ({
  item,
  onClose,
  onConfirmBooking,
}) => {
  if (!item) return null;

  const [friendName, setFriendName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [secretNote, setSecretNote] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Fire festive confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2481cc', '#f59e0b', '#ec4899', '#10b981'],
      });
    } catch {
      // ignore
    }

    onConfirmBooking(
      item.id,
      isAnonymous ? 'Секретный друг 🤫' : friendName || 'Друг',
      isAnonymous,
      secretNote || 'С любовью к празднику! 🎁'
    );

    setIsSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#17212b] border border-purple-500/40 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-400 hover:text-white"
        >
          <X size={16} />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-16 h-16 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-purple-500/30">
              <CheckCircle size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">Подарок успешно забронирован!</h3>
            <p className="text-xs text-slate-300 max-w-xs mx-auto">
              Никто другой больше не купит этот подарок. Именинник увидит только отметку о сюрпризе! 🎉
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                <Lock size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                  Тайная бронь подарка
                </span>
                <h3 className="text-base font-bold text-white leading-tight mt-0.5">
                  Забронировать для именинника
                </h3>
              </div>
            </div>

            {/* Target Item summary */}
            <div className="flex items-center gap-3 bg-[#0e1621] p-3 rounded-2xl border border-slate-800">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">{item.title}</div>
                <div className="text-xs font-bold text-amber-400 mt-0.5">
                  {item.price.toLocaleString()} {item.currency}
                </div>
              </div>
            </div>

            <div className="bg-[#242f3d]/50 p-3 rounded-xl border border-purple-500/20 text-xs text-purple-200 flex items-start gap-2">
              <ShieldCheck size={16} className="text-purple-400 shrink-0 mt-0.5" />
              <span>
                Другие друзья увидят, что вещь занята, а именинник не узнает, кто именно ее дарит, пока вы сами не вручите подарок!
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Ваше имя или ник</label>
                <input
                  type="text"
                  disabled={isAnonymous}
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder={isAnonymous ? 'Анонимный друг' : 'Например: Миша (Универ)'}
                  className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-purple-400 disabled:opacity-50"
                  required={!isAnonymous}
                />
              </div>

              <div className="flex items-center justify-between bg-[#242f3d]/40 p-2.5 rounded-xl border border-slate-700">
                <span className="text-xs text-slate-200">Полная анонимность</span>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">
                  Секретная записка или пожелание (необязательно)
                </label>
                <textarea
                  value={secretNote}
                  onChange={(e) => setSecretNote(e.target.value)}
                  placeholder="Напишите пару теплых слов или подсказку..."
                  rows={2}
                  className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-purple-400 resize-none"
                />
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-[#242f3d] hover:bg-[#2b5278] text-slate-300 py-2.5 rounded-xl text-xs font-semibold transition-colors"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
              >
                🎁 Забронировать
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
