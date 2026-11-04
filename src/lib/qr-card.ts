import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";

let cachedAssetsPromise: Promise<{
  pawBase64: string;
  wordmarkBase64: string;
}> | null = null;

async function getBrandLogoAssets(): Promise<{
  pawBase64: string;
  wordmarkBase64: string;
}> {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = (async () => {
      // 1. White Paw + Dog icon from Fetchr-FaviconWhite.png (trimmed)
      const pawPath = path.join(process.cwd(), "public", "images", "Fetchr-FaviconWhite.png");
      const pawBuf = await sharp(pawPath).trim().png().toBuffer();
      const pawBase64 = "data:image/png;base64," + pawBuf.toString("base64");

      // 2. White "Fetchr" wordmark (with rays) extracted from Fetchr-White.png
      // Scan row-by-row for the exact transparent horizontal gap between "Fetchr" and "FIND. CONNECT. PROTECT."
      const fullWhitePath = path.join(process.cwd(), "public", "images", "Fetchr-White.png");
      const { data: fullData, info: fullInfo } = await sharp(fullWhitePath)
        .trim()
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const rowCounts = new Array<number>(fullInfo.height).fill(0);
      for (let y = 0; y < fullInfo.height; y++) {
        let count = 0;
        for (let x = 0; x < fullInfo.width; x++) {
          if (fullData[(y * fullInfo.width + x) * 4 + 3] > 20) count++;
        }
        rowCounts[y] = count;
      }

      let wordmarkBottom = fullInfo.height;
      for (let y = fullInfo.height - 1; y > Math.floor(fullInfo.height * 0.8); y--) {
        if (rowCounts[y] === 0 && rowCounts[y - 1] === 0) {
          wordmarkBottom = y;
          break;
        }
      }

      const wordmarkTop = Math.floor(fullInfo.height * 0.55);
      const wmW = fullInfo.width;
      const wmH = wordmarkBottom - wordmarkTop;

      const wmBuf = Buffer.alloc(wmW * wmH * 4);
      for (let y = 0; y < wmH; y++) {
        const srcY = wordmarkTop + y;
        for (let x = 0; x < wmW; x++) {
          const inPawTip = x >= wmW * 0.34 && x <= wmW * 0.62 && y <= wmH * 0.27;
          const dstIdx = (y * wmW + x) * 4;
          if (!inPawTip) {
            const srcIdx = (srcY * wmW + x) * 4;
            wmBuf[dstIdx] = fullData[srcIdx];
            wmBuf[dstIdx + 1] = fullData[srcIdx + 1];
            wmBuf[dstIdx + 2] = fullData[srcIdx + 2];
            wmBuf[dstIdx + 3] = fullData[srcIdx + 3];
          }
        }
      }

      const cleanedWordmarkPng = await sharp(wmBuf, {
        raw: { width: wmW, height: wmH, channels: 4 },
      })
        .trim()
        .png()
        .toBuffer();

      const wordmarkBase64 = "data:image/png;base64," + cleanedWordmarkPng.toString("base64");

      return { pawBase64, wordmarkBase64 };
    })();
  }
  return cachedAssetsPromise;
}

/**
 * Generates the 5cm x 2cm (50mm x 20mm) branded Fetchr Digital ID QR card as an SVG string.
 * Only the scannable QR code (pointing to `${baseUrl}/tag/${shortId}`) and the `${shortId}` text change.
 */
