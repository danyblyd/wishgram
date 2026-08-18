import React, { useState } from 'react';
import { Bot, Copy, Check, ExternalLink, X, Sparkles, Send, Smartphone, ShieldCheck } from 'lucide-react';

interface LaunchBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  appUrl: string;
}

export const LaunchBotModal: React.FC<LaunchBotModalProps> = ({
  isOpen,
  onClose,
  appUrl,
}) => {
  if (!isOpen) return null;

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const botFatherCommand = `/setmenubutton\nВаш_бот\n🎁 Виш-лист\n${appUrl}`;

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(botFatherCommand);
    setCopiedCommand(true);
    setTimeout(() => setCopiedCommand(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl text-white overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#242f3d] flex items-center justify-between bg-[#17212b]">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#2481cc] to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                Как запустить вашего бота в Telegram за 3 минуты
              </h3>
              <p className="text-[11px] text-slate-400">Пошаговая инструкция для создания рабочего Telegram Mini App</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="bg-[#0e1621] p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">URL вашего веб-приложения:</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={appUrl}
                className="w-full bg-[#17212b] border border-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-xl focus:outline-none select-all font-mono"
              />
              <button
                onClick={handleCopyUrl}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 transition-all ${
                  copiedUrl ? 'bg-emerald-500 text-slate-950' : 'bg-[#2481cc] text-white hover:bg-[#1c6eb3]'
                }`}
              >
                {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedUrl ? 'Скопировано' : 'Копировать'}</span>
              </button>
            </div>
          </div>

          {/* 3 Step Cards */}
          <div className="space-y-2.5">
            <div className="bg-[#242f3d]/60 border border-slate-700/60 p-3.5 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#2481cc] text-white font-bold flex items-center justify-center text-[10px]">
                  1
                </span>
                <span className="font-bold text-white">Создайте бота в Telegram</span>
              </div>
              <p className="text-slate-300 pl-7 text-[11px] leading-relaxed">
                Откройте официального бота{' '}
                <a
                  href="https://t.me/BotFather"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2481cc] font-semibold underline inline-flex items-center gap-0.5"
                >
                  @BotFather <ExternalLink size={10} />
                </a>{' '}
                и отправьте команду <code className="bg-[#0e1621] px-1 py-0.5 rounded text-amber-400">/newbot</code>. Придумайте название и юзернейм (например, <code className="text-slate-200">my_wishlist_bot</code>).
              </p>
            </div>

            <div className="bg-[#242f3d]/60 border border-slate-700/60 p-3.5 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                  2
                </span>
                <span className="font-bold text-white">Привяжите WebApp кнопку к боту</span>
              </div>
              <p className="text-slate-300 pl-7 text-[11px] leading-relaxed">
                В @BotFather отправьте команду{' '}
                <code className="bg-[#0e1621] px-1 py-0.5 rounded text-amber-400">/setmenubutton</code>, выберите своего бота, введите текст кнопки (например, <strong>«🎁 Виш-лист»</strong>) и отправьте скопированный выше URL.
              </p>
            </div>

            <div className="bg-[#242f3d]/60 border border-slate-700/60 p-3.5 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                  3
                </span>
                <span className="font-bold text-white">Готово! Откройте бота и тестируйте с друзьями</span>
              </div>
              <p className="text-slate-300 pl-7 text-[11px] leading-relaxed">
                Зайдите в вашего созданного бота и нажмите кнопку «Виш-лист» слева внизу. Приложение откроется прямо внутри Telegram на смартфонах iOS, Android и десктопе!
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 p-3.5 rounded-2xl space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-amber-400" />
              <span>Поделитесь ссылкой в био своего профиля</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Добавьте ссылку на вашего бота в шапку своего Telegram-профиля (Bio), чтобы друзья всегда видели актуальные желания перед вашим праздником!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#242f3d] bg-[#0e1621] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#2481cc] hover:bg-[#1c6eb3] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-[#2481cc]/20 cursor-pointer"
          >
            Понятно, спасибо!
          </button>
        </div>
      </div>
    </div>
  );
};
