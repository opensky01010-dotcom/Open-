import { jsPDF } from 'jspdf';
import { Language, TermsRuleCategory, TermsVersion } from '../types';
import { getLanguageMeta, isRtlLanguage } from '../data/languages';
import { getCategoryLabel, getLocalizedRuleText, getTermsUiStrings } from '../data/termsData';
import { getFarmerTermsStrings } from '../data/farmerTermsData';
import { getTranslations } from '../data/translations';

interface PdfBlock {
  kind: 'box' | 'section' | 'rule';
  title: string;
  body: string;
  accent?: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break extremely long unspaced words cleanly if needed
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Generates and downloads a real multi-page Unicode PDF (.pdf) for any of the 22+ Indian languages
 * by using Canvas 2D native HarfBuzz shaping embedded cleanly into A4 jsPDF pages.
 */
export async function downloadTermsAsPdf(
  version: TermsVersion,
  language: Language,
  consentLabel?: string
): Promise<string> {
  const ui = getTermsUiStrings(language);
  const t = getTranslations(language);
  const meta = getLanguageMeta(language);
  const rtl = isRtlLanguage(language);

  const pageWidth = 1240;
  const pageHeight = 1754;
  const marginX = 72;
  const contentWidth = pageWidth - marginX * 2;
  const footerY = pageHeight - 60;
  const maxBodyY = pageHeight - 110;

  const fontStack =
    '"Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Kannada", "Noto Sans Malayalam", "Noto Sans Gurmukhi", "Noto Sans Oriya", "Noto Nastaliq Urdu", system-ui, -apple-system, sans-serif';

  const farmerUi = getFarmerTermsStrings(language);
  const activeRules = version.rules.filter((r) => r.active !== false);
  const categories: TermsRuleCategory[] = [
    'worker',
    'employer',
    'platform',
    'farmer_worker',
    'farmer_employer',
    'common_agri',
    'legal',
  ];

  const blocks: PdfBlock[] = [
    {
      kind: 'box',
      title: ui.marketplaceTitle,
      body: ui.marketplaceText,
      accent: '#e0e7ff',
    },
    {
      kind: 'box',
      title: farmerUi.keyConditionsTitle,
      body: `• ${farmerUi.keyWageLabel}: ${farmerUi.keyWageDesc}  • ${farmerUi.keyPayLabel}: ${farmerUi.keyPayDesc}  • ${farmerUi.keyHoursLabel}: ${farmerUi.keyHoursDesc}  • ${farmerUi.keyWaterLabel}: ${farmerUi.keyWaterDesc}  • ${farmerUi.keySafetyLabel}: ${farmerUi.keySafetyDesc}  • ${farmerUi.keyAccidentLabel}: ${farmerUi.keyAccidentDesc}`,
      accent: '#ecfdf5',
    },
  ];

  for (const cat of categories) {
    const items = activeRules.filter((r) => r.category === cat);
    if (items.length === 0) continue;
    blocks.push({
      kind: 'section',
      title: getCategoryLabel(cat, ui, language),
      body: '',
    });
    for (const rule of items) {
      const loc = getLocalizedRuleText(rule, language);
      blocks.push({
        kind: 'rule',
        title: `${rule.number}. ${loc.title}`,
        body: loc.description,
      });
    }
  }

  blocks.push({
    kind: 'box',
    title: ui.legalBasisTitle,
    body: `${ui.legalBasisBody} ${ui.lawyerNote}`,
    accent: '#f1f5f9',
  });

  const pages: HTMLCanvasElement[] = [];

  const createPageCanvas = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; y: number } => {
    const canvas = document.createElement('canvas');
    canvas.width = pageWidth;
    canvas.height = pageHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageWidth, pageHeight);
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.textAlign = rtl ? 'right' : 'left';
    pages.push(canvas);
    return { canvas, ctx, y: 72 };
  };

  let { ctx, y } = createPageCanvas();
  const anchorX = rtl ? pageWidth - marginX : marginX;

  // Top Header Banner on Page 1
  ctx.fillStyle = '#065f46';
  ctx.fillRect(marginX - 12, y - 16, contentWidth + 24, 170);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 34px ${fontStack}`;
  ctx.fillText(`Live Job — ${t.termsTitle}`, anchorX, y + 32);

  ctx.fillStyle = '#d1fae5';
  ctx.font = `600 20px ${fontStack}`;
  ctx.fillText(
    `${ui.versionLabel}: v${version.version}  •  ${ui.effectiveDateLabel}: ${version.effectiveDate}  •  ${meta.nativeName} (${meta.englishName})`,
    anchorX,
    y + 72
  );
  ctx.font = `500 18px ${fontStack}`;
  ctx.fillText(
    `${ui.updatedByLabel}: ${version.updatedBy}${consentLabel ? `  •  ${consentLabel}` : ''}`,
    anchorX,
    y + 106
  );

  y += 188;

  for (const block of blocks) {
    if (block.kind === 'section') {
      if (y + 90 > maxBodyY) {
        ({ ctx, y } = createPageCanvas());
      }
      ctx.fillStyle = '#064e3b';
      ctx.font = `bold 25px ${fontStack}`;
      y += 16;
      ctx.fillText(block.title, anchorX, y + 26);
      y += 40;
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(marginX, y, contentWidth, 3);
      y += 18;
      continue;
    }

    ctx.font = `bold 21px ${fontStack}`;
    const titleLines = wrapText(ctx, block.title, contentWidth - 24);
    ctx.font = `normal 20px ${fontStack}`;
    const bodyLines = wrapText(ctx, block.body, contentWidth - 24);
    const neededHeight = titleLines.length * 30 + bodyLines.length * 29 + 34;

    if (y + neededHeight > maxBodyY) {
      ({ ctx, y } = createPageCanvas());
    }

    if (block.kind === 'box') {
      ctx.fillStyle = block.accent || '#f8fafc';
      ctx.fillRect(marginX, y, contentWidth, neededHeight - 8);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(marginX, y, contentWidth, neededHeight - 8);
    }

    const textAnchorX = rtl ? pageWidth - marginX - 14 : marginX + 14;
    let lineY = y + 30;

    ctx.fillStyle = '#0f172a';
    ctx.font = `bold 21px ${fontStack}`;
    for (const line of titleLines) {
      ctx.fillText(line, textAnchorX, lineY);
      lineY += 30;
    }

    ctx.fillStyle = '#334155';
    ctx.font = `normal 20px ${fontStack}`;
    for (const line of bodyLines) {
      ctx.fillText(line, textAnchorX, lineY);
      lineY += 29;
    }

    y += neededHeight + (block.kind === 'box' ? 14 : 6);
  }

  // Stamp page numbers
  pages.forEach((pCanvas, idx) => {
    const pCtx = pCanvas.getContext('2d')!;
    pCtx.direction = 'ltr';
    pCtx.fillStyle = '#e2e8f0';
    pCtx.fillRect(marginX, footerY - 24, contentWidth, 2);
    pCtx.fillStyle = '#64748b';
    pCtx.font = `600 17px ${fontStack}`;
    pCtx.textAlign = 'left';
    pCtx.fillText(
      `Live Job Marketplace • Terms v${version.version} (${version.effectiveDate})`,
      marginX,
      footerY + 6
    );
    pCtx.textAlign = 'right';
    pCtx.fillText(`Page ${idx + 1} / ${pages.length}`, pageWidth - marginX, footerY + 6);
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH);
  });

  const fileName = `LiveJob_Terms_v${version.version}_${language}.pdf`;
  pdf.save(fileName);
  return fileName;
}
