'use client';

import Image from 'next/image';
import {
  AlignCenter, AlignLeft, AlignRight, ArrowRight, BoxSelect, ChevronDown, ChevronRight, Copy, Eye,
  EyeOff, FileImage, Grid2X2, Hand, Heading1, ImagePlus, LayoutDashboard, Link2, List,
  MousePointer2, Move, Plus, Redo2, Search, Settings2, SlidersHorizontal, Smartphone, Sparkles,
  Tablet, Trash2, Type, Undo2, X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type DragEvent } from 'react';
import { baseStyle, createBlock, type Breakpoint, type LayoutStyle, type Locale, type SiteBlock, type SiteTemplate } from '@/lib/model';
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
const categories = ['Все', 'Основа', 'Контент', 'Медиа'];
const breakpointLabels: Record<Breakpoint, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' };
const shadowValues: Record<LayoutStyle['shadow'], string> = { none: 'none', S: '0 3px 12px #17180f12', M: '0 10px 26px #17180f1d', L: '0 18px 42px #17180f24', XL: '0 28px 64px #17180f30' };
type History = { past: SiteBlock[][]; future: SiteBlock[][] };

function cloneBlocks(blocks: SiteBlock[]) { return JSON.parse(JSON.stringify(blocks)) as SiteBlock[]; }
function Templates({ onSelect }: { onSelect: (template: SiteTemplate) => void }) {
  return <main className="template-screen">
    <div className="template-top"><div className="brand"><span className="brand-mark">f.</span>forma <span className="crumb">/ studio</span></div><button className="tool-button"><Sparkles size={13} /> Рабочее пространство</button></div>
    <p className="template-kicker" style={{ maxWidth: 1180, margin: '60px auto 0' }}>НОВЫЙ ПРОЕКТ · ВЫБЕРИТЕ ОСНОВУ</p>
    <h1 className="template-heading" style={{ maxWidth: 1180, margin: '0 auto 14px' }}>С чего начнём<br />сегодня?</h1>
    <p className="template-copy" style={{ maxWidth: 1180, margin: '0 auto' }}>Четыре тщательно собранные отправные точки. Каждую можно перестроить под свой голос, задачу и аудиторию.</p>
    <div className="template-grid">{templates.map((template, index) => <button key={template.id} className="template-card" onClick={() => onSelect(template)}>
      <div className={`template-preview ${template.style}`}><div className="preview-nav"><span>{['ВЕСТНИК', 'TAM', 'ATELIER 08', 'QADAM'][index]}</span><span>{['ГОРОД · КУЛЬТУРА', 'КОЛЛЕКЦИЯ', 'ПРОЕКТЫ', 'УСЛУГИ'][index]}</span></div><div className="preview-rule" /><div className="preview-head">{template.blocks[1].content.title.ru}</div><div className="preview-small">{template.blocks[1].content.body.ru}</div><div className="preview-pills"><i /><i /></div><div className="preview-bars"><i /><i /></div></div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><p className="template-card-title">{template.name}</p><span className="panel-kicker">0{index + 1}</span></div><p className="template-card-meta">{template.category} · RU / UZ</p><p className="template-card-meta" style={{ lineHeight: 1.5 }}>{template.description}</p>
    </button>)}</div>
  </main>;
}

