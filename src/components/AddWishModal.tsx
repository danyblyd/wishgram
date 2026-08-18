import React, { useState } from 'react';
import { WishItem } from '../types';
import { Sparkles, Plus, X, Flame, Users, Link as LinkIcon, Image, Tag, Loader2, Check, Wand2, ShoppingBag, ArrowRight } from 'lucide-react';

interface AddWishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWish: (item: Omit<WishItem, 'id' | 'createdAt' | 'status'>) => void;
}

export const AddWishModal: React.FC<AddWishModalProps> = ({
  isOpen,
  onClose,
  onAddWish,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'url_parser' | 'ai'>('url_parser');

  // Input link for auto-parsing
  const [inputUrl, setInputUrl] = useState('');
  const [isParsingUrl, setIsParsingUrl] = useState(false);
  const [parseSuccessMessage, setParseSuccessMessage] = useState<string | null>(null);

  // Manual & Auto-populated Form fields (user has 100% control to edit all of them)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Гаджеты');
  const [price, setPrice] = useState<number | ''>(4990);
  const [storeUrl, setStoreUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isUrgent, setIsUrgent] = useState(true);
  const [isCrowdfunded, setIsCrowdfunded] = useState(false);
  const [tagInput, setTagInput] = useState('подарок, мечта');

  // AI Generator state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCategory, setAiCategory] = useState('Все');
  const [aiBudget, setAiBudget] = useState('До 10 000 ₽');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [addedAiIds, setAddedAiIds] = useState<string[]>([]);

  const categories = [
    'Гаджеты',
    'Книги',
    'Одежда',
    'Впечатления',
    'Уют и дом',
    'Хобби',
    'Здоровье',
    'Путешествия',
  ];

  // Quick preset test links to demonstrate marketplace auto-parsing instantly
  const demoMarketplacePresets = [
    {
      label: 'Ozon: Dyson Airwrap',
      url: 'https://ozon.ru/product/stayler-dyson-airwrap-multi-styler-complete-long-nickel-copper-85940201',
    },
    {
      label: 'WB: Кофемашина DeLonghi',
      url: 'https://www.wildberries.ru/catalog/15392019/detail.aspx?targetUrl=coffeemachine-espresso',
    },
    {
      label: 'Золотое Яблоко: Парфюм Tom Ford',
      url: 'https://goldapple.ru/product/tom-ford-lost-cherry-eau-de-parfum-50ml',
    },
    {
      label: 'Яндекс Маркет: AirPods Max',
      url: 'https://market.yandex.ru/product/apple-airpods-max-space-gray-wireless-headphones',
    },
  ];

  const handleParseUrl = async (urlToParse?: string) => {
    const target = urlToParse || inputUrl;
    if (!target.trim()) return;

    setIsParsingUrl(true);
    setParseSuccessMessage(null);

    try {
      const res = await fetch('/api/ai/parse-marketplace-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });

      const data = await res.json();
      if (data && data.title) {
        setTitle(data.title);
        setDescription(data.description || '');
        setCategory(data.category || 'Гаджеты');
        setPrice(data.price || 4990);
        setStoreUrl(data.storeUrl || target);
        setImageUrl(data.imageUrl || '');
        setIsUrgent(data.priority === 'urgent');
        setIsCrowdfunded(Boolean(data.isCrowdfunded));
        if (data.tags && Array.isArray(data.tags)) {
          setTagInput(data.tags.join(', '));
        }

        setParseSuccessMessage(
          `✨ Товар из «${data.storeName || 'Маркетплейса'}» успешно распознан! Проверьте или отредактируйте поля ниже.`
        );
      }
    } catch (err) {
      console.error('Failed to parse URL:', err);
    } finally {
      setIsParsingUrl(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const numPrice = Number(price) || 1000;
    const tags = tagInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onAddWish({
      title: title.trim(),
      description: description.trim(),
      category,
      price: numPrice,
      currency: '₽',
      starsEquivalent: Math.round(numPrice / 20),
      imageUrl:
        imageUrl.trim() ||
        'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80',
      storeUrl: storeUrl.trim() || undefined,
      priority: isUrgent ? 'urgent' : 'high',
      holidayOccasion: 'birthday',
      isCrowdfunded,
      crowdfundTarget: isCrowdfunded ? numPrice : undefined,
      crowdfundRaised: isCrowdfunded ? 0 : undefined,
      contributors: [],
      tags,
    });

    onClose();
  };

  const handleGenerateAi = async (presetTopic?: string) => {
    setIsLoadingAi(true);
    const query = presetTopic || aiPrompt || 'крутые и современные подарки для виш-листа';

    try {
      const res = await fetch('/api/ai/wish-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          category: aiCategory !== 'Все' ? aiCategory : undefined,
          budget: aiBudget,
          occasion: 'День Рождения',
        }),
      });

      const data = await res.json();
      if (data.suggestions && Array.isArray(data.suggestions)) {
        setAiSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error('Failed to get suggestions:', err);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleAddAiItem = (item: any, idx: number) => {
    const numPrice = item.price || 3000;
    onAddWish({
      title: item.title,
      description: item.description || '',
      category: item.category || 'Гаджеты',
      price: numPrice,
      currency: '₽',
      starsEquivalent: Math.round(numPrice / 20),
      imageUrl:
        'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80',
      storeUrl: item.storeLink || 'https://market.yandex.ru',
      priority: item.priority === 'high' ? 'urgent' : 'normal',
      holidayOccasion: 'birthday',
      isCrowdfunded: numPrice > 15000,
      crowdfundTarget: numPrice > 15000 ? numPrice : undefined,
      crowdfundRaised: 0,
      contributors: [],
      tags: item.tags || ['ai-подбор', 'подарок'],
    });

    setAddedAiIds((prev) => [...prev, `${item.title}_${idx}`]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#17212b] border border-[#242f3d] rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl text-white overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#242f3d] flex items-center justify-between bg-[#17212b]">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#2481cc]/20 text-[#2481cc] flex items-center justify-center font-bold">
              <Plus size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-tight">Добавить подарок в виш-лист</h3>
              <p className="text-[11px] text-slate-400">Автозаполнение по ссылке маркетплейса или ручной ввод</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#242f3d] hover:bg-[#2b5278] text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#242f3d] px-4 pt-2 gap-2 bg-[#0e1621]">
          <button
            type="button"
            onClick={() => setActiveTab('url_parser')}
            className={`pb-2.5 text-xs font-semibold px-3 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'url_parser'
                ? 'border-[#2481cc] text-[#2481cc]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wand2 size={13} />
            <span>Ссылка из маркетплейса / Форма</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('ai');
              if (aiSuggestions.length === 0) {
                handleGenerateAi();
              }
            }}
            className={`pb-2.5 text-xs font-semibold px-3 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'ai'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles size={13} className="text-amber-400" />
            <span>✨ AI Генератор идей</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'url_parser' ? (
            <div className="space-y-4">
              {/* SMART URL AUTO-PARSER CARD */}
              <div className="bg-gradient-to-r from-[#2481cc]/15 via-purple-500/10 to-amber-500/10 border border-[#2481cc]/40 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShoppingBag size={15} className="text-[#2481cc]" />
                    <span>Вставьте ссылку на товар из любого магазина</span>
                  </div>
                  <span className="text-[10px] text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded">
                    Ozon • WB • Яндекс • ЗЯ
                  </span>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="url"
                      value={inputUrl}
                      onChange={(e) => setInputUrl(e.target.value)}
                      placeholder="Вставьте ссылку на Ozon, Wildberries, Lamoda..."
                      className="w-full bg-[#0e1621] border border-slate-700 text-white text-xs pl-8.5 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleParseUrl()}
                    disabled={isParsingUrl || !inputUrl.trim()}
                    className="bg-[#2481cc] hover:bg-[#1c6eb3] disabled:opacity-40 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#2481cc]/20 transition-all cursor-pointer shrink-0"
                  >
                    {isParsingUrl ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                    <span>Автозаполнить</span>
                  </button>
                </div>

                {/* Instant Quick Demo Links for One-Click Testing */}
                <div>
                  <div className="text-[10px] text-slate-400 mb-1 font-medium">Быстрый тест (нажмите для проверки автозаполнения):</div>
                  <div className="flex flex-wrap gap-1.5">
                    {demoMarketplacePresets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInputUrl(preset.url);
                          handleParseUrl(preset.url);
                        }}
                        className="text-[10px] bg-[#17212b] hover:bg-[#242f3d] text-slate-300 hover:text-white px-2 py-1 rounded-lg border border-slate-700/80 transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {parseSuccessMessage && (
                  <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl flex items-start gap-1.5">
                    <Check size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{parseSuccessMessage}</span>
                  </div>
                )}
              </div>

              {/* EDITABLE FIELDS SECTION (User has 100% manual control) */}
              <form id="add-wish-form" onSubmit={handleManualSubmit} className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300 pb-1 border-b border-slate-800">
                  <span>Данные подарка (вы можете редактировать любые поля):</span>
                  <span className="text-[10px] font-normal text-slate-400">* обязательно</span>
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">Название подарка *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Например: Умная колонка Яндекс Станция Миди"
                    className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                    required
                  />
                </div>

                {/* Category & Price */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">Категория</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">Примерная цена (₽)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="4990"
                      className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                      required
                    />
                  </div>
                </div>

                {/* Store URL & Image URL */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">Ссылка на магазин</label>
                    <div className="relative">
                      <LinkIcon size={14} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="url"
                        value={storeUrl}
                        onChange={(e) => setStoreUrl(e.target.value)}
                        placeholder="https://ozon.ru/product/..."
                        className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs pl-8.5 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-300 font-medium block mb-1">Ссылка на фото (URL)</label>
                    <div className="relative">
                      <Image size={14} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs pl-8.5 pr-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">Описание, размер или цвет</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Например: Цвет графит, размер М, ссылка на конкретный пункт выдачи..."
                    rows={2}
                    className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc] resize-none"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">Теги (через запятую)</label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="ozon, кофе, подарок"
                    className="w-full bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-[#2481cc]"
                  />
                </div>

                {/* Urgency and Crowdfund toggles */}
                <div className="bg-[#0e1621] p-3.5 rounded-2xl border border-slate-800 space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs text-amber-300 font-medium flex items-center gap-1.5">
                      <Flame size={14} className="fill-amber-400 text-amber-400" />
                      Главный подарок сейчас (топ к празднику / Дню Рождения)
                    </span>
                    <input
                      type="checkbox"
                      checked={isUrgent}
                      onChange={(e) => setIsUrgent(e.target.checked)}
                      className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-slate-800">
                    <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                      <Users size={14} />
                      Разрешить сбор вскладчину (друзья смогут скинуться частями)
                    </span>
                    <input
                      type="checkbox"
                      checked={isCrowdfunded}
                      onChange={(e) => setIsCrowdfunded(e.target.checked)}
                      className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                    />
                  </label>
                </div>
              </form>
            </div>
          ) : (
            /* AI Generator Section */
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-blue-500/10 border border-amber-500/30 rounded-2xl p-3.5 text-xs">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-400" />
                  Умный подбор желаний через Gemini AI
                </div>
                <p className="text-slate-300 mt-1 text-[11px] leading-relaxed">
                  Выберите интерес или введите то, что вам нравится, и AI предложит трендовые подарки с ценами и тегами!
                </p>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {[
                    '🎧 Гаджеты и сетап',
                    '☕ Кофе и вкусняшки',
                    '🌿 Уют и дом',
                    '✈️ Путешествия',
                    '🎨 Керамика и арт',
                    '📚 Книги и саморазвитие',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAiPrompt(preset);
                        handleGenerateAi(preset);
                      }}
                      className="text-[11px] bg-[#242f3d] hover:bg-[#2b5278] text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Что вам интересно? (например: пленочная фотография, спорт...)"
                  className="flex-1 bg-[#242f3d] border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => handleGenerateAi()}
                  disabled={isLoadingAi}
                  className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isLoadingAi ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  <span>Сгенерировать</span>
                </button>
              </div>

              {/* Suggestions list */}
              <div className="space-y-2.5 pt-1">
                {isLoadingAi ? (
                  <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                    <Loader2 size={24} className="animate-spin text-amber-400 mx-auto" />
                    <p>Подбираем актуальные идеи подарков...</p>
                  </div>
                ) : aiSuggestions.length > 0 ? (
                  aiSuggestions.map((item, idx) => {
                    const isAdded = addedAiIds.includes(`${item.title}_${idx}`);
                    return (
                      <div
                        key={idx}
                        className="bg-[#0e1621] p-3 rounded-2xl border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
                      >
                        <div className="overflow-hidden flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                              {item.category || 'Гаджеты'}
                            </span>
                            <span className="text-xs font-bold text-white truncate">{item.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1 line-clamp-1">{item.description}</p>
                          <div className="text-[11px] font-extrabold text-emerald-400 mt-1">
                            {Number(item.price || 3000).toLocaleString()} ₽
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddAiItem(item, idx)}
                          disabled={isAdded}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-[#2481cc] hover:bg-[#2b5278] text-white shadow-sm'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check size={13} />
                              <span>Добавлено</span>
                            </>
                          ) : (
                            <>
                              <Plus size={13} />
                              <span>В виш-лист</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-xs text-slate-400 py-4">
                    Нажмите «Сгенерировать» или выберите тему выше.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'url_parser' && (
          <div className="p-4 border-t border-[#242f3d] bg-[#0e1621] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#242f3d] hover:bg-[#2b5278] text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold"
            >
              Отмена
            </button>
            <button
              type="submit"
              form="add-wish-form"
              className="bg-[#2481cc] hover:bg-[#1c6eb3] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-[#2481cc]/20 cursor-pointer"
            >
              Сохранить в виш-лист
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
