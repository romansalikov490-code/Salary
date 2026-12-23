import { backgroundCss, type LayoutStyle, type Locale, type SiteBlock } from './model';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
const escapeAttribute = (value: string) => escapeHtml(value).replace(/`/g, '&#96;');
const shadows: Record<LayoutStyle['shadow'], string> = { none: 'none', S: '0 3px 12px #17180f12', M: '0 10px 26px #17180f1d', L: '0 18px 42px #17180f24', XL: '0 28px 64px #17180f30' };

function styleText(style: LayoutStyle) {
  const family = style.headingFont === 'serif' ? 'Georgia,serif' : style.headingFont === 'mono' ? 'monospace' : 'Arial,Helvetica,sans-serif';
  const justify = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[style.verticalAlign];
  return `--bg:${style.background};--ink:${style.textColor};--accent:${style.accentColor};--heading:${style.headingSize}px;--body-size:${style.bodySize}px;--heading-font:${family};--weight:${style.fontWeight};--line:${style.lineHeight};--tracking:${style.tracking}em;--columns:${style.columns};--gap:${style.gap}px;--card-radius:${style.cardRadius}px;--button-radius:${style.buttonRadius}px;--pad-t:${style.paddingTop}px;--pad-b:${style.paddingBottom}px;--pad-x:${style.paddingX}px;--max:${style.containerWidth}px;width:${style.width}%;max-width:${style.containerWidth}px;min-height:${style.minHeight || 0}px;margin:${style.marginTop}px auto ${style.marginBottom}px;padding:${style.paddingTop}px ${style.paddingX}px ${style.paddingBottom}px;border-radius:${style.radius}px;border:${style.borderWidth}px solid ${style.borderColor};background:${backgroundCss(style)};color:${style.textColor};box-shadow:${shadows[style.shadow]};opacity:${style.opacity / 100};text-align:${style.align};font-family:${family};display:flex;flex-direction:column;justify-content:${justify};`;
}

function makeInner(block: SiteBlock, locale: Locale) {
  if (block.customBlock) {
    const script = block.customBlock.script ? `<script>${block.customBlock.script.replace(/<\/script/gi, '<\\/script')}</script>` : '';
    const document = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;font:16px Arial,sans-serif}${block.customBlock.css}</style></head><body>${block.customBlock.html}${script}</body></html>`;
    return `<iframe class="chrome-frame" title="${escapeAttribute(block.name)}" sandbox="allow-scripts" srcdoc="${escapeAttribute(document)}"></iframe>`;
  }
  const title = escapeHtml(block.content.title[locale]);
  const body = escapeHtml(block.content.body[locale]);
  const eyebrow = escapeHtml(block.content.eyebrow[locale]);
  const button = escapeHtml(block.content.button[locale]);
  const isCollection = ['products', 'cards', 'features'].includes(block.type);
  const image = block.content.image ? `<img class="uploaded-image" src="${escapeAttribute(block.content.image)}" alt="" />` : '';
  const items = Array.from({ length: Math.max(2, Math.min(block.styles.columns, 4)) }, (_, index) => `<article class="card"><div class="card-art">${image || `<span>0${index + 1}</span>`}</div><b>${index === 0 ? title : escapeHtml(locale === 'ru' ? ['Материалы с историей', 'Новая городская среда', 'Сделано рядом'][index - 1] : ['Tarixga ega materiallar', 'Yangi shahar muhiti', 'Yaqinda tayyorlangan'][index - 1])}</b><small>${block.type === 'products' ? `${['185 000', '320 000', '490 000'][index % 3]} UZS` : locale === 'ru' ? 'Читать историю ↗' : 'Hikoyani o‘qish ↗'}</small></article>`).join('');
  const nav = block.type === 'header' ? `<nav>${locale === 'ru' ? 'Проекты　Услуги　О нас　Контакты' : 'Loyihalar　Xizmatlar　Biz haqimizda　Aloqa'}　↗</nav>` : '';
  return `<div class="section-head"><span>${eyebrow}</span>${nav}</div>${isCollection ? `<div class="collection"><div><h2>${title}</h2><p>${body}</p></div><div class="cards">${items}</div></div>` : `<div class="copy ${block.styles.layout}"><div class="copy-text"><h2>${title}</h2><p>${body}</p>${block.type === 'footer' ? '' : `<a class="cta" href="#">${button} <span>↗</span></a>`}</div>${image}</div>`}`;
}

