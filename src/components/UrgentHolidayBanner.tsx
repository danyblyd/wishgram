import React, { useState } from 'react';
import { Sparkles, Calendar, Clock, Flame, Settings2, CheckCircle2, Gift } from 'lucide-react';
import { UserProfile } from '../types';

interface UrgentHolidayBannerProps {
  userProfile: UserProfile;
  daysLeft: number;
  isUrgentMode: boolean;
  onToggleUrgentMode: () => void;
  onUpdateHoliday: (title: string, date: string) => void;
  onFilterUrgentOnly: () => void;
  isUrgentFilterActive: boolean;
  isOwner: boolean;
}

export const UrgentHolidayBanner: React.FC<UrgentHolidayBannerProps> = ({
  userProfile,
  daysLeft,
  isUrgentMode,
  onToggleUrgentMode,
  onUpdateHoliday,
  onFilterUrgentOnly,
  isUrgentFilterActive,
  isOwner,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [holidayTitle, setHolidayTitle] = useState(userProfile.customHolidayTitle || 'День Рождения 🎂');
  const [holidayDate, setHolidayDate] = useState(userProfile.customHolidayDate || userProfile.birthDate);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHoliday(holidayTitle, holidayDate);
    setIsEditing(false);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-pink-500/20 border border-amber-500/40 p-4 shadow-lg backdrop-blur-sm">
      {/* Decorative festive particles background */}
      <div className="absolute -right-6 -top-6 w-28 h-28 bg-gradient-to-br from-amber-400/30 to-pink-500/30 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full blur-xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-[#0e1621] text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Flame size={12} className="fill-[#0e1621]" />
              Подарки прямо сейчас
            </span>
          </div>

          {isOwner && (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-xs text-slate-300 hover:text-white bg-[#17212b]/60 hover:bg-[#242f3d] px-2 py-1 rounded-lg flex items-center gap-1 border border-white/10 transition-colors"
            >
              <Settings2 size={12} />
              <span>{isEditing ? 'Закрыть' : 'Настроить дату'}</span>
            </button>
          )}
        </div>

        {/* Editing form */}
        {isEditing ? (
          <form onSubmit={handleSave} className="mt-3 bg-[#17212b]/90 p-3 rounded-xl border border-slate-700 space-y-2">
            <div className="text-xs font-semibold text-slate-200 mb-1">Настройка приближающегося праздника:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400">Название праздника</label>
                <input
                  type="text"
                  value={holidayTitle}
                  onChange={(e) => setHolidayTitle(e.target.value)}
                  className="w-full bg-[#242f3d] text-white text-xs px-2.5 py-1.5 rounded-lg border border-slate-600 focus:outline-none focus:border-amber-400"
                  placeholder="День Рождения 🎂"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Дата события</label>
                <input
                  type="date"
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  className="w-full bg-[#242f3d] text-white text-xs px-2.5 py-1.5 rounded-lg border border-slate-600 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs px-2.5 py-1 text-slate-400 hover:text-white"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="text-xs bg-[#2481cc] hover:bg-[#2b5278] text-white px-3 py-1 rounded-lg font-medium"
              >
                Сохранить
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-1.5">
                  <span>{userProfile.customHolidayTitle || 'День Рождения 🎂'}</span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
                  <Calendar size={13} className="text-amber-400" />
                  <span>
                    {new Date(userProfile.customHolidayDate || userProfile.birthDate).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                    })}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-amber-300 font-semibold flex items-center gap-1">
                    <Clock size={13} />
                    {daysLeft <= 0
                      ? '🎉 Праздник СЕГОДНЯ!'
                      : daysLeft === 1
                      ? '🔥 Остался всего 1 день!'
                      : `Осталось ${daysLeft} ${daysLeft < 5 ? 'дня' : 'дней'}`}
                  </span>
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onFilterUrgentOnly}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all flex items-center gap-1.5 ${
                    isUrgentFilterActive
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30'
                      : 'bg-[#242f3d]/80 hover:bg-[#242f3d] text-amber-300 border border-amber-500/30'
                  }`}
                >
                  <Gift size={13} />
                  <span>{isUrgentFilterActive ? 'Показаны срочные' : 'Топ подарков сейчас'}</span>
                </button>
              </div>
            </div>

            {/* Friend Hint or Owner Hint */}
            <div className="mt-3 pt-2.5 border-t border-amber-500/20 text-[11px] text-amber-200/90 flex items-center justify-between">
              <span>
                {!isOwner
                  ? '🤫 Забронируйте подарок тайно от именинника, чтобы никто не подарил то же самое!'
                  : '💡 Друзья видят ваш список и могут тайно бронировать подарки или скидываться вскладчину.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
