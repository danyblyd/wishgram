import React, { useState } from 'react';
import { WishItem } from '../types';
import { Users, Star, DollarSign, X, CheckCircle, CreditCard, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CrowdfundModalProps {
  item: WishItem | null;
  onClose: () => void;
  onContribute: (itemId: string, contributorName: string, amount: number, note: string) => void;
}

export const CrowdfundModal: React.FC<CrowdfundModalProps> = ({
  item,
  onClose,
  onContribute,
}) => {
  if (!item) return null;

  const [contributorName, setContributorName] = useState('');
  const [amount, setAmount] = useState(1000);
  const [note, setNote] = useState('');
  const [isStarsMode, setIsStarsMode] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const neededAmount = Math.max(0, (item.crowdfundTarget || item.price) - (item.crowdfundRaised || 0));

  const presets = [500, 1000, 2500, 5000];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#2481cc', '#f59e0b'],
      });
    } catch {
      // ignore
    }

    onContribute(
      item.id,
      contributorName.trim() || 'Щедрый друг',
      Number(amount),
      note || 'С днем рождения! 🎉'
    );

    setIsSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#17212b] border border-emerald-500/40 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl text-white relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-400 hover:text-white"
        >
          <X size={16} />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
              <CheckCircle size={32} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">Вклад успешно добавлен!</h3>
            <p className="text-xs text-slate-300">
              Вы внесли {amount.toLocaleString()} ₽ в общий подарок. Прогресс обновлен! 🚀
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <Users size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Сбор вскладчину
                </span>
                <h3 className="text-base font-bold text-white leading-tight mt-0.5">
                  Скинуться на подарок
                </h3>
              </div>
            </div>

            {/* Target Item info */}
            <div className="bg-[#0e1621] p-3 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-white truncate">{item.title}</div>
                  <div className="text-xs font-bold text-emerald-400 mt-0.5">
                    Собрано {(item.crowdfundRaised || 0).toLocaleString()} из {item.crowdfundTarget?.toLocaleString()} ₽
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 flex justify-between">
                <span>Осталось собрать:</span>
                <span className="font-semibold text-white">{neededAmount.toLocaleString()} ₽</span>
              </div>
            </div>

            {/* Amount Selection */}
            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-medium block">Выберите сумму взноса</label>
              <div className="grid grid-cols-4 gap-1.5">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      amount === preset
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/20'
                        : 'bg-[#242f3d] text-slate-300 border-slate-700 hover:bg-[#2b5278]'
                    }`}
                  >
                    {preset} ₽
                  </button>
                ))}
              </div>

              <div className="relative mt-2">
                <input
                  type="number"
                  min="50"
                  max="100000"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(50, Number(e.target.value)))}
                  className="w-full bg-[#242f3d] border border-slate-700 text-white text-sm font-bold px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-400"
                  required
                />
                <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">
                  ≈ {Math.round(amount / 2)} ⭐
                </span>
              </div>
            </div>

            {/* Name and Note */}
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Ваше имя для карточки</label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="Например: Алина (Дизайн)"
                  className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-400"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Пожелание к подарку</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="С Днем Рождения! 🎁✨"
                  className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {/* Payment Method Notice */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 bg-[#242f3d]/40 p-2.5 rounded-xl border border-slate-800">
              <span className="flex items-center gap-1">
                <CreditCard size={13} className="text-emerald-400" />
                Оплата через Telegram Stars / СБП
              </span>
              <span className="text-emerald-400 font-semibold">0% комиссии</span>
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
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                💸 Внести {amount.toLocaleString()} ₽
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
