import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAI;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Marketplace Link & Product Auto-Parser
app.post('/api/ai/parse-marketplace-link', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL or product link is required' });
    }

    const ai = getGenAI();

    // Built-in intelligent store and product matchers for instant high fidelity
    let storeName = 'Маркетплейс';
    let defaultCategory = 'Гаджеты';
    let defaultPrice = 5000;
    let fallbackImage = 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80';

    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('ozon.ru') || lowerUrl.includes('ozon.')) storeName = 'Ozon';
    else if (lowerUrl.includes('wildberries.ru') || lowerUrl.includes('wb.ru')) storeName = 'Wildberries';
    else if (lowerUrl.includes('market.yandex.ru') || lowerUrl.includes('yandex.')) storeName = 'Яндекс Маркет';
    else if (lowerUrl.includes('goldapple.ru')) storeName = 'Золотое Яблоко';
    else if (lowerUrl.includes('lamoda.ru')) storeName = 'Lamoda';
    else if (lowerUrl.includes('dns-shop.ru')) storeName = 'DNS';
    else if (lowerUrl.includes('apple.com')) storeName = 'Apple Store';
    else if (lowerUrl.includes('amazon.')) storeName = 'Amazon';

    if (!ai) {
      // Fallback heuristics based on URL keywords if no API key
      let title = 'Желанный подарок';
      if (lowerUrl.includes('dyson')) {
        title = 'Фен/стайлер Dyson Airwrap Multi-Styler';
        defaultCategory = 'Гаджеты';
        defaultPrice = 48990;
        fallbackImage = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=80';
      } else if (lowerUrl.includes('coffee') || lowerUrl.includes('кофе')) {
        title = 'Кофемашина автоматическая для эспрессо и капучино';
        defaultCategory = 'Уют и дом';
        defaultPrice = 28900;
        fallbackImage = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80';
      } else if (lowerUrl.includes('airpods') || lowerUrl.includes('наушники') || lowerUrl.includes('headphones')) {
        title = 'Беспроводные наушники с активным шумоподавлением';
        defaultCategory = 'Гаджеты';
        defaultPrice = 19990;
        fallbackImage = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80';
      } else if (lowerUrl.includes('perfume') || lowerUrl.includes('духи') || lowerUrl.includes('parfum') || storeName === 'Золотое Яблоко') {
        title = 'Селективный парфюм / Аромат (50ml)';
        defaultCategory = 'Уют и дом';
        defaultPrice = 14500;
        fallbackImage = 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&auto=format&fit=crop&q=80';
      } else if (lowerUrl.includes('dress') || lowerUrl.includes('jacket') || lowerUrl.includes('куртка') || storeName === 'Lamoda') {
        title = 'Стильная брендовая одежда';
        defaultCategory = 'Одежда';
        defaultPrice = 8500;
        fallbackImage = 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&auto=format&fit=crop&q=80';
      } else if (lowerUrl.includes('book') || lowerUrl.includes('книга')) {
        title = 'Подарочное издание книги в твердом переплете';
        defaultCategory = 'Книги';
        defaultPrice = 1990;
        fallbackImage = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
      }

      return res.json({
        title,
        description: `Товар из магазина ${storeName}. Скопировано по ссылке для виш-листа.`,
        category: defaultCategory,
        price: defaultPrice,
        currency: '₽',
        starsEquivalent: Math.round(defaultPrice / 20),
        storeUrl: url,
        imageUrl: fallbackImage,
        tags: [storeName.toLowerCase(), defaultCategory.toLowerCase(), 'подарок'],
        priority: defaultPrice > 15000 ? 'urgent' : 'high',
        isCrowdfunded: defaultPrice >= 15000,
        storeName,
        source: 'heuristic-fallback',
      });
    }

    const aiPrompt = `Ты эксперт по анализу ссылок на товары маркетплейсов (Ozon, Wildberries, Яндекс Маркет, Золотое Яблоко, Lamoda, DNS, AliExpress, Amazon и др.) для Telegram Mini App виш-листа.
Пользователь вставил ссылку или описание товара:
"${url}"

Твоя задача — извлечь или правдоподобно восстановить полную информацию о товаре, чтобы поля формы виш-листа заполнились автоматически.
Верни ТОЛЬКО валидный JSON со следующей структурой:
{
  "title": "Красивое и точное название товара (без мусорных SEO-слов)",
  "description": "Краткое понятное описание (цвет, комплектация или ключевая фишка)",
  "category": "Гаджеты | Книги | Одежда | Впечатления | Уют и дом | Хобби | Здоровье | Путешествия",
  "price": число_в_рублях_без_пробелов,
  "currency": "₽",
  "storeName": "Название магазина (Ozon, Wildberries, Золотое Яблоко и т.д.)",
  "tags": ["тег1", "тег2", "тег3"],
  "priority": "urgent" | "high" | "normal" | "low",
  "isCrowdfunded": true_если_цена_выше_15000_иначе_false,
  "suggestedImageCategory": "headphones | coffee | perfume | book | clothes | speaker | gadget | plant | pottery | interior"
}
Никакого пояснительного текста или Markdown, только валидный JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: aiPrompt,
    });

    let rawText = response.text || '';
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    try {
      const parsed = JSON.parse(rawText);
      const priceNum = Number(parsed.price) || 4990;

      // Map suggested image category to curated aesthetic photos
      const imageCategoryMap: Record<string, string> = {
        headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        coffee: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
        perfume: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&auto=format&fit=crop&q=80',
        book: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
        clothes: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&auto=format&fit=crop&q=80',
        speaker: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80',
        gadget: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80',
        plant: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&auto=format&fit=crop&q=80',
        pottery: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&auto=format&fit=crop&q=80',
        interior: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
      };

      const matchedImg =
        imageCategoryMap[parsed.suggestedImageCategory?.toLowerCase()] ||
        fallbackImage;

      return res.json({
        title: parsed.title || 'Подарок из маркетплейса',
        description: parsed.description || `Подарок из магазина ${parsed.storeName || storeName}`,
        category: parsed.category || 'Гаджеты',
        price: priceNum,
        currency: '₽',
        starsEquivalent: Math.round(priceNum / 20),
        storeUrl: url,
        imageUrl: matchedImg,
        tags: parsed.tags || ['маркетплейс', 'подарок'],
        priority: parsed.priority || (priceNum > 15000 ? 'urgent' : 'high'),
        isCrowdfunded: parsed.isCrowdfunded ?? priceNum >= 15000,
        storeName: parsed.storeName || storeName,
        source: 'gemini',
      });
    } catch {
      return res.json({
        title: 'Товар по ссылке',
        description: `Товар из магазина ${storeName}`,
        category: 'Гаджеты',
        price: 4990,
        currency: '₽',
        starsEquivalent: 250,
        storeUrl: url,
        imageUrl: fallbackImage,
        tags: [storeName.toLowerCase(), 'подарок'],
        priority: 'high',
        isCrowdfunded: false,
        storeName,
        source: 'fallback',
      });
    }
  } catch (err) {
    console.error('Marketplace link parser error:', err);
    res.status(500).json({ error: 'Failed to parse link' });
  }
});

// AI Gift and Wish Suggestion Endpoint
app.post('/api/ai/wish-suggest', async (req, res) => {
  try {
    const { prompt, category, budget, occasion } = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Fallback default rich items if no API key
      return res.json({
        suggestions: [
          {
            title: 'Умная колонка с голосовым ассистентом',
            category: 'Гаджеты',
            price: 6990,
            currency: '₽',
            stars: 350,
            priority: 'high',
            description: 'Компактная колонка для музыки, утренних новостей и управления умным домом.',
            storeLink: 'https://market.yandex.ru',
            tags: ['технологии', 'уют', 'музыка'],
          },
          {
            title: 'Ароматическая соевая свеча с ароматом кедра и ванили',
            category: 'Уют и дом',
            price: 1800,
            currency: '₽',
            stars: 90,
            priority: 'low',
            description: 'Ручная работа, деревянный фитиль с эффектом потрескивания камина.',
            storeLink: 'https://ozon.ru',
            tags: ['дом', 'релакс', 'аромат'],
          },
          {
            title: 'Сертификат на полет в аэротрубе',
            category: 'Впечатления',
            price: 4500,
            currency: '₽',
            stars: 220,
            priority: 'medium',
            description: 'Незабываемые эмоции свободного падения в безопасной трубе (2 сессии по 2 мин).',
            storeLink: 'https://aerotruba.ru',
            tags: ['эмоции', 'спорт', 'драйв'],
          },
        ],
        source: 'fallback',
      });
    }

    const aiPrompt = `Ты эксперт по подаркам и созданию идеальных виш-листов для Telegram Mini App.
