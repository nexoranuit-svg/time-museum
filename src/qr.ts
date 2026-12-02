import QRCode from 'qrcode';

/** Draws a QR code (synchronously) onto a canvas context. */
export function drawQR(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, dark = '#1c1208', light = '#ffffff') {
  const q = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const n = q.modules.size;
  const quiet = 2;
  const cell = size / (n + quiet * 2);
  g.save();
  g.fillStyle = light;
  g.fillRect(x, y, size, size);
  g.fillStyle = dark;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (q.modules.get(r, c)) g.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
  g.restore();
}

export const exhibitUrl = (world: string, id: string) => `${location.origin}${location.pathname}#/${world}/${id}`;
