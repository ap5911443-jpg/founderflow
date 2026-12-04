import { ImageResponse } from 'next/og';

export const alt = 'FounderFlow — SaaS Founder Growth Command Center';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#ffffff',
          padding: 64,
          border: '1px solid #e4e4e7',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: '#09090b',
              color: '#ff5a00',
              fontSize: 28,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            F
          </div>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#09090b' }}>FounderFlow</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 940 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, color: '#09090b' }}>
            Your SaaS is built. Now let&apos;s get it customers.
          </div>
          <div style={{ fontSize: 26, color: '#52525b', lineHeight: 1.4 }}>
            14-phase growth roadmap · 15+ directory launch playbooks · 18 marketing guides · 68-point pre-ship checklist
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: '#09090b',
              color: '#ffffff',
              padding: '12px 24px',
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Start your SaaS growth journey →
          </div>
          <span style={{ fontSize: 20, color: '#71717a' }}>founderflow</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
