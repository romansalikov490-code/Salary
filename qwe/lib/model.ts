export type Locale = 'ru' | 'uz';
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export type LayoutStyle = {
  width: number;
  containerWidth: number;
  minHeight: number;
  align: 'left' | 'center' | 'right';
  layout: 'text-left' | 'media-left' | 'stacked';
  columns: number;
  gap: number;
  paddingTop: number;
  paddingBottom: number;
  paddingX: number;
  marginTop: number;
  marginBottom: number;
  radius: number;
  cardRadius: number;
  buttonRadius: number;
  borderWidth: number;
  borderColor: string;
  shadow: 'none' | 'S' | 'M' | 'L' | 'XL';
  opacity: number;
  background: string;
  textColor: string;
  accentColor: string;
  overlay: number;
  headingFont: 'auto' | 'sans' | 'serif' | 'mono';
  headingSize: number;
  bodySize: number;
  fontWeight: number;
  lineHeight: number;
  tracking: number;
};

export type BlockContent = {
  eyebrow: Record<Locale, string>;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  button: Record<Locale, string>;
  image?: string;
};

export type SiteBlock = {
  id: string;
  type: string;
  name: string;
  category: string;
  hidden?: boolean;
  custom?: boolean;
  content: BlockContent;
  styles: LayoutStyle;
  responsive: { tablet?: Partial<LayoutStyle>; mobile?: Partial<LayoutStyle> };
};

export type SiteTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  style: string;
  blocks: SiteBlock[];
};

export const baseStyle: LayoutStyle = {
  width: 100, containerWidth: 1120, minHeight: 0, align: 'left', layout: 'text-left', columns: 3, gap: 24,
  paddingTop: 54, paddingBottom: 54, paddingX: 48, marginTop: 0, marginBottom: 0,
  radius: 0, cardRadius: 8, buttonRadius: 4, borderWidth: 0, borderColor: '#e5e6df', shadow: 'none', opacity: 100,
  background: '#ffffff', textColor: '#252622', accentColor: '#d7e64c', overlay: 30,
  headingFont: 'auto', headingSize: 52, bodySize: 16, fontWeight: 600, lineHeight: 1.5, tracking: -0.03,
};

export function createBlock(type: string, title: string, category: string): SiteBlock {
  return {
    id: crypto.randomUUID(), type, name: title, category,
    content: {
      eyebrow: { ru: 'НОВАЯ СЕКЦИЯ', uz: 'YANGI BO‘LIM' },
      title: { ru: 'Расскажите о своей идее', uz: 'G‘oyangiz haqida so‘zlab bering' },
      body: { ru: 'Добавьте описание, которое поможет посетителю понять главное и сделать следующий шаг.', uz: 'Tashrif buyuruvchiga asosiy ma’lumotni yetkazadigan qisqa tavsif yozing.' },
      button: { ru: 'Подробнее', uz: 'Batafsil' },
    },
    styles: { ...baseStyle }, responsive: {},
  };
}
