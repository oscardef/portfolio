import { readFileSync } from 'fs';
import path from 'path';
import { ImageResponse } from 'next/og';
import { ogFontFamily, ogFonts } from '@/lib/og';

export const alt = 'Oscar de Francesca, software engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The site's accent, as hex
const ACCENT = '#6d72f6';

export default function Image() {
  const portrait = readFileSync(path.join(process.cwd(), 'public/images/portrait.jpg')).toString('base64');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 80px',
          background: 'radial-gradient(circle at 78% 30%, #1d2547 0%, #0c1220 55%)',
          color: '#eef2f8',
          fontFamily: ogFontFamily,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 620 }}>
          <div style={{ fontSize: 96, fontWeight: 600, lineHeight: 0.98, letterSpacing: '-0.035em' }}>
            Oscar de Francesca
          </div>
          <div style={{ fontSize: 34, lineHeight: 1.3, marginTop: 30, color: '#b0bacb' }}>
            Software engineer, Swedish and American, born in Bangkok and raised across Asia, the Middle East
            and Europe.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 44 }}>
            <div style={{ width: 48, height: 7, borderRadius: 4, background: ACCENT, marginRight: 20 }} />
            <div style={{ fontSize: 30, color: '#b0bacb' }}>oscar.defrancesca.com</div>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            padding: 2,
            borderRadius: 37,
            background: 'rgba(255, 255, 255, 0.16)',
            boxShadow: '0 30px 90px -20px rgba(109, 114, 246, 0.55)',
          }}
        >
          <img
            src={`data:image/jpeg;base64,${portrait}`}
            alt=""
            width={372}
            height={496}
            style={{ borderRadius: 35, objectFit: 'cover' }}
          />
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts() }
  );
}
