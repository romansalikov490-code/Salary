'use client';

import Image from 'next/image';
import {
  AlignCenter, AlignLeft, AlignRight, ArrowRight, BoxSelect, ChevronDown, ChevronRight, Copy, Download, Eye,
  EyeOff, FileImage, Grid2X2, Hand, Heading1, ImagePlus, LayoutDashboard, Link2, List,
  Moon, MousePointer2, Move, Plus, Redo2, Search, Settings2, SlidersHorizontal, Smartphone, Sparkles,
  Sun, Tablet, Trash2, Type, Undo2, Upload, X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type DragEvent } from 'react';
import { backgroundCss, baseStyle, createBlock, type Breakpoint, type ChromeBlockDefinition, type LayoutStyle, type Locale, type SiteBlock, type SiteTemplate } from '@/lib/model';
import { compressImageToWebp } from '@/lib/images';
import { exportStaticSite } from '@/lib/export';
import { createZip } from '@/lib/zip';
import { templates } from '@/lib/templates';

const blockTypes = [
  { type: 'header', title: 'Навигация', category: 'Основа', icon: LayoutDashboard },
  { type: 'hero', title: 'Обложка', category: 'Основа', icon: Heading1 },
  { type: 'cards', title: 'Карточки', category: 'Контент', icon: Grid2X2 },
  { type: 'features', title: 'Преимущества', category: 'Контент', icon: List },
  { type: 'products', title: 'Товары', category: 'Контент', icon: BoxSelect },
  { type: 'quote', title: 'Цитата', category: 'Контент', icon: Type },
  { type: 'image', title: 'Изображение', category: 'Медиа', icon: FileImage },
  { type: 'footer', title: 'Подвал', category: 'Основа', icon: Link2 },
];
const categories = ['Все', 'Основа', 'Контент', 'Медиа', 'Chrome'];
const breakpointLabels: Record<Breakpoint, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' };
const shadowValues: Record<LayoutStyle['shadow'], string> = { none: 'none', S: '0 3px 12px #17180f12', M: '0 10px 26px #17180f1d', L: '0 18px 42px #17180f24', XL: '0 28px 64px #17180f30' };
type History = { past: SiteBlock[][]; future: SiteBlock[][] };
type Theme = 'light' | 'dark';

function cloneBlocks(blocks: SiteBlock[]) { return JSON.parse(JSON.stringify(blocks)) as SiteBlock[]; }
function Templates({ onSelect, theme, onToggleTheme }: { onSelect: (template: SiteTemplate) => void; theme: Theme; onToggleTheme: () => void }) {
  return <main className="template-screen" data-theme={theme}>
    <div className="template-top"><div className="brand"><span className="brand-mark">f.</span>forma <span className="crumb">/ studio</span></div><button className="tool-button" aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />} {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</button></div>
    <p className="template-kicker" style={{ maxWidth: 1180, margin: '60px auto 0' }}>Новый проект · Выберите основу</p>
    <h1 className="template-heading" style={{ maxWidth: 1180, margin: '0 auto 14px' }}>С чего начнём<br />сегодня?</h1>
    <p className="template-copy" style={{ maxWidth: 1180, margin: '0 auto' }}>Четыре тщательно собранные отправные точки. Каждую можно перестроить под свой голос, задачу и аудиторию.</p>
    <div className="template-grid">{templates.map((template, index) => <button key={template.id} className="template-card" onClick={() => onSelect(template)}>
      <div className={`template-preview ${template.style}`}><div className="preview-nav"><span>{['ВЕСТНИК', 'TAM', 'ATELIER 08', 'QADAM'][index]}</span><span>{['ГОРОД · КУЛЬТУРА', 'КОЛЛЕКЦИЯ', 'ПРОЕКТЫ', 'УСЛУГИ'][index]}</span></div><div className="preview-rule" /><div className="preview-head">{template.blocks[1].content.title.ru}</div><div className="preview-small">{template.blocks[1].content.body.ru}</div><div className="preview-pills"><i /><i /></div><div className="preview-bars"><i /><i /></div></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><p className="template-card-title">{template.name}</p><span className="panel-kicker">0{index + 1}</span></div><p className="template-card-meta">{template.category} · RU / UZ</p><p className="template-card-meta" style={{ lineHeight: 1.5 }}>{template.description}</p>
    </button>)}</div>
  </main>;
}

