import React from 'react';
import { WishItem } from '../types';
import { Gift, Star, ExternalLink, Lock, Users, Flame, Check, MoreVertical, Heart, DollarSign, Sparkles, MessageCircleHeart } from 'lucide-react';

interface WishCardProps {
  item: WishItem;
  isOwner: boolean;
  onSecretBook: (item: WishItem) => void;
  onContributeCrowdfund: (item: WishItem) => void;
  onTogglePriority: (item: WishItem) => void;
  onDeleteItem: (id: string) => void;
  onUnbook?: (item: WishItem) => void;
}

export const WishCard: React.FC<WishCardProps> = ({
  item,
  isOwner,
  onSecretBook,
  onContributeCrowdfund,
  onTogglePriority,
  onDeleteItem,
  onUnbook,
}) => {
  const isUrgent = item.priority === 'urgent';
  const isReserved = item.status === 'reserved';
  const isCrowdfunded = item.isCrowdfunded && (item.crowdfundTarget || 0) > 0;

  const crowdfundPercent = isCrowdfunded && item.crowdfundTarget
    ? Math.min(100, Math.round(((item.crowdfundRaised || 0) / item.crowdfundTarget) * 100))
    : 0;

  return (
    <div
      className={`group relative bg-[#17212b] border rounded-2xl overflow-hidden transition-all duration-200 shadow-md hover:shadow-xl ${
        isUrgent
          ? 'border-amber-500/60 ring-1 ring-amber-500/30'
          : 'border-[#242f3d] hover:border-slate-600'
      }`}
    >
      {/* Urgent Birthday Ribbon */}
      {isUrgent && (
        <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md uppercase tracking-wider">
          <Flame size={12} className="fill-slate-950" />
          <span>Подарок сейчас!</span>
        </div>
      )}

      {/* Reserved Secret Badge */}
      {isReserved && (
        <div className="absolute top-3 right-3 z-10 bg-purple-950/90 border border-purple-500/60 text-purple-200 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md backdrop-blur-sm">
          <Lock size={11} className="text-purple-300" />
          <span>Забронирован тайно</span>
        </div>
      )}

      {/* Image and Category */}
      <div className="relative h-44 sm:h-48 w-full bg-[#0e1621] overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17212b] via-transparent to-black/30" />

        {/* Category Pill */}
        <div className="absolute bottom-2.5 left-3">
          <span className="bg-[#242f3d]/90 backdrop-blur-md text-slate-200 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-slate-700">
            {item.category}
          </span>
        </div>
      </div>

      {/* Body content */}
      <div className="p-3.5 sm:p-4 space-y-3">
        {/* Title and Price */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-bold text-white leading-snug line-clamp-2">{item.title}</h4>
          </div>

          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-base font-extrabold text-amber-400">
              {item.price.toLocaleString()} {item.currency}
            </span>
            <span className="text-[11px] text-amber-300/80 bg-amber-500/10 px-2 py-0.5 rounded-full flex items-center gap-0.5 border border-amber-500/20 font-medium">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              {item.starsEquivalent} Stars
            </span>
          </div>
        </div>

        {/* Description */}
        {item.description && (
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{item.description}</p>
        )}

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.map((tag, idx) => (
              <span key={idx} className="text-[9px] text-slate-400 bg-[#0e1621] px-1.5 py-0.5 rounded">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Crowdfunding progress if active */}
        {isCrowdfunded && (
          <div className="bg-[#0e1621] p-3 rounded-xl border border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <Users size={12} />
                Сбор вскладчину ({crowdfundPercent}%)
              </span>
              <span className="text-slate-300 font-bold">
                {(item.crowdfundRaised || 0).toLocaleString()} / {item.crowdfundTarget?.toLocaleString()} ₽
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-[#242f3d] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${crowdfundPercent}%` }}
              />
            </div>

            {/* Contributors avatars */}
            {item.contributors && item.contributors.length > 0 && (
              <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                <div className="flex -space-x-1.5 overflow-hidden">
                  {item.contributors.map((c) => (
                    <img
                      key={c.id}
                      src={c.avatar}
                      alt={c.name}
                      title={`${c.name}: ${c.amount} ₽`}
                      className="inline-block h-5 w-5 rounded-full ring-1 ring-[#17212b]"
                    />
                  ))}
                </div>
                <span>{item.contributors.length} чел. скинулись</span>
              </div>
            )}
          </div>
        )}

        {/* Reserved Details Notice for Friend vs Owner */}
        {isReserved && (
          <div className="bg-purple-950/40 border border-purple-500/40 p-2.5 rounded-xl text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-purple-300 font-semibold text-[11px]">
              <Lock size={12} />
              <span>Подарок тайно забронирован другом</span>
            </div>
            {item.reservedBy?.secretNote && !isOwner && (
              <p className="text-[10px] text-purple-200/80 italic">«{item.reservedBy.secretNote}»</p>
            )}
            {isOwner && (
              <p className="text-[10px] text-purple-200/80">
                🎉 Сюрприз! Кто-то из друзей уже забронировал этот подарок. Имя держится в секрете до праздника!
              </p>
            )}
          </div>
        )}

        {/* Card Actions */}
        <div className="pt-2 border-t border-[#242f3d] flex items-center gap-2">
          {/* Guest / Friend Controls */}
          {!isOwner ? (
            <div className="w-full flex items-center gap-2">
              {isCrowdfunded ? (
                <button
                  onClick={() => onContributeCrowdfund(item)}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
                >
                  <Users size={14} />
                  <span>Скинуться вскладчину</span>
                </button>
              ) : isReserved ? (
                <div className="w-full py-2 px-3 bg-purple-900/30 text-purple-300 rounded-xl text-xs text-center font-medium border border-purple-500/20">
                  🎁 Забронировано
                </div>
              ) : (
                <button
                  onClick={() => onSecretBook(item)}
                  className="flex-1 bg-gradient-to-r from-[#2481cc] to-[#1c6eb3] hover:from-[#1c6eb3] hover:to-[#175b94] text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#2481cc]/20 transition-all cursor-pointer"
                >
                  <Gift size={14} />
                  <span>Забронировать тайно</span>
                </button>
              )}

              {item.storeUrl && (
                <a
                  href={item.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-[#242f3d] hover:bg-[#2b5278] text-slate-300 transition-colors"
                  title="Открыть в магазине"
                >
                  <ExternalLink size={15} />
                </a>
              )}
            </div>
          ) : (
            /* Owner Controls */
            <div className="w-full flex items-center justify-between text-xs">
              <button
                onClick={() => onTogglePriority(item)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
                  isUrgent
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-[#242f3d] text-slate-300 border-slate-700 hover:text-white'
                }`}
                title="Сделать подарок главным к празднику"
              >
                <Flame size={13} className={isUrgent ? 'fill-amber-400' : ''} />
                <span>{isUrgent ? 'Срочный' : 'В топ к ДР'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {item.storeUrl && (
                  <a
                    href={item.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-slate-400 hover:text-white bg-[#242f3d] rounded-lg"
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1.5 rounded-lg border border-rose-500/20"
                >
                  Удалить
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
