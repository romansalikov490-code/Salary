import { baseStyle, type SiteBlock, type SiteTemplate } from './model';

function block(id: string, type: string, name: string, category: string, ru: [string, string, string, string], uz: [string, string, string, string], styles: Partial<typeof baseStyle> = {}): SiteBlock {
  const [eyebrowRu, titleRu, bodyRu, buttonRu] = ru;
  const [eyebrowUz, titleUz, bodyUz, buttonUz] = uz;
  return {
    id, type, name, category,
    content: {
      eyebrow: { ru: eyebrowRu, uz: eyebrowUz }, title: { ru: titleRu, uz: titleUz },
      body: { ru: bodyRu, uz: bodyUz }, button: { ru: buttonRu, uz: buttonUz },
    },
    styles: { ...baseStyle, ...styles },
    responsive: { tablet: { headingSize: 42, paddingX: 32 }, mobile: { headingSize: 34, paddingX: 20, paddingTop: 40, paddingBottom: 40, columns: 1 } },
  };
}

export const templates: SiteTemplate[] = [
  {
    id: 'news', name: 'Городской вестник', category: 'Медиа', description: 'Новостное издание с редакционной подачей и крупными заголовками.', style: 'preview-news',
    blocks: [
      block('news-nav', 'header', 'Шапка издания', 'Навигация', ['ГОРОДСКОЙ ВЕСТНИК', 'Новости, которые ближе', 'Понедельник, 18 мая · Ташкент', 'Читать выпуск'], ['SHAHAR XABARLARI', 'Yaqin xabarlar', '18-may, dushanba · Toshkent', 'Nashrni o‘qish'], { background: '#f1eee8', headingFont: 'serif', headingSize: 58, paddingTop: 52, paddingBottom: 24, paddingX: 64 }),
      block('news-top', 'hero', 'Главная новость', 'Обложка', ['ГЛАВНАЯ ТЕМА · 08:40', 'Ташкент обновляет набережную Анхора', 'Новый пешеходный маршрут соединит исторический центр с зелёными кварталами. Первую очередь откроют этой осенью.', 'Все подробности'], ['ASOSIY MAVZU · 08:40', 'Toshkent Anhor sohilini yangilamoqda', 'Yangi piyodalar yo‘li tarixiy markazni yashil hududlar bilan bog‘laydi. Birinchi qism kuzda ochiladi.', 'Batafsil'], { background: '#f1eee8', headingFont: 'serif', headingSize: 62, paddingTop: 42, paddingBottom: 64, paddingX: 64, minHeight: 370 }),
      block('news-grid', 'cards', 'Важное за день', 'Подборка', ['ГОРОД · СЕГОДНЯ', 'Важное за день', 'Культура, городская среда и истории людей, которые меняют город.', 'Открыть материал'], ['SHAHAR · BUGUN', 'Kun yangiliklari', 'Madaniyat, shahar muhiti va uni o‘zgartirayotgan insonlar hikoyalari.', 'Maqolani ochish'], { headingFont: 'serif', headingSize: 40, columns: 3, paddingX: 64 }),
      block('news-footer', 'footer', 'Подвал издания', 'Навигация', ['ГОРОДСКОЙ ВЕСТНИК', 'Читайте свой город', 'Независимое городское издание. Новости и решения — без лишнего шума.', 'Подписаться'], ['SHAHAR XABARLARI', 'Shahringizni o‘qing', 'Mustaqil shahar nashri. Yangiliklar va yechimlar — ortiqcha shovqinsiz.', 'Obuna bo‘lish'], { background: '#242522', textColor: '#f3f3ed', headingFont: 'serif', headingSize: 34, paddingX: 64 }),
    ],
  },
  {
    id: 'shop', name: 'TAM — вещи на каждый день', category: 'Магазин', description: 'Магазин локальных предметов с ясной сеткой и ценами в сумах.', style: 'preview-shop',
    blocks: [
      block('shop-nav', 'header', 'Шапка магазина', 'Навигация', ['TAM / TASHKENT', 'Вещи с характером', 'Коллекция 2025', 'Корзина · 0'], ['TAM / TOSHKENT', 'O‘ziga xos buyumlar', '2025 kolleksiyasi', 'Savat · 0'], { background: '#eff2f4', headingFont: 'sans', headingSize: 44, paddingTop: 38, paddingBottom: 22, paddingX: 52 }),
      block('shop-hero', 'hero', 'Обложка магазина', 'Обложка', ['КОЛЛЕКЦИЯ № 04', 'Простые вещи. Хороший день.', 'Керамика, текстиль и предметы для дома от мастеров Узбекистана.', 'Смотреть коллекцию'], ['04-KOLLEKSIYA', 'Sodda buyumlar. Yaxshi kun.', 'O‘zbekiston ustalaridan kulolchilik, to‘qimachilik va uy jihozlari.', 'Kolleksiyani ko‘rish'], { background: '#dce8ed', textColor: '#1f3b50', headingSize: 60, paddingX: 52, minHeight: 350 }),
      block('shop-products', 'products', 'Популярное', 'Каталог', ['МАГАЗИН · ЛОКАЛЬНОЕ ПРОИЗВОДСТВО', 'Выбрали для вас', 'Предметы небольших мастерских. Сделано рядом, надолго.', 'В каталог'], ['DO‘KON · MAHALLIY ISHLAB CHIQARISH', 'Siz uchun tanladik', 'Kichik ustaxonalardan buyumlar. Yaqinda ishlab chiqarilgan, uzoq xizmat qiladi.', 'Katalogga'], { background: '#f9faf8', textColor: '#243342', headingSize: 40, columns: 3, paddingX: 52 }),
      block('shop-footer', 'footer', 'Подвал магазина', 'Навигация', ['TAM / TASHKENT', 'Мастерские рядом', 'Доставка по Узбекистану · Возврат 14 дней · Оплата картой.', 'Связаться'], ['TAM / TOSHKENT', 'Yaqin ustaxonalar', 'O‘zbekiston bo‘ylab yetkazib berish · 14 kun ichida qaytarish · Karta orqali to‘lov.', 'Bog‘lanish'], { background: '#243342', textColor: '#fff', headingSize: 31, paddingX: 52 }),
    ],
  },
  {
    id: 'business', name: 'Atelier / архитектура', category: 'Бизнес', description: 'Лаконичный лендинг студии с крупной типографикой и воздухом.', style: 'preview-business',
    blocks: [
      block('business-nav', 'header', 'Навигация студии', 'Навигация', ['ATELIER 08', 'Архитектура и среда', 'Ташкент · Самарканд', 'Проекты'], ['ATELIER 08', 'Arxitektura va muhit', 'Toshkent · Samarqand', 'Loyihalar'], { background: '#eaede5', textColor: '#29352b', headingFont: 'sans', headingSize: 43, paddingTop: 40, paddingBottom: 20, paddingX: 64 }),
      block('business-hero', 'hero', 'Первый экран', 'Обложка', ['АРХИТЕКТУРНОЕ БЮРО · 2014', 'Пространства, в которых хочется жить', 'Проектируем дома, общественные пространства и места встреч. От первого эскиза до ключей.', 'Обсудить проект'], ['ARXITEKTURA BYUROSI · 2014', 'Yashash istagi uyg‘otadigan makonlar', 'Uylar, jamoat joylari va uchrashuv maskanlarini loyihalaymiz. Ilk eskizdan kalitgacha.', 'Loyihani muhokama qilish'], { background: '#dfe6d8', textColor: '#29352b', headingSize: 66, paddingTop: 86, paddingBottom: 88, paddingX: 64, minHeight: 410 }),
      block('business-services', 'features', 'Подход', 'Услуги', ['ПОДХОД', 'Думаем о повседневной жизни', 'Свет, материалы и привычные маршруты важны так же, как фасад.', 'Посмотреть подход'], ['YONDASHUV', 'Kundalik hayot haqida o‘ylaymiz', 'Yorug‘lik, materiallar va odatiy yo‘nalishlar fasad kabi muhim.', 'Yondashuvni ko‘rish'], { textColor: '#29352b', headingSize: 43, columns: 3, paddingX: 64 }),
      block('business-footer', 'footer', 'Контакты', 'Навигация', ['ATELIER 08', 'Начнём с разговора', 'Для нового проекта напишите нам. Ответим в течение двух рабочих дней.', 'hello@atelier08.uz'], ['ATELIER 08', 'Suhbatdan boshlaymiz', 'Yangi loyiha bo‘yicha yozing. Ikki ish kuni ichida javob beramiz.', 'hello@atelier08.uz'], { background: '#29352b', textColor: '#f3f2e9', headingSize: 34, paddingX: 64 }),
    ],
  },
  {
    id: 'corporate', name: 'Qadam — команда для дела', category: 'Компания', description: 'Сайт услуг с ясной навигацией, понятными шагами и контактами.', style: 'preview-corporate',
    blocks: [
      block('corp-nav', 'header', 'Шапка компании', 'Навигация', ['QADAM / GROUP', 'Сервис для компаний', 'Ташкент и регионы', 'Запросить звонок'], ['QADAM / GROUP', 'Kompaniyalar uchun xizmat', 'Toshkent va viloyatlar', 'Qo‘ng‘iroq so‘rash'], { background: '#eeeff5', textColor: '#292b42', headingSize: 42, paddingTop: 40, paddingBottom: 24, paddingX: 56 }),
      block('corp-hero', 'hero', 'Вводный экран', 'Обложка', ['ОПЕРАЦИОННЫЕ УСЛУГИ · 12 ЛЕТ', 'Сложные процессы — понятным языком', 'Помогаем бизнесу навести порядок в операциях, документах и работе с клиентами.', 'Назначить встречу'], ['OPERATSION XIZMATLAR · 12 YIL', 'Murakkab jarayonlar — sodda tilda', 'Biznesga operatsiyalar, hujjatlar va mijozlar bilan ishlashni tartibga solishda yordam beramiz.', 'Uchrashuv belgilash'], { background: '#e4e7f0', textColor: '#2b2e46', headingSize: 58, paddingX: 56, minHeight: 360 }),
      block('corp-services', 'features', 'Услуги компании', 'Услуги', ['ЧТО МЫ ДЕЛАЕМ', 'Подключаемся там, где важно', 'Анализируем процессы, описываем стандарты и обучаем команду работать с новыми инструментами.', 'Все услуги'], ['NIMA QILAMIZ', 'Muhim joyda yordam beramiz', 'Jarayonlarni tahlil qilamiz, standartlarni yozamiz va jamoani yangi vositalar bilan ishlashga o‘rgatamiz.', 'Barcha xizmatlar'], { textColor: '#2b2e46', headingSize: 42, columns: 3, paddingX: 56 }),
      block('corp-footer', 'footer', 'Контакты и подвал', 'Навигация', ['QADAM / GROUP', 'Уверенный следующий шаг', 'Ташкент, ул. Шота Руставели, 45 · +998 71 200 45 45', 'Связаться'], ['QADAM / GROUP', 'Ishonchli keyingi qadam', 'Toshkent, Shota Rustaveli ko‘chasi, 45 · +998 71 200 45 45', 'Bog‘lanish'], { background: '#292b42', textColor: '#fff', headingSize: 33, paddingX: 56 }),
    ],
  },
];