export function exportStaticSite(blocks: SiteBlock[], locale: Locale, title: string) {
  const visibleBlocks = blocks.filter((block) => !block.hidden);
  const content = visibleBlocks.map((block, index) => {
    const id = `section-${index + 1}`;
    return `<section id="${id}" class="site-section" style="${styleText(block.styles)}">${makeInner(block, locale)}</section>`;
  }).join('\n');
  const responsiveRules = (kind: 'tablet' | 'mobile') => {
    const declarations = visibleBlocks.map((block, index) => {
      const patch = block.responsive[kind];
      if (!patch) return '';
      const style = { ...block.styles, ...patch };
      return `#section-${index + 1}{width:${style.width}%;max-width:${style.containerWidth}px;min-height:${style.minHeight}px;padding:${style.paddingTop}px ${style.paddingX}px ${style.paddingBottom}px;margin:${style.marginTop}px auto ${style.marginBottom}px;border-radius:${style.radius}px;text-align:${style.align};background:${backgroundCss(style)};justify-content:${{ top: 'flex-start', middle: 'center', bottom: 'flex-end' }[style.verticalAlign]}}#section-${index + 1} h2{font-size:${style.headingSize}px}#section-${index + 1} p{font-size:${style.bodySize}px}#section-${index + 1} .cards{grid-template-columns:repeat(${style.columns},minmax(0,1fr));gap:${style.gap}px}`;
    }).filter(Boolean).join('\n');
    return `${kind === 'mobile' ? '.site-shell{width:100%;padding:0 12px}.cards{grid-template-columns:1fr}.site-section{padding-left:20px;padding-right:20px}.copy h2{font-size:clamp(30px,10vw,46px)}' : '.site-shell{padding:0 20px}.copy h2{font-size:clamp(36px,7vw,58px)}'}${declarations}`;
  };
  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${escapeAttribute(title)}"><title>${escapeHtml(title)}</title><link rel="stylesheet" href="styles.css"></head>
<body><main class="site-shell">${content}</main></body></html>`;
  const css = `*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f5f5f1;color:#252622;font-family:Arial,Helvetica,sans-serif}.site-shell{max-width:1280px;margin:0 auto;background:#fff;min-height:100vh}.site-section{position:relative;overflow:hidden;display:flex;flex-direction:column}.section-head{display:flex;align-items:center;justify-content:space-between;gap:18px;font-size:10px;font-weight:700;letter-spacing:.1em}.section-head nav{font-size:10px;font-weight:400;letter-spacing:0;opacity:.75}.copy{max-width:1000px;margin:58px 0 0}.copy h2,.collection h2{max-width:900px;margin:0;font-family:var(--heading-font,Georgia,serif);line-height:var(--line,1.04);font-size:var(--heading,52px);font-weight:var(--weight,600);letter-spacing:var(--tracking,-.035em)}.copy p,.collection p{max-width:570px;margin:18px 0 0;font-size:var(--body-size,16px);line-height:var(--line,1.7);opacity:.72}.cta{display:inline-flex;gap:12px;align-items:center;margin-top:25px;padding:12px 15px;border-radius:var(--button-radius,4px);background:var(--accent);color:#252622;text-decoration:none;font-size:12px;font-weight:700}.collection{margin-top:32px}.cards{display:grid;grid-template-columns:repeat(var(--columns,3),minmax(0,1fr));gap:var(--gap,24px);margin-top:24px}.card{display:flex;flex-direction:column;gap:9px;border-radius:var(--card-radius,8px);font-size:12px}.card-art{height:170px;display:grid;place-items:center;overflow:hidden;border-radius:inherit;background:linear-gradient(135deg,#d9e65c88,#d8d9d1);color:#45473d;font:30px Georgia,serif}.card-art .uploaded-image{width:100%;height:100%;object-fit:cover}.card small{color:#85877d}.uploaded-image{display:block;max-width:100%;height:auto;max-height:340px;object-fit:cover;margin-top:22px}.chrome-frame{display:block;width:100%;min-height:360px;border:0;background:transparent}.site-section .copy.media-left{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:32px}.site-section .copy.media-left .copy-text{grid-column:2;grid-row:1}.site-section .copy.media-left .uploaded-image{grid-column:1;grid-row:1;margin:0}.site-section .copy.stacked{display:flex;flex-direction:column;align-items:flex-start}@media(max-width:1024px){.site-shell{padding:0 20px}.copy h2{font-size:clamp(36px,7vw,58px)}${responsiveRules('tablet')}}@media(max-width:768px){.site-shell{width:100%;padding:0 12px}.cards{grid-template-columns:1fr}.site-section{padding-left:20px;padding-right:20px}.copy h2{font-size:clamp(30px,10vw,46px)}.site-section .copy.media-left{display:flex;flex-direction:column;align-items:stretch}.site-section .copy.media-left>*{grid-column:auto!important;grid-row:auto!important}${responsiveRules('mobile')}}`;
  return { html, css };
}