function BlockPreview({ block, locale, breakpoint, selected, onSelect, onEdit, onDelete, onDuplicate, onToggle, onDragStart, onDragOver, onDrop, insertion }: {
  block: SiteBlock; locale: Locale; breakpoint: Breakpoint; selected: boolean; onSelect: () => void; onEdit: (field: 'eyebrow' | 'title' | 'body' | 'button', value: string) => void;
  onDelete: () => void; onDuplicate: () => void; onToggle: () => void; onDragStart: (event: DragEvent) => void; onDragOver: (event: DragEvent) => void; onDrop: (event: DragEvent) => void; insertion: boolean;
}) {
  const style = { ...block.styles, ...(breakpoint === 'tablet' ? block.responsive.tablet : breakpoint === 'mobile' ? block.responsive.mobile : {}) };
  const customStyle: CSSProperties = {
    width: `${style.width}%`, maxWidth: style.containerWidth, minHeight: style.minHeight || undefined,
    margin: `${style.marginTop}px auto ${style.marginBottom}px`, padding: `${style.paddingTop}px ${style.paddingX}px ${style.paddingBottom}px`,
    borderRadius: style.radius, border: style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor}` : undefined,
    background: style.background, color: style.textColor, boxShadow: shadowValues[style.shadow], opacity: style.opacity / 100,
    textAlign: style.align as CSSProperties['textAlign'], fontFamily: style.headingFont === 'serif' ? 'Georgia, serif' : style.headingFont === 'mono' ? 'monospace' : undefined,
  };
  const isDark = style.textColor.toLowerCase() === '#ffffff' || style.textColor.toLowerCase() === '#f3f3ed';
  return <section draggable onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} onClick={(event) => { event.stopPropagation(); onSelect(); }} className={`canvas-block ${selected ? 'selected' : ''} ${block.hidden ? 'hidden-block' : ''}`} style={{ position: 'relative' }}>
    {insertion && <div className="insertion-line" />}
    {selected && <div className="block-floating"><span className="drag-handle" title="Перетащить блок"><Move size={11} /> {block.name}</span><button title="Дублировать" onClick={(event) => { event.stopPropagation(); onDuplicate(); }}><Copy size={12} /></button><button title={block.hidden ? 'Показать' : 'Скрыть'} onClick={(event) => { event.stopPropagation(); onToggle(); }}>{block.hidden ? <Eye size={12} /> : <EyeOff size={12} />}</button><button title="Удалить" onClick={(event) => { event.stopPropagation(); onDelete(); }}><Trash2 size={12} /></button></div>}
    <div className={`site-section ${block.type}`} style={customStyle}>
      <div className="site-section-head"><span>{block.content.eyebrow[locale]}</span>{block.type === 'header' && <span className="site-nav">{locale === 'ru' ? 'Проекты　Услуги　О нас　Контакты' : 'Loyihalar　Xizmatlar　Biz haqimizda　Aloqa'}　↗</span>}</div>
      {(block.type === 'products' || block.type === 'cards' || block.type === 'features') && <div className="site-grid" style={{ gridTemplateColumns: `repeat(${breakpoint === 'mobile' ? 1 : style.columns}, minmax(0,1fr))`, gap: style.gap }}><div><h2 contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('title', event.currentTarget.textContent || '')} style={{ fontSize: Math.min(style.headingSize, 44), fontWeight: style.fontWeight, lineHeight: style.lineHeight, letterSpacing: `${style.tracking}em` }}>{block.content.title[locale]}</h2><p contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('body', event.currentTarget.textContent || '')}>{block.content.body[locale]}</p></div>{Array.from({ length: Math.max(2, Math.min(style.columns, 4)) }, (_, index) => <article key={index} className="site-card" style={{ borderRadius: style.cardRadius }}><div className="site-card-image" style={{ background: `linear-gradient(135deg, ${style.accentColor}77, #d8d9d1)`, position: 'relative' }}>{block.content.image ? <Image src={block.content.image} alt="" fill unoptimized style={{ objectFit: 'cover' }} /> : <span>0{index + 1}</span>}</div><span className="site-card-title">{index === 0 ? block.content.title[locale] : locale === 'ru' ? ['Материалы с историей', 'Новая городская среда', 'Сделано рядом'][index - 1] : ['Tarixga ega materiallar', 'Yangi shahar muhiti', 'Yaqinda tayyorlangan'][index - 1]}</span><span className="site-card-price">{block.type === 'products' ? `${['185 000', '320 000', '490 000'][index % 3]} UZS` : locale === 'ru' ? 'Читать историю ↗' : 'Hikoyani o‘qish ↗'}</span></article>)}</div>}
      {!(block.type === 'products' || block.type === 'cards' || block.type === 'features') && <div className={`site-copy ${block.type === 'hero' ? 'is-hero' : ''}`}><h2 contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('title', event.currentTarget.textContent || '')} style={{ fontSize: style.headingSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight, letterSpacing: `${style.tracking}em` }}>{block.content.title[locale]}</h2><p contentEditable suppressContentEditableWarning onBlur={(event) => onEdit('body', event.currentTarget.textContent || '')}>{block.content.body[locale]}</p>{block.content.image && <Image className="inline-image" src={block.content.image} alt="Загруженное изображение" width={1200} height={600} unoptimized />}{block.type !== 'footer' && <button className="site-cta" style={{ borderRadius: style.buttonRadius, background: style.accentColor, color: isDark ? '#252622' : '#222' }} onClick={(event) => event.stopPropagation()}>{block.content.button[locale]} <ArrowRight size={14} /></button>}</div>}
    </div>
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
  const [insertion, setInsertion] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('forma-project');
    if (saved) {
      try {
        const project = JSON.parse(saved) as { templateId: string; blocks: SiteBlock[] };
        const match = templates.find((item) => item.id === project.templateId);
        if (match && project.blocks?.length) { setTemplate(match); setBlocks(project.blocks); setSelectedId(project.blocks[0].id); }
      } catch { localStorage.removeItem('forma-project'); }
    }
  }, []);

  useEffect(() => {
    if (template) localStorage.setItem('forma-project', JSON.stringify({ templateId: template.id, blocks }));
  }, [template, blocks]);

  const selected = useMemo(() => blocks.find((block) => block.id === selectedId) ?? null, [blocks, selectedId]);
  const visibleTypes = blockTypes.filter((item) => (category === 'Все' || item.category === category) && item.title.toLowerCase().includes(query.toLowerCase()));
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
  const changeSelectedText = (field: 'title' | 'body', value: string) => {
    if (!selected || selected.content[field][locale] === value) return;
    setNextBlocks(blocks.map((block) => block.id === selected.id ? { ...block, content: { ...block.content, [field]: { ...block.content[field], [locale]: value } } } : block));
  };
  const insertBlock = (type: string, title: string, kind: string, at = blocks.length) => {
    const item = createBlock(type, title, kind);
    const result = [...blocks]; result.splice(at, 0, item); setNextBlocks(result); setSelectedId(item.id);
  };
  const undo = () => { if (!history.past.length) return; const previous = history.past[history.past.length - 1]; setHistory({ past: history.past.slice(0, -1), future: [cloneBlocks(blocks), ...history.future] }); setBlocks(previous); };
  const redo = () => { if (!history.future.length) return; const next = history.future[0]; setHistory({ past: [...history.past, cloneBlocks(blocks)], future: history.future.slice(1) }); setBlocks(next); };
  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); if (event.shiftKey) redo(); else undo(); } };
    window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler);
  });
  const chooseTemplate = (next: SiteTemplate) => { setTemplate(next); setBlocks(cloneBlocks(next.blocks)); setSelectedId(next.blocks[1]?.id ?? next.blocks[0].id); setHistory({ past: [], future: [] }); };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const onDropAt = (event: DragEvent, targetId: string) => {
    event.preventDefault(); const sourceId = event.dataTransfer.getData('text/plain'); const sourceIndex = blocks.findIndex((block) => block.id === sourceId); let targetIndex = blocks.findIndex((block) => block.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) { setInsertion(''); return; }
    const next = [...blocks]; const [moved] = next.splice(sourceIndex, 1); if (sourceIndex < targetIndex) targetIndex -= 1; next.splice(targetIndex, 0, moved); setNextBlocks(next); setInsertion('');
  };

  if (!template) return <Templates onSelect={chooseTemplate} />;

  const styleValues = selected ? { ...selected.styles, ...(breakpoint === 'tablet' ? selected.responsive.tablet : breakpoint === 'mobile' ? selected.responsive.mobile : {}) } : baseStyle;
  const control = (label: string, key: keyof LayoutStyle, min: number, max: number, unit: string, step = 1) => {
    const value = Number(styleValues[key]);
    return <div className="control-row" key={String(key)}><label>{label}</label><div className="control-input"><input aria-label={`${label} слайдер`} type="range" min={min} max={max} step={step} value={value} onChange={(event) => editStyle({ [key]: Number(event.target.value) })} /><input aria-label={label} type="number" min={min} max={max} step={step} value={value} onChange={(event) => editStyle({ [key]: Number(event.target.value) })} /><span className="control-unit">{unit}</span></div></div>;
  };

  return <div className="app-shell">
    <header className="topbar"><button className="brand" style={{ border: 0, background: 'none', padding: 0, cursor: 'pointer' }} onClick={() => setTemplate(null)}><span className="brand-mark">f.</span>forma</button><span className="crumb">/</span><span className="crumb">{template.name}</span><span className="top-spacer" /><span className="top-meta">Сохранено локально</span><span className="avatar">РС</span></header>
    <div className="workspace">
      <aside className="left-panel"><div className="panel-heading"><span className="panel-title">Библиотека</span><button className="tool-button" aria-label="Добавить блок" onClick={() => insertBlock('hero', 'Новая секция', 'Основа')}><Plus size={13} /></button></div><div className="panel-body"><p className="eyebrow">Структура страницы</p><div className="search-box"><Search size={13} /><input placeholder="Найти блок" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="category-row">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div><p className="eyebrow">Добавить секцию <span style={{ float: 'right' }}>⌘ K</span></p><div className="block-list">{visibleTypes.map((item) => { const Icon = item.icon; return <button className="block-item" key={item.type} onClick={() => insertBlock(item.type, item.title, item.category)}><span className="block-icon"><Icon size={14} /></span><span className="block-label">{item.title}</span><span className="block-hint">+</span></button>; })}</div><div style={{ marginTop: 24, paddingTop: 15, borderTop: '1px solid #ecece6' }}><p className="eyebrow">На странице · {blocks.length}</p>{blocks.map((block, index) => <button key={block.id} className="block-item" style={{ background: selectedId === block.id ? '#f0f1e7' : undefined }} onClick={() => setSelectedId(block.id)}><span className="panel-kicker">{String(index + 1).padStart(2, '0')}</span><span className="block-label" style={{ fontSize: 10 }}>{block.name}</span>{block.hidden && <EyeOff size={11} color="#92948b" />}</button>)}</div></div></aside>

      <main className="canvas-area"><div className="canvas-toolbar"><div><div className="page-title">Главная</div><div className="page-subtitle">/{template.id === 'news' ? 'novosti' : template.id === 'shop' ? 'catalog' : 'home'}</div></div><span className="toolbar-spacer" /><button className="tool-button" title="Отменить Ctrl+Z" disabled={!history.past.length} onClick={undo}><Undo2 size={14} /></button><button className="tool-button" title="Повторить Ctrl+Shift+Z" disabled={!history.future.length} onClick={redo}><Redo2 size={14} /></button><span className="divider" /><div className="device-switch">{(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((item) => { const Icon = item === 'desktop' ? MonitorGlyph : item === 'tablet' ? Tablet : Smartphone; return <button key={item} aria-label={breakpointLabels[item]} title={`${breakpointLabels[item]} ${item === 'desktop' ? '1280' : item === 'tablet' ? '768' : '390'}px`} className={breakpoint === item ? 'active' : ''} onClick={() => setBreakpoint(item)}><Icon size={13} /></button>; })}</div><span className="divider" /><button className={`tool-button ${locale === 'ru' ? 'active' : ''}`} onClick={() => setLocale('ru')}>RU</button><button className={`tool-button ${locale === 'uz' ? 'active' : ''}`} onClick={() => setLocale('uz')}>UZ</button><button className="tool-button primary" onClick={() => notify('Предпросмотр сайта готов')}>Предпросмотр <ArrowRight size={12} /></button></div>
        <div className="canvas-scroll"><div className="canvas-meta"><span>{breakpointLabels[breakpoint]} · {breakpoint === 'desktop' ? 1280 : breakpoint === 'tablet' ? 768 : 390}px</span><span><MousePointer2 size={10} style={{ verticalAlign: 'middle' }} /> Выберите секцию для редактирования</span></div><div className={`site-page ${breakpoint}`} onClick={() => setSelectedId('')}>{blocks.length ? blocks.filter((block) => !block.hidden).map((block) => <BlockPreview key={block.id} block={block} locale={locale} breakpoint={breakpoint} selected={selectedId === block.id} insertion={insertion === block.id} onSelect={() => setSelectedId(block.id)} onEdit={(field, value) => changeSelectedText(field as 'title' | 'body', value)} onDelete={() => { const next = blocks.filter((item) => item.id !== block.id); setNextBlocks(next); setSelectedId(next[0]?.id ?? ''); }} onDuplicate={() => { const copy = { ...block, id: crypto.randomUUID(), name: `${block.name} — копия` }; const next = [...blocks]; next.splice(next.findIndex((item) => item.id === block.id) + 1, 0, copy); setNextBlocks(next); setSelectedId(copy.id); }} onToggle={() => setNextBlocks(blocks.map((item) => item.id === block.id ? { ...item, hidden: !item.hidden } : item))} onDragStart={(event) => { event.dataTransfer.setData('text/plain', block.id); event.dataTransfer.effectAllowed = 'move'; }} onDragOver={(event) => { event.preventDefault(); const box = event.currentTarget.getBoundingClientRect(); setInsertion(event.clientY < box.top + box.height / 2 ? block.id : ''); }} onDrop={(event) => onDropAt(event, block.id)} />) : <div className="empty-canvas"><div><Sparkles size={20} /><p>Добавьте первую секцию из библиотеки</p></div></div>}</div></div>
        <div className="statusbar"><span><span style={{ color: '#a4b331' }}>●</span> Все изменения сохранены</span><span>{locale.toUpperCase()} · {breakpointLabels[breakpoint]}</span></div>
      </main>

      <aside className="right-panel"><div className="panel-heading"><div className="right-tabs"><button className={tab === 'content' ? 'active' : ''} onClick={() => setTab('content')}>Контент</button><button className={tab === 'design' ? 'active' : ''} onClick={() => setTab('design')}>Дизайн</button></div><button className="tool-button" title="Настройки"><Settings2 size={13} /></button></div><div className="panel-body">{selected ? <><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }}><div><p className="eyebrow" style={{ marginBottom: 3 }}>Выбранная секция</p><strong style={{ fontSize: 12 }}>{selected.name}</strong></div><button className="tool-button" title="Сбросить стили" onClick={() => editStyle({ ...baseStyle })}><SlidersHorizontal size={12} /></button></div>
        <div style={{ marginBottom: 14 }}><span className="inspector-label">Адаптивный режим</span><div className="segmented">{(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((item) => <button key={item} className={breakpoint === item ? 'active' : ''} onClick={() => setBreakpoint(item)}>{item === 'desktop' ? 'Desktop' : item === 'tablet' ? 'Tablet' : 'Mobile'}</button>)}</div></div>
        {tab === 'content' ? <><p className="eyebrow">Русский · Узбекский</p>{(['eyebrow', 'title', 'body', 'button'] as const).map((field) => <div key={field} className="inspector-block"><span className="inspector-label">{{ eyebrow: 'Надзаголовок', title: 'Заголовок', body: 'Описание', button: 'Кнопка' }[field]}</span><div className="inline-fields"><textarea className="field" style={{ minHeight: 56, resize: 'vertical' }} aria-label={`${field} RU`} value={selected.content[field].ru} onChange={(event) => editContent(field, 'ru', event.target.value)} /><textarea className="field" style={{ minHeight: 56, resize: 'vertical' }} aria-label={`${field} UZ`} value={selected.content[field].uz} onChange={(event) => editContent(field, 'uz', event.target.value)} /></div><div className="inline-fields" style={{ marginTop: 3, color: '#999b91', fontSize: 8 }}><span>RU</span><span>UZ</span></div></div>)}<label className="tool-button" style={{ width: '100%', justifyContent: 'center', minHeight: 34 }}><ImagePlus size={13} /> Загрузить изображение<input type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) notify(`Изображение «${file.name}» выбрано`); }} /></label></> : <>
          <details className="accordion" open><summary>Макет и размеры <ChevronDown size={12} /></summary><div className="accordion-content">{control('Ширина секции', 'width', 40, 100, '%')}{control('Ширина контейнера', 'containerWidth', 320, 1280, 'px')}{control('Мин. высота', 'minHeight', 0, 900, 'px')}{control('Количество колонок', 'columns', 1, 4, '')}{control('Расстояние между', 'gap', 0, 80, 'px')}<span className="inspector-label" style={{ marginTop: 10 }}>Выравнивание</span><div className="segmented">{([{ value: 'left', icon: AlignLeft }, { value: 'center', icon: AlignCenter }, { value: 'right', icon: AlignRight }] as const).map(({ value, icon: Icon }) => <button key={value} className={styleValues.align === value ? 'active' : ''} aria-label={`Выравнивание ${value}`} onClick={() => editStyle({ align: value })}><Icon size={12} /></button>)}</div><span className="inspector-label" style={{ marginTop: 10 }}>Расположение</span><div className="segmented">{([{ value: 'text-left', label: 'Текст слева' }, { value: 'media-left', label: 'Медиа слева' }, { value: 'stacked', label: 'Столбцом' }] as const).map(({ value, label }) => <button key={value} className={styleValues.layout === value ? 'active' : ''} onClick={() => editStyle({ layout: value })}>{label}</button>)}</div></div></details>
          <details className="accordion" open><summary>Отступы <ChevronDown size={12} /></summary><div className="accordion-content">{control('Внутренний верхний', 'paddingTop', 0, 180, 'px')}{control('Внутренний нижний', 'paddingBottom', 0, 180, 'px')}{control('Внутренний по бокам', 'paddingX', 0, 120, 'px')}{control('Внешний верхний', 'marginTop', 0, 120, 'px')}{control('Внешний нижний', 'marginBottom', 0, 120, 'px')}<div className="preset-row">{[['Компактно', 28], ['Стандарт', 54], ['Воздух', 92]].map(([label, value]) => <button key={label} className="preset" onClick={() => editStyle({ paddingTop: Number(value), paddingBottom: Number(value) })}>{label}</button>)}</div></div></details>
          <details className="accordion"><summary>Скругление, рамки и тень <ChevronRight size={12} /></summary><div className="accordion-content">{control('Скругление блока', 'radius', 0, 48, 'px')}{control('Скругление карточек', 'cardRadius', 0, 48, 'px')}{control('Скругление кнопок', 'buttonRadius', 0, 999, 'px')}{control('Толщина рамки', 'borderWidth', 0, 8, 'px')}<div className="color-line">Цвет рамки <input type="color" value={styleValues.borderColor} onChange={(event) => editStyle({ borderColor: event.target.value })} /><span>{styleValues.borderColor}</span></div><span className="inspector-label">Тень</span><div className="segmented">{(['none', 'S', 'M', 'L', 'XL'] as const).map((value) => <button key={value} className={styleValues.shadow === value ? 'active' : ''} onClick={() => editStyle({ shadow: value })}>{value === 'none' ? 'Нет' : value}</button>)}</div>{control('Прозрачность', 'opacity', 10, 100, '%')}</div></details>
          <details className="accordion"><summary>Фон и цвета <ChevronRight size={12} /></summary><div className="accordion-content">{[['Фон секции', 'background'], ['Цвет текста', 'textColor'], ['Цвет акцента', 'accentColor']].map(([label, key]) => <div className="color-line" key={key}>{label}<input type="color" value={styleValues[key as keyof LayoutStyle] as string} onChange={(event) => editStyle({ [key]: event.target.value })} /></div>)}{control('Затемнение фото', 'overlay', 0, 90, '%')}<div className="preset-row">{[['Светлая', '#ffffff', '#252622'], ['Тёплая', '#f1eee8', '#292822'], ['Контраст', '#252622', '#f3f3ed']].map(([label, background, text]) => <button key={label} className="preset" onClick={() => editStyle({ background, textColor: text })}>{label}</button>)}</div></div></details>
          <details className="accordion"><summary>Типографика <ChevronRight size={12} /></summary><div className="accordion-content">{control('Размер заголовка', 'headingSize', 18, 96, 'px')}{control('Размер текста', 'bodySize', 10, 28, 'px')}{control('Жирность', 'fontWeight', 400, 800, '', 100)}{control('Межстрочный интервал', 'lineHeight', 1, 2, '×', .05)}{control('Трекинг', 'tracking', -.1, .2, 'em', .01)}<span className="inspector-label">Шрифт заголовков</span><div className="segmented">{(['auto', 'sans', 'serif', 'mono'] as const).map((value) => <button key={value} className={styleValues.headingFont === value ? 'active' : ''} onClick={() => editStyle({ headingFont: value })}>{value === 'auto' ? 'Авто' : value === 'sans' ? 'Sans' : value === 'serif' ? 'Serif' : 'Mono'}</button>)}</div></div></details>
        </>}</> : <div className="empty-canvas" style={{ minHeight: 250 }}><div><Hand size={18} /><p>Выберите секцию на холсте</p></div></div>}</div></aside>
    </div>
    {toast && <div className="toast"><span>✓</span> {toast}<button onClick={() => setToast('')} aria-label="Закрыть уведомление"><X size={12} /></button></div>}
  </div>;
}

function MonitorGlyph({ size = 14 }: { size?: number }) { return <span style={{ width: size, height: size * .72, border: '1.5px solid currentColor', borderRadius: 2, position: 'relative' }}><span style={{ position: 'absolute', left: '38%', right: '38%', bottom: -4, height: 2, background: 'currentColor' }} /></span>; }