function BlockPreview({ block, locale, breakpoint, selected, showMeasures, onSelect, onEdit, onDelete, onDuplicate, onToggle, onDragStart, onDragOver, onDrop, insertion }: {
  block: SiteBlock; locale: Locale; breakpoint: Breakpoint; selected: boolean; showMeasures: boolean; onSelect: () => void; onEdit: (field: 'eyebrow' | 'title' | 'body' | 'button', value: string) => void;
  onDelete: () => void; onDuplicate: () => void; onToggle: () => void; onDragStart: (event: DragEvent) => void; onDragOver: (event: DragEvent) => void; onDrop: (event: DragEvent) => void; insertion: 'before' | 'after' | null;
}) {
  const style = { ...block.styles, ...(breakpoint === 'tablet' ? block.responsive.tablet : breakpoint === 'mobile' ? block.responsive.mobile : {}) };
  const customStyle: CSSProperties = {
    width: `${style.width}%`, maxWidth: style.containerWidth, minHeight: style.minHeight || undefined,
    margin: `${style.marginTop}px auto ${style.marginBottom}px`, padding: `${style.paddingTop}px ${style.paddingX}px ${style.paddingBottom}px`,
    borderRadius: style.radius, border: style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor}` : undefined,
    background: backgroundCss(style),
    color: style.textColor, boxShadow: shadowValues[style.shadow], opacity: style.opacity / 100, display: 'flex', flexDirection: 'column',
    justifyContent: style.verticalAlign === 'middle' ? 'center' : style.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start',
    textAlign: style.align as CSSProperties['textAlign'], fontFamily: style.headingFont === 'serif' ? 'Georgia, serif' : style.headingFont === 'mono' ? 'monospace' : undefined,
  };
  const isDark = style.textColor.toLowerCase() === '#ffffff' || style.textColor.toLowerCase() === '#f3f3ed';
  const headingFamily = style.headingFont === 'serif' ? 'Georgia, serif' : style.headingFont === 'mono' ? 'monospace' : 'inherit';
  return <section draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onClick={(event) => { event.stopPropagation(); onSelect(); }} className={`canvas-block ${selected ? 'selected' : ''} ${block.hidden ? 'hidden-block' : ''}`} style={{ position: 'relative' }}>
    {insertion && <div className={`insertion-line ${insertion}`} />}
    {selected && <div className="block-floating"><span className="drag-handle" title="Перетащить блок"><Move size={11} /> {block.name}</span><button title="Дублировать" onClick={(event) => { event.stopPropagation(); onDuplicate(); }}><Copy size={12} /></button><button title={block.hidden ? 'Показать' : 'Скрыть'} onClick={(event) => { event.stopPropagation(); onToggle(); }}>{block.hidden ? <Eye size={12} /> : <EyeOff size={12} />}</button><button title="Удалить" onClick={(event) => { event.stopPropagation(); onDelete(); }}><Trash2 size={12} /></button></div>}
    {showMeasures && <><div className="measure-summary">Ширина {style.width}% · контейнер {style.containerWidth}px · min-height {style.minHeight}px</div>{style.marginTop > 0 && <div className="measure-margin measure-margin-top" style={{ height: style.marginTop }}><span>margin-top · {style.marginTop}px</span></div>}</>}
    <div className={`site-section ${block.type}`} style={customStyle}>
      {showMeasures && <div className="measure-overlay" aria-hidden="true"><div className="measure-padding measure-padding-top" style={{ height: style.paddingTop }}><span>padding-top · {style.paddingTop}px</span></div><div className="measure-padding measure-padding-bottom" style={{ height: style.paddingBottom }}><span>padding-bottom · {style.paddingBottom}px</span></div><div className="measure-padding measure-padding-left" style={{ width: style.paddingX, top: style.paddingTop, bottom: style.paddingBottom }}><span>paddingX · {style.paddingX}px</span></div><div className="measure-padding measure-padding-right" style={{ width: style.paddingX, top: style.paddingTop, bottom: style.paddingBottom }}><span>paddingX · {style.paddingX}px</span></div><div className="measure-gap">gap · {style.gap}px</div></div>}
      <div className="site-section-head"><span contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('eyebrow', event.currentTarget.textContent || '')}>{block.content.eyebrow[locale]}</span>{block.type === 'header' && <span className="site-nav">{locale === 'ru' ? 'Проекты　Услуги　О нас　Контакты' : 'Loyihalar　Xizmatlar　Biz haqimizda　Aloqa'}　↗</span>}</div>
      {block.customBlock ? <iframe className="chrome-preview" title={block.name} sandbox="allow-scripts" srcDoc={`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:16px Arial,sans-serif}${block.customBlock.css}</style></head><body>${block.customBlock.html}${block.customBlock.script ? `<script>${block.customBlock.script.replace(/<\/script/gi, '<\\/script')}</script>` : ''}</body></html>`} /> : (block.type === 'products' || block.type === 'cards' || block.type === 'features') && <div className="site-grid" style={{ gridTemplateColumns: `repeat(${breakpoint === 'mobile' ? 1 : style.columns}, minmax(0,1fr))`, gap: style.gap }}><div><h2 contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('title', event.currentTarget.textContent || '')} style={{ fontSize: Math.min(style.headingSize, 44), fontFamily: headingFamily, fontWeight: style.fontWeight, lineHeight: style.lineHeight, letterSpacing: `${style.tracking}em` }}>{block.content.title[locale]}</h2><p contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('body', event.currentTarget.textContent || '')} style={{ fontSize: style.bodySize }}>{block.content.body[locale]}</p></div>{Array.from({ length: Math.max(2, Math.min(style.columns, 4)) }, (_, index) => <article key={index} className="site-card" style={{ borderRadius: style.cardRadius }}><div className="site-card-image" style={{ background: `linear-gradient(135deg, ${style.accentColor}77, #d8d9d1)`, position: 'relative' }}>{block.content.image ? <Image src={block.content.image} alt="" fill unoptimized style={{ objectFit: 'cover' }} /> : <span>0{index + 1}</span>}</div><span className="site-card-title">{index === 0 ? block.content.title[locale] : locale === 'ru' ? ['Материалы с историей', 'Новая городская среда', 'Сделано рядом'][index - 1] : ['Tarixga ega materiallar', 'Yangi shahar muhiti', 'Yaqinda tayyorlangan'][index - 1]}</span><span className="site-card-price">{block.type === 'products' ? `${['185 000', '320 000', '490 000'][index % 3]} UZS` : locale === 'ru' ? 'Читать историю ↗' : 'Hikoyani o‘qish ↗'}</span></article>)}</div>}
      {!block.customBlock && !(block.type === 'products' || block.type === 'cards' || block.type === 'features') && <div className={`site-copy ${block.type === 'hero' ? 'is-hero' : ''} ${style.layout}`}><div className="site-copy-text"><h2 contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('title', event.currentTarget.textContent || '')} style={{ fontSize: style.headingSize, fontFamily: headingFamily, fontWeight: style.fontWeight, lineHeight: style.lineHeight, letterSpacing: `${style.tracking}em` }}>{block.content.title[locale]}</h2><p contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('body', event.currentTarget.textContent || '')} style={{ fontSize: style.bodySize }}>{block.content.body[locale]}</p>{block.type !== 'footer' && <button className="site-cta" style={{ borderRadius: style.buttonRadius, background: style.accentColor, color: isDark ? '#252622' : '#222' }} onClick={(event) => event.stopPropagation()}><span contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('button', event.currentTarget.textContent || '')}>{block.content.button[locale]}</span> <ArrowRight size={14} /></button>}</div>{block.content.image && <Image className="inline-image" src={block.content.image} alt="Загруженное изображение" width={1200} height={600} unoptimized />}</div>}
    </div>
    {showMeasures && style.marginBottom > 0 && <div className="measure-margin measure-margin-bottom" style={{ height: style.marginBottom }}><span>margin-bottom · {style.marginBottom}px</span></div>}
  </section>;
}