export async function generateBrandedQrSvg(
  shortId: string,
  baseUrl: string = process.env.PUBLIC_APP_URL || "http://localhost:3000"
): Promise<string> {
  const { pawBase64, wordmarkBase64 } = await getBrandLogoAssets();
  const url = `${baseUrl}/tag/${shortId}`;

  const qrSvg = await QRCode.toString(url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
  });
  const qrBase64 = "data:image/svg+xml;base64," + Buffer.from(qrSvg).toString("base64");

  const vbWidth = 2500;
  const vbHeight = 1000;

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="5cm" height="2cm" viewBox="0 0 ${vbWidth} ${vbHeight}">
  <defs>
    <clipPath id="cardClip">
      <rect x="24" y="24" width="2452" height="952" rx="125" ry="125" />
    </clipPath>
    <linearGradient id="orangeGrad" x1="15%" y1="90%" x2="85%" y2="10%">
      <stop offset="0%" stop-color="#ea3800" />
      <stop offset="55%" stop-color="#fa5700" />
      <stop offset="100%" stop-color="#ff6e00" />
    </linearGradient>
  </defs>

  <!-- Outer White Background -->
  <rect width="${vbWidth}" height="${vbHeight}" fill="#ffffff" />

  <!-- Clipped Card Interior -->
  <g clip-path="url(#cardClip)">
    <!-- Right White Base -->
    <rect x="24" y="24" width="2452" height="952" fill="#ffffff" />

    <!-- Soft Light-Orange Diagonal Stripe -->
    <polygon points="24,24 1538,24 1242,976 24,976" fill="#ffcdb2" />

    <!-- Main Orange Diagonal Panel -->
    <polygon points="24,24 1482,24 1186,976 24,976" fill="url(#orangeGrad)" />

    <!-- Subtle Lighter-Orange Paw Print Watermark at Bottom-Right of Orange Panel -->
    <g transform="translate(1035, 845) rotate(-6)" fill="#ff7f1e" opacity="0.68">
      <!-- Main Pad -->
      <path d="M -145,55 C -160,-15 -95,-75 0,-75 C 95,-75 160,-15 145,55 C 135,105 70,130 0,130 C -70,130 -135,105 -145,55 Z" />
      <!-- 4 Toes -->
      <ellipse cx="-145" cy="-70" rx="42" ry="62" transform="rotate(-24 -145 -70)" />
      <ellipse cx="-52" cy="-145" rx="44" ry="66" transform="rotate(-8 -52 -145)" />
      <ellipse cx="52" cy="-145" rx="44" ry="66" transform="rotate(8 52 -145)" />
      <ellipse cx="145" cy="-70" rx="42" ry="62" transform="rotate(24 145 -70)" />
    </g>

    <!-- Horizontal White Fetchr Logo (Paw Icon + Complete Unclipped Wordmark) -->
    <image href="${pawBase64}" x="155" y="135" width="365" height="365" preserveAspectRatio="xMidYMid meet" />
    <image href="${wordmarkBase64}" x="545" y="170" width="680" height="275" preserveAspectRatio="xMinYMid meet" />

    <!-- Tagline Below Logo -->
    <text x="215" y="648" font-family="'Montserrat', 'Helvetica Neue', Arial, sans-serif" font-size="68" font-weight="800" fill="#ffffff" letter-spacing="2">A DIGITAL ID</text>
    <text x="215" y="742" font-family="'Montserrat', 'Helvetica Neue', Arial, sans-serif" font-size="64" font-weight="500" fill="#ffffff" letter-spacing="2.5">FOR YOUR PET</text>

    <!-- QR Code on Right -->
    <image href="${qrBase64}" x="1572" y="138" width="536" height="536" />

    <!-- Bottom Pill: QR ID | ShortID -->
    <rect x="1420" y="732" width="820" height="156" rx="78" ry="78" fill="#ffffff" stroke="#c4c4c4" stroke-width="5" />
    <text x="1562" y="810" text-anchor="middle" dominant-baseline="central" font-family="'Helvetica Neue', Arial, sans-serif" font-size="52" font-weight="800" fill="#222222" letter-spacing="1">QR ID</text>
    <line x1="1688" y1="762" x2="1688" y2="858" stroke="#c4c4c4" stroke-width="4" />
    <text x="1952" y="812" text-anchor="middle" dominant-baseline="central" font-family="'Helvetica Neue', Arial, sans-serif" font-size="78" font-weight="900" fill="#111111" letter-spacing="2">${shortId}</text>

    <!-- Far-Right Vertical Pill: SCAN FOR DETAILS -->
    <rect x="2282" y="114" width="130" height="774" rx="44" ry="44" fill="#ffffff" stroke="#f35b17" stroke-width="5" />
    <g transform="translate(2347, 501) rotate(-90)">
      <text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="'Helvetica Neue', Arial, sans-serif" font-size="58" font-weight="800" fill="#f35b17" letter-spacing="1.5" textLength="705" lengthAdjust="spacingAndGlyphs">SCAN FOR DETAILS</text>
    </g>
  </g>

  <!-- Outer Rounded Orange Border -->
  <rect x="24" y="24" width="2452" height="952" rx="125" ry="125" fill="none" stroke="#f35b17" stroke-width="7" />
</svg>
  `.trim();
}

/**
 * Renders the 5cm x 2cm (50mm x 20mm) branded Fetchr Digital ID QR card as a 600 DPI PNG Buffer (1181 x 472 px).
 */
export async function renderBrandedQrPng(
  shortId: string,
  baseUrl: string = process.env.PUBLIC_APP_URL || "http://localhost:3000"
): Promise<Buffer> {
  const svg = await generateBrandedQrSvg(shortId, baseUrl);
  // 600 DPI -> 5.00cm = 1181px, 2.00cm = 472px
  return sharp(Buffer.from(svg), { density: 600 })
    .resize(1181, 472, { fit: "fill" })
    .withMetadata({ density: 600 })
    .png({ compressionLevel: 6 })
    .toBuffer();
}