Пользователь просит идеи подарков по параметрам:
- Повод: ${occasion || 'День рождения / Любой праздник'}
- Категория: ${category || 'Любая'}
- Бюджет/Пожелание: ${budget || 'любой'}
- Запрос/Интересы: ${prompt || 'креативные, желанные и полезные подарки'}

Сгенерируй 4 конкретных, актуальных и крутых подарка в формате строгого JSON массива:
[
  {
    "title": "Точное название подарка",
    "category": "Гаджеты | Книги | Одежда | Впечатления | Уют и дом | Хобби | Здоровье | Путешествия",
    "price": число_в_рублях,
    "currency": "₽",
    "stars": примерная_цена_в_Telegram_Stars_по_курсу_1star_равно_2рубля,
    "priority": "high" | "medium" | "low",
    "description": "Краткое живое описание почему это классный подарок (1-2 предложения)",
    "storeLink": "https://ozon.ru или yandex.market или wildberries",
    "tags": ["тег1", "тег2"]
  }
]
Верни ТОЛЬКО валидный JSON массив без Markdown разметки.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: aiPrompt,
    });

    let rawText = response.text || '';
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    try {
      const parsed = JSON.parse(rawText);
      return res.json({ suggestions: parsed, source: 'gemini' });
    } catch {
      return res.json({
        suggestions: [
          {
            title: prompt || 'Универсальный сертификат желаний',
            category: category || 'Впечатления',
            price: 3000,
            currency: '₽',
            stars: 150,
            priority: 'medium',
            description: 'Подарок, который точно понравится и подарит свободу выбора.',
            storeLink: 'https://ozon.ru',
            tags: ['подарок', 'выбор'],
          },
        ],
        source: 'gemini-parsed-fallback',
      });
    }
  } catch (error) {
    console.error('Gemini wish suggest error:', error);
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

// AI Pitch & Strategy Advisor for Telegram
app.post('/api/ai/pitch-advisor', async (req, res) => {
  try {
    const { question, userStage } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        reply: `💡 **Как продвинуть и монетизировать эту идею в Telegram прямо сейчас:**

1. **Не продавайте «голую идею» — запустите готовый MVP**: В IT-индустрии и Telegram идеи без прототипа не покупают. Но работающий Telegram Mini App с первыми 1000 пользователями привлекает гранты от **TON Foundation** (от $10,000 до $100,000) и венчурные фонды экосистемы Telegram.
2. **Монетизация через Telegram Stars ⭐**: За сбор денег вскладчину (crowdfunding), виртуальные подарки и премиум кастомизацию виш-листов.
3. **Партнерские комиссии (Affiliate)**: Интеграция ссылок на Ozon, Wildberries, Яндекс Маркет, Amazon дает от 3% до 15% с каждой покупки подарка друзьями именинника!
4. **Виральная механика профиля**: Когда пользователь добавляет ссылку в профиль или делится виш-листом в историях/чатах, все друзья автоматически узнают о приложении.`,
        source: 'fallback',
      });
    }

    const prompt = `Ты старший продуктовый консультант по экосистеме Telegram Mini Apps (TMA) и TON Foundation.
Пользователь — создатель концепции Telegram Mini App виш-листа (Wishlist & Gifts Now), где виш-лист привязан к профилю пользователя и активирует режим «Подарки сейчас» в дни рождения и праздники с тайным бронированием и сбором вскладчину.

Вопрос/ситуация пользователя: "${question}"
Текущая стадия: "${userStage || 'Идея и прототип'}"

Дай четкий, практичный, вдохновляющий и профессиональный ответ на русском языке.
Опиши:
1. Конкретные шаги (заявки на TON Grants, Telegram Apps Center, Product Hunt, конкурсы Durov's Code / The Open League).
2. Как превратить идею в доходный бизнес или продать проект инвесторам.
3. Финансовые и виральные метрики, которые ценят в Telegram.
Структурируй ответ с красивыми маркдаун списками и эмодзи.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
    });

    res.json({ reply: response.text, source: 'gemini' });
  } catch (error) {
    console.error('Gemini pitch advisor error:', error);
    res.status(500).json({ error: 'Failed to advise' });
  }
});

// Setup Vite development server or static production files
async function setupVite() {
  const distPath = path.join(process.cwd(), 'dist');
  const hasDist = fs.existsSync(distPath) && fs.existsSync(path.join(distPath, 'index.html'));

  if (process.env.NODE_ENV === 'production' && hasDist) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Vite middleware for development or fallback
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Telegram Wishlist TMA server running at http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
