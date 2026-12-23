export type Locale = 'ru' | 'uz';
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export type LayoutStyle = {
  width: number;
  containerWidth: number;
  minHeight: number;
  align: 'left' | 'center' | 'right';
  verticalAlign: 'top' | 'middle' | 'bottom';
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
  backgroundMode: 'solid' | 'gradient' | 'image';
  gradientStart: string;
  gradientEnd: string;
  gradientStartPosition: number;
  gradientEndPosition: number;
  gradientAngle: number;
  gradientType: 'linear' | 'radial';
  gradientCenterX: number;
  gradientCenterY: number;
  backgroundImage: string;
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
  customBlock?: { html: string; css: string; script?: string };
  content: BlockContent;
  styles: LayoutStyle;
  responsive: { tablet?: Partial<LayoutStyle>; mobile?: Partial<LayoutStyle> };
};

export type ChromeBlockDefinition = {
  id: string;
  name: string;
  html: string;
  css: string;
  script?: string;
  category?: string;
  sourceUrl?: string;
  previewImage?: string;
  designPrompt?: string;
  fields?: { ru: Record<string, string>; uz: Record<string, string> };
  createdAt: string;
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
  width: 100, containerWidth: 1120, minHeight: 0, align: 'left', verticalAlign: 'top', layout: 'text-left', columns: 3, gap: 24,
  paddingTop: 54, paddingBottom: 54, paddingX: 48, marginTop: 0, marginBottom: 0,
  radius: 0, cardRadius: 8, buttonRadius: 4, borderWidth: 0, borderColor: '#e5e6df', shadow: 'none', opacity: 100,
  background: '#ffffff', backgroundMode: 'solid', gradientStart: '#f2f2ee', gradientEnd: '#dfe4c2', gradientStartPosition: 0, gradientEndPosition: 100, gradientAngle: 135, gradientType: 'linear', gradientCenterX: 50, gradientCenterY: 50, backgroundImage: '', textColor: '#252622', accentColor: '#d7e64c', overlay: 30,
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

export function backgroundCss(style: LayoutStyle) {
  if (style.backgroundMode === 'gradient') {
    const stops = `${style.gradientStart} ${style.gradientStartPosition}%,${style.gradientEnd} ${style.gradientEndPosition}%`;
    return style.gradientType === 'radial'
      ? `radial-gradient(circle at ${style.gradientCenterX}% ${style.gradientCenterY}%,${stops})`
      : `linear-gradient(${style.gradientAngle}deg,${stops})`;
  }
  if (style.backgroundMode === 'image' && style.backgroundImage) {
    return `linear-gradient(rgba(23,24,20,${style.overlay / 100}),rgba(23,24,20,${style.overlay / 100})),url("${style.backgroundImage}") center/cover`;
  }
  return style.background;
}
