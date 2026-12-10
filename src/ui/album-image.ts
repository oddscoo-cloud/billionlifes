import { getLanguage, tr } from './i18n';

export interface AlbumImageMoment {
  readonly age: string;
  readonly label: string;
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/u)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function downloadAlbumImage(
  lifeName: string,
  moments: readonly AlbumImageMoment[],
): Promise<void> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable');

  const width = 1200;
  const padding = 64;
  const contentWidth = width - padding * 2;
  const lineHeight = 42;
  context.font = '600 30px system-ui, sans-serif';
  const wrapped = moments.map(({ age, label }) => ({
    age,
    lines: wrapText(context, label, contentWidth - 180),
  }));
  const height = padding * 2 + 118 + wrapped.reduce((total, moment) =>
    total + Math.max(1, moment.lines.length) * lineHeight + 34, 0);
  canvas.width = width;
  canvas.height = height;
  context.direction = getLanguage() === 'ar' ? 'rtl' : 'ltr';

  const direction = context.direction;
  context.fillStyle = '#101516';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#9acfbb';
  context.font = '700 24px system-ui, sans-serif';
  context.textAlign = direction === 'rtl' ? 'right' : 'left';
  context.fillText(tr('Альбом жизни'), direction === 'rtl' ? width - padding : padding, padding + 12);
  context.fillStyle = '#f0f3f1';
  context.font = '700 48px system-ui, sans-serif';
  context.fillText(lifeName, direction === 'rtl' ? width - padding : padding, padding + 72);

  let y = padding + 140;
  for (const moment of wrapped) {
    context.fillStyle = '#202827';
    context.beginPath();
    context.roundRect(padding, y - 28, contentWidth, moment.lines.length * lineHeight + 38, 18);
    context.fill();
    context.fillStyle = '#9acfbb';
    context.font = '700 23px system-ui, sans-serif';
    context.textAlign = direction === 'rtl' ? 'right' : 'left';
    context.fillText(moment.age, direction === 'rtl' ? width - padding - 24 : padding + 24, y + 3);
    context.fillStyle = '#f0f3f1';
    context.font = '600 30px system-ui, sans-serif';
    for (const [index, line] of moment.lines.entries()) {
      context.fillText(line, direction === 'rtl' ? width - padding - 190 : padding + 190, y + index * lineHeight + 3);
    }
    y += moment.lines.length * lineHeight + 62;
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Could not encode the album image'));
    }, 'image/png');
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${lifeName.replace(/[<>:"/\\|?*\u0000-\u001f]/gu, '-')}-album.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