export function Studio() {
  const [template, setTemplate] = useState<SiteTemplate | null>(null);
  const [blocks, setBlocks] = useState<SiteBlock[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [locale, setLocale] = useState<Locale>('ru');
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('desktop');
  const [tab, setTab] = useState<'content' | 'design'>('content');
  const [category, setCategory] = useState('Все');
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<History>({ past: [], future: [] });
  const [insertion, setInsertion] = useState<{ id: string; position: 'before' | 'after' } | null>(null);
  const [chromeBlocks, setChromeBlocks] = useState<ChromeBlockDefinition[]>([]);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const savedTheme = localStorage.getItem('forma-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
    const saved = localStorage.getItem('forma-project');
    if (saved) {
      try {
        const project = JSON.parse(saved) as { templateId: string; blocks: SiteBlock[] };
        const match = templates.find((item) => item.id === project.templateId);
        if (match && project.blocks?.length) { setTemplate(match); setBlocks(project.blocks); setSelectedId(project.blocks[0].id); }
      } catch { localStorage.removeItem('forma-project'); }
    }
  }, []);

  useEffect(() => { localStorage.setItem('forma-theme', theme); }, [theme]);

  const refreshChromeBlocks = useCallback(async () => {
    try {
      const response = await fetch('/api/blocks');
      if (!response.ok) { setToast(`API Chrome-блоков вернул ошибку ${response.status}.`); return; }
      const result = await response.json() as { blocks: ChromeBlockDefinition[] };
      setChromeBlocks(result.blocks ?? []);
    } catch { setToast('Не удалось подключиться к API Chrome-блоков. Проверьте, запущен ли сервер.'); }
  }, []);
  useEffect(() => { void refreshChromeBlocks(); }, [refreshChromeBlocks]);

  useEffect(() => {
    if (!template) return;
    try { localStorage.setItem('forma-project', JSON.stringify({ templateId: template.id, blocks })); }
    catch { setToast('Локальное хранилище переполнено. Уменьшите размер фотографий.'); }
  }, [template, blocks]);

  const selected = useMemo(() => blocks.find((block) => block.id === selectedId) ?? null, [blocks, selectedId]);
  const visibleTypes = blockTypes.filter((item) => (category === 'Все' || item.category === category) && item.title.toLowerCase().includes(query.toLowerCase()));
  const visibleChromeBlocks = chromeBlocks.filter((item) => (category === 'Все' || category === 'Chrome') && item.name.toLowerCase().includes(query.toLowerCase()));
  const setNextBlocks = useCallback((next: SiteBlock[]) => {
    setHistory((value) => ({ past: [...value.past.slice(-39), cloneBlocks(blocks)], future: [] }));
    setBlocks(next);
  }, [blocks]);
  const editContent = (field: 'eyebrow' | 'title' | 'body' | 'button', lang: Locale, value: string) => {
    if (!selected) return;
    setNextBlocks(blocks.map((block) => block.id === selected.id ? { ...block, content: { ...block.content, [field]: { ...block.content[field], [lang]: value } } } : block));
  };
  const editStyle = (patch: Partial<LayoutStyle>) => {
    if (!selected) return;
    setNextBlocks(blocks.map((block) => {
      if (block.id !== selected.id) return block;
      if (breakpoint === 'desktop') return { ...block, styles: { ...block.styles, ...patch } };
      const key = breakpoint === 'tablet' ? 'tablet' : 'mobile';
      return { ...block, responsive: { ...block.responsive, [key]: { ...block.responsive[key], ...patch } } };
    }));
  };
  const changeSelectedText = (field: 'eyebrow' | 'title' | 'body' | 'button', value: string) => {
    if (!selected || selected.content[field][locale] === value) return;
    setNextBlocks(blocks.map((block) => block.id === selected.id ? { ...block, content: { ...block.content, [field]: { ...block.content[field], [locale]: value } } } : block));
  };
  const insertBlock = (type: string, title: string, kind: string, at = blocks.length) => {
    const item = createBlock(type, title, kind);
    const result = [...blocks]; result.splice(at, 0, item); setNextBlocks(result); setSelectedId(item.id);
  };
  const insertChromeBlock = (source: ChromeBlockDefinition, at = blocks.length) => {
    const item = createBlock('chrome', source.name, 'Chrome');
    item.custom = true; item.customBlock = { html: source.html, css: source.css, script: source.script };
    item.styles.headingSize = 34; item.styles.paddingTop = 28; item.styles.paddingBottom = 28;
    const result = [...blocks]; result.splice(at, 0, item); setNextBlocks(result); setSelectedId(item.id);
  };
  const undo = () => { if (!history.past.length) return; const previous = history.past[history.past.length - 1]; setHistory({ past: history.past.slice(0, -1), future: [cloneBlocks(blocks), ...history.future] }); setBlocks(previous); };
  const redo = () => { if (!history.future.length) return; const next = history.future[0]; setHistory({ past: [...history.past, cloneBlocks(blocks)], future: history.future.slice(1) }); setBlocks(next); };
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input,textarea,select'))) return;
      event.preventDefault(); if (event.shiftKey) redo(); else undo();
    };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  });
  const chooseTemplate = (next: SiteTemplate) => { setTemplate(next); setBlocks(cloneBlocks(next.blocks)); setSelectedId(next.blocks[1]?.id ?? next.blocks[0].id); setHistory({ past: [], future: [] }); };
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  const resetSelectedStyles = () => {
    if (!selected) return;
    setNextBlocks(blocks.map((block) => {
      if (block.id !== selected.id) return block;
      if (breakpoint === 'desktop') return { ...block, styles: { ...baseStyle } };
      const key = breakpoint === 'tablet' ? 'tablet' : 'mobile';
      const responsive = { ...block.responsive }; delete responsive[key];
      return { ...block, responsive };
    }));
  };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const onDropAt = (event: DragEvent, targetId: string) => {
    event.preventDefault(); event.stopPropagation();
    const box = event.currentTarget.getBoundingClientRect();
    const after = targetId ? event.clientY > box.top + box.height / 2 : true;
    let targetIndex = targetId ? blocks.findIndex((block) => block.id === targetId) + (after ? 1 : 0) : blocks.length;
    const chromeId = event.dataTransfer.getData('application/x-forma-chrome');
    if (chromeId) {
      const source = chromeBlocks.find((block) => block.id === chromeId);
      if (source) insertChromeBlock(source, targetIndex);
      setInsertion(null); return;
    }
    const newType = event.dataTransfer.getData('application/x-forma-type');
    if (newType) {
      const title = event.dataTransfer.getData('application/x-forma-title');
      const type = blockTypes.find((item) => item.type === newType);
      insertBlock(newType, title || type?.title || 'Новая секция', type?.category || 'Основа', targetIndex);
      setInsertion(null); return;
    }
    const sourceId = event.dataTransfer.getData('text/plain');
    const sourceIndex = blocks.findIndex((block) => block.id === sourceId);
    if (sourceIndex < 0) { setInsertion(null); return; }
    if (sourceIndex < targetIndex) targetIndex -= 1;
    if (sourceIndex === targetIndex) { setInsertion(null); return; }
    const next = [...blocks]; const [moved] = next.splice(sourceIndex, 1); next.splice(targetIndex, 0, moved); setNextBlocks(next); setInsertion(null);
  };
  const uploadImage = async (file: File) => {
    if (!selected) return;
    try {
      const dataUrl = await compressImageToWebp(file);
      setNextBlocks(blocks.map((block) => block.id === selected.id ? { ...block, content: { ...block.content, image: dataUrl } } : block));
      const size = Math.round((dataUrl.length * .75) / 1024);
      notify(`Фото сжато в WebP · около ${size} КБ`);
    } catch (error) { notify(error instanceof Error ? error.message : 'Не получилось обработать фото'); }
  };
  const downloadSite = () => {
    if (!template) return;
    const { html, css } = exportStaticSite(blocks, locale, template.name);
    const zip = createZip([
      { name: 'index.html', content: html },
      { name: 'styles.css', content: css },
      { name: 'README.txt', content: `Автономный сайт «${template.name}». Откройте index.html в браузере. Изображения включены в HTML, интернет не требуется.` },
    ]);
    const url = URL.createObjectURL(zip);
    const link = document.createElement('a'); link.href = url; link.download = `${template.id}-site.zip`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Автономный сайт собран в ZIP');
  };

  if (!template) return <Templates onSelect={chooseTemplate} theme={theme} onToggleTheme={toggleTheme} />;

  const styleValues = selected ? { ...selected.styles, ...(breakpoint === 'tablet' ? selected.responsive.tablet : breakpoint === 'mobile' ? selected.responsive.mobile : {}) } : baseStyle;
  const control = (label: string, key: keyof LayoutStyle, min: number, max: number, unit: string, step = 1) => {
    const value = Number(styleValues[key]);
    return <div className="control-row" key={String(key)}><label>{label}</label><div className="control-input"><input aria-label={`${label} слайдер`} type="range" min={min} max={max} step={step} value={value} onChange={(event) => editStyle({ [key]: Number(event.target.value) })} /><input aria-label={label} type="number" min={min} max={max} step={step} value={value} onChange={(event) => editStyle({ [key]: Number(event.target.value) })} /><span className="control-unit">{unit}</span></div></div>;
  };
  const gradientControls = <><span className="inspector-label" style={{ marginTop: 9 }}>Тип градиента</span><div className="segmented">{([{ value: 'linear', label: 'Линейный' }, { value: 'radial', label: 'Радиальный' }] as const).map(({ value, label }) => <button key={value} className={styleValues.gradientType === value ? 'active' : ''} onClick={() => editStyle({ gradientType: value })}>{label}</button>)}</div><div className="color-line">Цвет 1 <input type="color" value={styleValues.gradientStart} onChange={(event) => editStyle({ gradientStart: event.target.value })} /></div>{control('Граница цвета 1', 'gradientStartPosition', 0, 100, '%')}<div className="color-line">Цвет 2 <input type="color" value={styleValues.gradientEnd} onChange={(event) => editStyle({ gradientEnd: event.target.value })} /></div>{control('Граница цвета 2', 'gradientEndPosition', 0, 100, '%')}{styleValues.gradientType === 'linear' ? control('Угол', 'gradientAngle', 0, 360, '°') : <>{control('Центр по X', 'gradientCenterX', 0, 100, '%')}{control('Центр по Y', 'gradientCenterY', 0, 100, '%')}</>}</>;

  return <div className="app-shell" data-theme={theme}>
    <header className="topbar"><button className="brand" style={{ border: 0, background: 'none', padding: 0, cursor: 'pointer' }} onClick={() => setTemplate(null)}><span className="brand-mark">f.</span>forma</button><span className="crumb">/</span><span className="crumb">{template.name}</span><span className="top-spacer" />{previewOnly && <button className="tool-button" onClick={() => setPreviewOnly(false)}><X size={13} /> Вернуться в редактор</button>}<span className="top-meta">Сохранено локально</span><button className="tool-button theme-toggle" aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}</button><span className="avatar">РС</span></header>
    <div className={`workspace ${previewOnly ? 'preview-only' : ''} ${inspectorOpen ? 'inspector-open' : ''}`}>
      <aside className="left-panel"><div className="panel-heading"><span className="panel-title">Библиотека</span><button className="tool-button" aria-label="Добавить блок" onClick={() => insertBlock('hero', 'Новая секция', 'Основа')}><Plus size={13} /></button></div><div className="panel-body"><p className="eyebrow">Структура страницы</p><div className="search-box"><Search size={13} /><input placeholder="Найти блок" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="category-row">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div><p className="eyebrow">Добавить секцию</p><div className="block-list">{visibleTypes.map((item) => { const Icon = item.icon; return <button draggable className="block-item" key={item.type} onClick={() => insertBlock(item.type, item.title, item.category)} onDragStart={(event) => { event.dataTransfer.setData('application/x-forma-type', item.type); event.dataTransfer.setData('application/x-forma-title', item.title); event.dataTransfer.effectAllowed = 'copy'; }}><span className="block-icon"><Icon size={14} /></span><span className="block-label">{item.title}</span><span className="block-hint">+</span></button>; })}</div>{visibleChromeBlocks.length > 0 && <><div className="chrome-library-heading"><p className="eyebrow">Блоки из Chrome · {chromeBlocks.length}</p><button className="tool-button" title="Обновить список" onClick={() => void refreshChromeBlocks()}><Redo2 size={11} /></button></div><div className="block-list">{visibleChromeBlocks.map((item) => <button draggable className="block-item" key={item.id} onClick={() => insertChromeBlock(item)} onDragStart={(event) => { event.dataTransfer.setData('application/x-forma-chrome', item.id); event.dataTransfer.effectAllowed = 'copy'; }}><span className="block-icon"><Sparkles size={13} /></span><span className="block-label">{item.name}</span><span className="block-hint">+</span></button>)}</div></>}<div style={{ marginTop: 24, paddingTop: 15, borderTop: '1px solid #ecece6' }}><p className="eyebrow">На странице · {blocks.length}</p>{blocks.map((block, index) => <button key={block.id} className={selectedId === block.id ? 'block-item selected' : 'block-item'} onClick={() => setSelectedId(block.id)}><span className="panel-kicker">{String(index + 1).padStart(2, '0')}</span><span className="block-label" style={{ fontSize: 10 }}>{block.name}</span>{block.hidden && <EyeOff size={11} color="#92948b" />}</button>)}</div></div></aside>

      <main className="canvas-area"><div className="canvas-toolbar"><div><div className="page-title">Главная</div><div className="page-subtitle">/{template.id === 'news' ? 'novosti' : template.id === 'shop' ? 'catalog' : 'home'}</div></div><span className="toolbar-spacer" /><button className="mobile-inspector-toggle tool-button" aria-label="Открыть инспектор" onClick={() => setInspectorOpen(!inspectorOpen)}><SlidersHorizontal size={13} /></button><button className="tool-button" title="Отменить Ctrl+Z" disabled={!history.past.length} onClick={undo}><Undo2 size={14} /></button><button className="tool-button" title="Повторить Ctrl+Shift+Z" disabled={!history.future.length} onClick={redo}><Redo2 size={14} /></button><span className="divider" /><div className="device-switch">{(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((item) => { const Icon = item === 'desktop' ? MonitorGlyph : item === 'tablet' ? Tablet : Smartphone; return <button key={item} aria-label={breakpointLabels[item]} title={`${breakpointLabels[item]} ${item === 'desktop' ? '1280' : item === 'tablet' ? '768' : '390'}px`} className={breakpoint === item ? 'active' : ''} onClick={() => setBreakpoint(item)}><Icon size={13} /></button>; })}</div><span className="divider" /><button className={`tool-button ${locale === 'ru' ? 'active' : ''}`} onClick={() => setLocale('ru')}>RU</button><button className={`tool-button ${locale === 'uz' ? 'active' : ''}`} onClick={() => setLocale('uz')}>UZ</button><button className="tool-button" onClick={() => setPreviewOnly(!previewOnly)}><Eye size={12} /> {previewOnly ? 'Закрыть просмотр' : 'Просмотр'}</button><button className="tool-button primary" onClick={downloadSite}><Download size={12} /> Скачать ZIP</button></div>
        <div className="canvas-scroll"><div className="canvas-meta"><span>{breakpointLabels[breakpoint]} · {breakpoint === 'desktop' ? 1280 : breakpoint === 'tablet' ? 768 : 390}px</span><span><MousePointer2 size={10} style={{ verticalAlign: 'middle' }} /> Выберите секцию для редактирования</span></div><div className={`site-page ${breakpoint}`} onClick={() => setSelectedId('')} onDragOver={(event) => { event.preventDefault(); if (!event.dataTransfer.types.includes('text/plain')) setInsertion({ id: '', position: 'after' }); }} onDrop={(event) => onDropAt(event, '')}>{blocks.length ? blocks.map((block) => <BlockPreview key={block.id} block={block} locale={locale} breakpoint={breakpoint} selected={selectedId === block.id} showMeasures={selectedId === block.id && tab === 'design'} insertion={insertion?.id === block.id ? insertion.position : null} onSelect={() => setSelectedId(block.id)} onEdit={(field, value) => changeSelectedText(field, value)} onDelete={() => { const next = blocks.filter((item) => item.id !== block.id); setNextBlocks(next); setSelectedId(next[0]?.id ?? ''); }} onDuplicate={() => { const copy = { ...block, id: crypto.randomUUID(), name: `${block.name} — копия` }; const next = [...blocks]; next.splice(next.findIndex((item) => item.id === block.id) + 1, 0, copy); setNextBlocks(next); setSelectedId(copy.id); }} onToggle={() => setNextBlocks(blocks.map((item) => item.id === block.id ? { ...item, hidden: !item.hidden } : item))} onDragStart={(event) => { event.dataTransfer.setData('text/plain', block.id); event.dataTransfer.effectAllowed = 'move'; }} onDragOver={(event) => { event.preventDefault(); event.stopPropagation(); const box = event.currentTarget.getBoundingClientRect(); setInsertion({ id: block.id, position: event.clientY < box.top + box.height / 2 ? 'before' : 'after' }); }} onDrop={(event) => onDropAt(event, block.id)} />) : <div className="empty-canvas"><div><Sparkles size={20} /><p>Добавьте первую секцию из библиотеки</p></div></div>}</div></div>
        <div className="statusbar"><span><span style={{ color: '#a4b331' }}>●</span> Все изменения сохранены</span><span>{locale.toUpperCase()} · {breakpointLabels[breakpoint]}</span></div>
      </main>

      <aside className="right-panel"><div className="panel-heading"><div className="right-tabs"><button className={tab === 'content' ? 'active' : ''} onClick={() => setTab('content')}>Контент</button><button className={tab === 'design' ? 'active' : ''} onClick={() => setTab('design')}>Дизайн</button></div><button className="mobile-inspector-toggle tool-button" aria-label="Закрыть инспектор" onClick={() => setInspectorOpen(false)}><X size={13} /></button><button className="desktop-settings tool-button" title="Настройки"><Settings2 size={13} /></button></div><div className="panel-body">{selected ? <><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }}><div><p className="eyebrow" style={{ marginBottom: 3 }}>{selected.custom ? 'Chrome-блок' : 'Выбранная секция'}</p><strong style={{ fontSize: 12 }}>{selected.name}</strong></div><div style={{ display: 'flex', gap: 4 }}><button className="tool-button" title={selected.hidden ? 'Показать секцию' : 'Скрыть секцию'} onClick={() => setNextBlocks(blocks.map((block) => block.id === selected.id ? { ...block, hidden: !block.hidden } : block))}>{selected.hidden ? <Eye size={12} /> : <EyeOff size={12} />}</button><button className="tool-button" title="Сбросить стили" onClick={resetSelectedStyles}><SlidersHorizontal size={12} /></button></div></div>
        <div style={{ marginBottom: 14 }}><span className="inspector-label">Адаптивный режим</span><div className="segmented">{(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((item) => <button key={item} className={breakpoint === item ? 'active' : ''} onClick={() => setBreakpoint(item)}>{item === 'desktop' ? 'Desktop' : item === 'tablet' ? 'Tablet' : 'Mobile'}</button>)}</div></div>
        {tab === 'content' ? <><p className="eyebrow">Русский · Узбекский</p>{(['eyebrow', 'title', 'body', 'button'] as const).map((field) => <div key={field} className="inspector-block"><span className="inspector-label">{{ eyebrow: 'Надзаголовок', title: 'Заголовок', body: 'Описание', button: 'Кнопка' }[field]}</span><div className="inline-fields"><textarea className="field" style={{ minHeight: 56, resize: 'vertical' }} aria-label={`${field} RU`} value={selected.content[field].ru} onChange={(event) => editContent(field, 'ru', event.target.value)} /><textarea className="field" style={{ minHeight: 56, resize: 'vertical' }} aria-label={`${field} UZ`} value={selected.content[field].uz} onChange={(event) => editContent(field, 'uz', event.target.value)} /></div><div className="inline-fields" style={{ marginTop: 3, color: '#999b91', fontSize: 8 }}><span>RU</span><span>UZ</span></div></div>)}<label className="tool-button" style={{ width: '100%', justifyContent: 'center', minHeight: 34 }}><ImagePlus size={13} /> Загрузить фото · WebP<input type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadImage(file); event.currentTarget.value = ''; }} /></label>{selected.content.image && <div className="image-note">Фото хранится в проекте и войдёт в ZIP как встроенное WebP.</div>}</> : <>
          <details className="accordion" open><summary>Макет и размеры <ChevronDown size={12} /></summary><div className="accordion-content">{control('Ширина секции', 'width', 40, 100, '%')}{control('Ширина контейнера', 'containerWidth', 320, 1280, 'px')}{control('Мин. высота', 'minHeight', 0, 900, 'px')}{control('Количество колонок', 'columns', 1, 4, '')}{control('Расстояние между', 'gap', 0, 80, 'px')}<span className="inspector-label" style={{ marginTop: 10 }}>Горизонтально</span><div className="segmented">{([{ value: 'left', icon: AlignLeft }, { value: 'center', icon: AlignCenter }, { value: 'right', icon: AlignRight }] as const).map(({ value, icon: Icon }) => <button key={value} className={styleValues.align === value ? 'active' : ''} aria-label={`Выравнивание ${value}`} onClick={() => editStyle({ align: value })}><Icon size={12} /></button>)}</div><span className="inspector-label" style={{ marginTop: 10 }}>По вертикали</span><div className="segmented">{([{ value: 'top', label: 'Верх' }, { value: 'middle', label: 'Центр' }, { value: 'bottom', label: 'Низ' }] as const).map(({ value, label }) => <button key={value} className={styleValues.verticalAlign === value ? 'active' : ''} onClick={() => editStyle({ verticalAlign: value })}>{label}</button>)}</div><span className="inspector-label" style={{ marginTop: 10 }}>Расположение</span><div className="segmented">{([{ value: 'text-left', label: 'Текст слева' }, { value: 'media-left', label: 'Медиа слева' }, { value: 'stacked', label: 'Столбцом' }] as const).map(({ value, label }) => <button key={value} className={styleValues.layout === value ? 'active' : ''} onClick={() => editStyle({ layout: value })}>{label}</button>)}</div></div></details>
          <details className="accordion" open><summary>Отступы <ChevronDown size={12} /></summary><div className="accordion-content">{control('Внутренний верхний', 'paddingTop', 0, 180, 'px')}{control('Внутренний нижний', 'paddingBottom', 0, 180, 'px')}{control('Внутренний по бокам', 'paddingX', 0, 120, 'px')}{control('Внешний верхний', 'marginTop', 0, 120, 'px')}{control('Внешний нижний', 'marginBottom', 0, 120, 'px')}<div className="preset-row">{[['Компактно', 28], ['Стандарт', 54], ['Воздух', 92]].map(([label, value]) => <button key={label} className="preset" onClick={() => editStyle({ paddingTop: Number(value), paddingBottom: Number(value) })}>{label}</button>)}</div></div></details>
          <details className="accordion"><summary>Скругление, рамки и тень <ChevronRight size={12} /></summary><div className="accordion-content">{control('Скругление блока', 'radius', 0, 48, 'px')}{control('Скругление карточек', 'cardRadius', 0, 48, 'px')}{control('Скругление кнопок', 'buttonRadius', 0, 999, 'px')}{control('Толщина рамки', 'borderWidth', 0, 8, 'px')}<div className="color-line">Цвет рамки <input type="color" value={styleValues.borderColor} onChange={(event) => editStyle({ borderColor: event.target.value })} /><span>{styleValues.borderColor}</span></div><span className="inspector-label">Тень</span><div className="segmented">{(['none', 'S', 'M', 'L', 'XL'] as const).map((value) => <button key={value} className={styleValues.shadow === value ? 'active' : ''} onClick={() => editStyle({ shadow: value })}>{value === 'none' ? 'Нет' : value}</button>)}</div>{control('Прозрачность', 'opacity', 10, 100, '%')}</div></details>
          <details className="accordion"><summary>Фон и цвета <ChevronRight size={12} /></summary><div className="accordion-content"><span className="inspector-label" style={{ marginTop: 9 }}>Тип фона</span><div className="segmented">{([{ value: 'solid', label: 'Цвет' }, { value: 'gradient', label: 'Градиент' }, { value: 'image', label: 'Фото' }] as const).map(({ value, label }) => <button key={value} className={styleValues.backgroundMode === value ? 'active' : ''} onClick={() => editStyle({ backgroundMode: value })}>{label}</button>)}</div>{styleValues.backgroundMode === 'solid' && <div className="color-line">Фон секции <input type="color" value={styleValues.background} onChange={(event) => editStyle({ background: event.target.value })} /></div>}{styleValues.backgroundMode === 'gradient' && gradientControls}{styleValues.backgroundMode === 'image' && <><label className="tool-button" style={{ width: '100%', justifyContent: 'center', minHeight: 32, marginTop: 8 }}><Upload size={12} /> Выбрать фоновое фото<input type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void compressImageToWebp(file).then((backgroundImage) => editStyle({ backgroundImage, backgroundMode: 'image' })).catch((error: unknown) => notify(error instanceof Error ? error.message : 'Ошибка обработки фото')); event.currentTarget.value = ''; }} /></label>{control('Затемнение фото', 'overlay', 0, 90, '%')}</>}{[['Цвет текста', 'textColor'], ['Цвет акцента', 'accentColor']].map(([label, key]) => <div className="color-line" key={key}>{label}<input type="color" value={styleValues[key as keyof LayoutStyle] as string} onChange={(event) => editStyle({ [key]: event.target.value })} /></div>)}<div className="preset-row">{[['Светлый', '#ffffff', '#252622'], ['Тёплый', '#f1eee8', '#292822'], ['Контраст', '#252622', '#f3f3ed']].map(([label, background, text]) => <button key={label} className="preset" onClick={() => editStyle({ background, backgroundMode: 'solid', textColor: text })}>{label}</button>)}</div></div></details>
          <details className="accordion"><summary>Типографика <ChevronRight size={12} /></summary><div className="accordion-content">{control('Размер заголовка', 'headingSize', 18, 96, 'px')}{control('Размер текста', 'bodySize', 10, 28, 'px')}{control('Жирность', 'fontWeight', 400, 800, '', 100)}{control('Межстрочный интервал', 'lineHeight', 1, 2, '×', .05)}{control('Трекинг', 'tracking', -.1, .2, 'em', .01)}<span className="inspector-label">Шрифт заголовков</span><div className="segmented">{(['auto', 'sans', 'serif', 'mono'] as const).map((value) => <button key={value} className={styleValues.headingFont === value ? 'active' : ''} onClick={() => editStyle({ headingFont: value })}>{value === 'auto' ? 'Авто' : value === 'sans' ? 'Sans' : value === 'serif' ? 'Serif' : 'Mono'}</button>)}</div></div></details>
        </>}</> : <div className="empty-canvas" style={{ minHeight: 250 }}><div><Hand size={18} /><p>Выберите секцию на холсте</p></div></div>}</div></aside>
    </div>
    {toast && <div className="toast"><span>✓</span> {toast}<button onClick={() => setToast('')} aria-label="Закрыть уведомление"><X size={12} /></button></div>}
  </div>;
}

function MonitorGlyph({ size = 14 }: { size?: number }) { return <span style={{ width: size, height: size * .72, border: '1.5px solid currentColor', borderRadius: 2, position: 'relative' }}><span style={{ position: 'absolute', left: '38%', right: '38%', bottom: -4, height: 2, background: 'currentColor' }} /></span>; }
