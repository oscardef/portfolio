import { readFileSync } from 'fs';
import path from 'path';
import { ImageResponse } from 'next/og';

/* eslint-disable @next/next/no-img-element -- these images are drawn into a PNG, not served to a browser */

/**
 * The card a link to a project or role shows when it is shared: the title
 * on the left, a picture on the right, in the site's colours. Drawn at build
 * time, one per page.
 *
 * Search engines also show these cards, shrunk to about a sixth of their size
 * and cropped to the text. So the type is large and there is little of it:
 * small paragraphs turn to mush at that size, and the page's description
 * travels with the link anyway.
 */

export const ogSize = { width: 1200, height: 630 };

// The site's own typeface, from the @fontsource package (the renderer needs the font files
// themselves, and can't use the ones next/font serves to browsers)
const font = (weight: 400 | 600) => ({
  name: 'Instrument Sans',
  weight,
  style: 'normal' as const,
  data: readFileSync(
    path.join(
      process.cwd(),
      `node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-${weight}-normal.woff`
    )
  ),
});
export const ogFonts = () => [font(400), font(600)];
export const ogFontFamily = 'Instrument Sans';

// A file under public/ as a data URI (the renderer can't fetch local files)
function asDataUri(publicPath: string): string {
  const file = readFileSync(path.join(process.cwd(), 'public', publicPath));
  const type = publicPath.endsWith('.svg')
    ? 'image/svg+xml'
    : file[0] === 0xff && file[1] === 0xd8 // some .png files here are JPEGs inside
      ? 'image/jpeg'
      : 'image/png';
  return `data:${type};base64,${file.toString('base64')}`;
}

// Width and height of a PNG or JPEG, read from its header
function sizeOf(publicPath: string): { width: number; height: number } {
  const file = readFileSync(path.join(process.cwd(), 'public', publicPath));
  if (file[0] === 0x89) return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
  // JPEG: walk the segments to the frame header
  for (let i = 2; i + 9 < file.length; i += 2 + file.readUInt16BE(i + 2)) {
    const marker = file[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: file.readUInt16BE(i + 5), width: file.readUInt16BE(i + 7) };
    }
  }
  throw new Error(`Can't read the size of ${publicPath}`);
}

// The side of the square a project's picture is shown in
const FRAME = 420;

/**
 * A picture filling the square frame, cropped to its top left or its middle.
 * Sized and offset by hand: the renderer ignores `object-position` and always
 * crops to the middle, which cut screenshots off mid-word.
 */
function framed(publicPath: string, focus: 'left top' | 'center') {
  const { width, height } = sizeOf(publicPath);
  const scale = FRAME / Math.min(width, height);
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
  const centred = focus === 'center';
  return (
    <div
      style={{ display: 'flex', width: FRAME, height: FRAME, borderRadius: 28, overflow: 'hidden' }}
    >
      <img
        src={asDataUri(publicPath)}
        alt=""
        width={w}
        height={h}
        style={{
          flexShrink: 0,
          marginLeft: centred ? -(w - FRAME) / 2 : 0,
          marginTop: centred ? -(h - FRAME) / 2 : 0,
        }}
      />
    </div>
  );
}

const cut = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max))}…`;

export function ogCard({
  kind,
  title,
  subtitle,
  line,
  picture,
  pictureFocus = 'left top',
  logo,
}: {
  kind: string;
  title: string;
  subtitle?: string;
  line: string;
  // A screenshot or photo for the right-hand side (projects)
  picture?: string;
  // The part of the picture its square frame keeps
  pictureFocus?: 'left top' | 'center';
  // A logo, shown on a white tile above the portrait (roles)
  logo?: string;
}) {
  // As large as fits the 600 px column: no word may overflow it, and a title
  // that almost fits on one line is shrunk a little so that it does
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));
  let titleSize = Math.min(
    title.length <= 14 ? 104 : title.length <= 26 ? 80 : 66,
    Math.floor(590 / (0.53 * longestWord))
  );
  const oneLine = Math.floor(590 / (0.5 * title.length));
  if (oneLine < titleSize && oneLine >= titleSize * 0.8) titleSize = oneLine;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 72px',
        background: 'radial-gradient(circle at 80% 30%, #1d2547 0%, #0c1220 58%)',
        color: '#eef2f8',
        fontFamily: ogFontFamily,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', width: 600 }}>
        <div style={{ fontSize: 28, letterSpacing: '0.14em', color: '#b4b8ff' }}>
          {kind.toUpperCase()}
        </div>
        <div
          style={{
            fontSize: titleSize,
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: '0.24em',
            fontWeight: 600,
            lineHeight: 1.04,
            letterSpacing: '-0.03em',
            marginTop: 18,
          }}
        >
          {/* Word by word, so a hyphenated word stays whole ("Fine-Tuning", not "Fine-" and "Tuning") */}
          {title.split(/\s+/).map((word, i) => (
            <span key={i} style={{ whiteSpace: 'nowrap' }}>
              {word}
            </span>
          ))}
        </div>
        {subtitle && (
          <div style={{ fontSize: 42, lineHeight: 1.18, marginTop: 18, color: '#eef2f8' }}>
            {cut(subtitle, 60)}
          </div>
        )}
        {/* Only where there is no subtitle to say what the title is */}
        {!subtitle && (
          <div style={{ fontSize: 32, lineHeight: 1.32, marginTop: 24, color: '#b0bacb' }}>
            {cut(line, 110)}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 44 }}>
          <div
            style={{
              width: 48,
              height: 7,
              borderRadius: 4,
              background: '#6d72f6',
              marginRight: 20,
            }}
          />
          <div style={{ fontSize: 30, color: '#b0bacb' }}>Oscar de Francesca</div>
        </div>
      </div>

      {picture ? (
        <div
          style={{
            display: 'flex',
            padding: 2,
            borderRadius: 30,
            background: 'rgba(255, 255, 255, 0.16)',
            boxShadow: '0 30px 90px -20px rgba(109, 114, 246, 0.55)',
          }}
        >
          {framed(picture, pictureFocus)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {logo && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 300,
                height: 150,
                borderRadius: 28,
                background: '#ffffff',
                marginBottom: 28,
              }}
            >
              <img
                src={asDataUri(logo)}
                alt=""
                width={220}
                height={96}
                style={{ objectFit: 'contain' }}
              />
            </div>
          )}
          <img
            src={asDataUri('/images/portrait.jpg')}
            alt=""
            width={logo ? 190 : 372}
            height={logo ? 190 : 496}
            style={{
              borderRadius: logo ? 95 : 35,
              objectFit: 'cover',
              border: '2px solid rgba(255, 255, 255, 0.16)',
            }}
          />
        </div>
      )}
    </div>,
    { ...ogSize, fonts: ogFonts() }
  );
}
