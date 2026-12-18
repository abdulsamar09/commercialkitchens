import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Commercial Kitchens Store — Commercial Restaurant & Foodservice Equipment';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const logoPath = path.join(process.cwd(), 'public', 'images', 'logo-commercial-kitchen.png');
  const logoBase64 = fs.readFileSync(logoPath).toString('base64');
  const logoDataUri = `data:image/png;base64,${logoBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFFFFF',
          padding: '64px',
          position: 'relative',
        }}
      >
        <img
          src={logoDataUri}
          alt="Commercial Kitchens Store"
          style={{
            width: '720px',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
        <div
          style={{
            marginTop: '36px',
            fontSize: '30px',
            fontWeight: 700,
            color: '#14181F',
            textAlign: 'center',
          }}
        >
          Commercial Restaurant &amp; Foodservice Equipment
        </div>
        <div
          style={{
            marginTop: '12px',
            fontSize: '20px',
            fontWeight: 500,
            color: '#64748B',
            textAlign: 'center',
          }}
        >
          5,800+ Commercial Products &bull; 22 Authorized Brands &bull; Regina, SK
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '14px',
            backgroundColor: '#E76127',
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
