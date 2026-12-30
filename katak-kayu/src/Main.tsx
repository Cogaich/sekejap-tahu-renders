import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, WoodFrogAsset, PineTreeAsset, HeartAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const ICE = '#3E7CB1', ICE_L = '#BFE3F2', SNOW = '#F4FAFC', BROWN = '#7A5836', RED = '#B03A2E', TEAL = '#2E8C83';
const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {...clampO, easing: Easing.inOut(Easing.cubic)});
const spr = (f: number, delay = 0, damping = 11, stiffness = 170) =>
  spring({frame: Math.max(0, f - delay), fps: FPS, config: {damping, stiffness, mass: 0.7}});

const useFonts = () => {
  React.useEffect(() => {
    const mk = (fam: string, file: string, wgt: string) => {
      const ff = new FontFace(fam, `url(${staticFile(file)})`, {weight: wgt});
      ff.load().then((l) => document.fonts.add(l)).catch(() => undefined);
    };
    mk('Pop', 'pop-600.woff2', '600'); mk('Pop', 'pop-900.woff2', '900');
  }, []);
};

const KejapAt: React.FC<{x: number; y: number; w: number; mood?: 'default' | 'takjub' | 'mikir' | 'skeptis' | 'senang'; from: number}> =
({x, y, w, mood = 'default', from}) => {
  const frame = useCurrentFrame();
  const t = (frame + from) / FPS;
  const talking = (cues.talkSegs as number[][]).some(([s, e]) => t >= s && t <= e);
  return <MascotAsset frame={frame + from} x={x} y={y} w={w} mood={mood} talk={talking} />;
};

const Chip: React.FC<{f: number; at: number; x: number; y: number; text: string; bg?: string; color?: string; size?: number}> =
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 40}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 3px 0 rgba(255,246,222,0.85)'}}>{text}</div>
);

const WaveWash: React.FC<{f: number}> = ({f}) => {
  const p = lin(f, 0, 34, 0, 1);
  if (p >= 1) return null;
  const y = 1920 - p * 700;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - lin(f, 24, 34, 0, 1)}}>
      <path d={`M0 ${y + 60} C180 ${y - 40} 360 ${y + 110} 540 ${y + 30} C720 ${y - 50} 900 ${y + 100} 1080 ${y + 20} L1080 1920 L0 1920 Z`}
        fill={CREAM} opacity={0.92} />
      <path d={`M0 ${y + 60} C180 ${y - 40} 360 ${y + 110} 540 ${y + 30} C720 ${y - 50} 900 ${y + 100} 1080 ${y + 20}`}
        fill="none" stroke={AMBER} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};

// Alaska salju terang: langit biru pucat, pinus bersalju, tanah salju, serasah daun
const Alaska: React.FC<{f: number; groundY?: number}> = ({f, groundY = 1400}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="ak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CDE9F6" />
        <stop offset="0.55" stopColor="#EAF6FB" />
        <stop offset="1" stopColor="#FDF3D8" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#ak)" />
    <circle cx={948} cy={430} r={72} fill="#F7C948" opacity={0.9} />
    <circle cx={948} cy={430} r={100} fill="#F7C948" opacity={0.25} />
    {/* gunung jauh bersalju */}
    <path d={`M-40 ${groundY - 420} L260 ${groundY - 760} L520 ${groundY - 420} Z`} fill="#A9CBDE" />
    <path d={`M150 ${groundY - 640} L260 ${groundY - 760} L372 ${groundY - 640} L300 ${groundY - 600} L240 ${groundY - 646} L196 ${groundY - 606} Z`} fill={SNOW} />
    <path d={`M480 ${groundY - 420} L800 ${groundY - 700} L1120 ${groundY - 420} Z`} fill="#9DC2D8" />
    <path d={`M700 ${groundY - 596} L800 ${groundY - 700} L902 ${groundY - 596} L836 ${groundY - 558} L776 ${groundY - 600} L736 ${groundY - 564} Z`} fill={SNOW} />
    {/* salju jatuh pelan */}
    {Array.from({length: 26}).map((_, i) => {
      const x = ((i * 173) % 1080) + Math.sin(f / 30 + i) * 16;
      const y = ((i * 211 + f * (1.1 + (i % 4) * 0.35)) % 1500);
      return <circle key={i} cx={x} cy={y} r={5 + (i % 3) * 2.4} fill="#FFFFFF" opacity={0.85} />;
    })}
    {/* tanah salju */}
    <path d={`M0 ${groundY} C260 ${groundY - 44} 560 ${groundY + 24} 820 ${groundY - 24} C950 ${groundY - 44} 1030 ${groundY - 12} 1080 ${groundY} L1080 1920 L0 1920 Z`} fill={SNOW} />
    <path d={`M0 ${groundY + 180} C320 ${groundY + 126} 720 ${groundY + 200} 1080 ${groundY + 146} L1080 1920 L0 1920 Z`} fill="#E2F0F7" />
    {/* serasah daun cokelat menyembul dari salju */}
    {[[200, 90], [520, 150], [850, 100], [360, 270], [730, 300]].map(([x, dy], i) => (
      <g key={i} transform={`rotate(${-18 + i * 11} ${x} ${groundY + dy})`}>
        <ellipse cx={x} cy={groundY + dy} rx={86} ry={34} fill={i % 2 ? '#9A6B3A' : '#7A5836'} opacity={0.95} />
        <path d={`M${x - 78} ${groundY + dy} L${x + 78} ${groundY + dy}`} stroke="#5E4126" strokeWidth={7} strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

const Pines: React.FC<{f: number; groundY: number}> = ({f, groundY}) => (
  <>
    <PineTreeAsset x={-70} y={groundY - 560} w={270} sway={Math.sin(f / 40) * 1.2} />
    <PineTreeAsset x={880} y={groundY - 620} w={300} sway={Math.sin(f / 44 + 2) * 1.2} />
  </>
);

// garis jantung datar / berdetak
const Ecg: React.FC<{x: number; y: number; w: number; beat: number; f: number}> = ({x, y, w, beat, f}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const px = (i / 60) * w;
    const ph = ((i / 60) * 3 + f / 22) % 1;
    const spike = beat * (ph > 0.42 && ph < 0.5 ? -64 : ph >= 0.5 && ph < 0.58 ? 40 : ph >= 0.58 && ph < 0.66 ? -14 : 0);
    pts.push(`${px},${70 + spike}`);
  }
  return (
    <svg width={w} height={140} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <polyline points={pts.join(' ')} fill="none" stroke={beat > 0.1 ? RED : SAGE_D} strokeWidth={11}
        strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// S1 hook: katak beku frame 0 + kalender 193 + jantung berhenti
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const days = Math.round(lin(f, D * 0.03, D * 0.34, 0, 193));
  const frost = lin(f, D * 0.10, D * 0.42, 0.25, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Alaska f={f} groundY={1420} />
      <Pines f={f} groundY={1420} />
      <Title f={f} at={-10} y={52} text="193 HARI MEMBEKU?!" size={102} />
      <Chip f={f} at={D * 0.14} x={540} y={330} text="18 KATAK DILACAK" bg={ICE} color={CREAM} size={46} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 26) * 8}px, 0)`}}>
        <WoodFrogAsset x={170} y={620} w={740} frost={frost} eyeOpen={1 - lin(f, D * 0.30, D * 0.46, 0, 0.92)} legPhase={f / 12} />
      </div>
      {/* kalender hari berjalan */}
      <div style={{position: 'absolute', left: 56, top: 1150, width: 478, background: CREAM, borderRadius: 36,
        padding: '24px 0 20px', textAlign: 'center', boxShadow: '0 16px 40px rgba(31,42,36,0.28)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 92, color: ICE, lineHeight: 1}}>{days}</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 35, color: GREEN, marginTop: 8}}>HARI BERTURUT-TURUT</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: SAGE_D}}>RATA-RATA</div>
      </div>
      <div style={{opacity: lin(f, D * 0.50, D * 0.62, 0, 1)}}>
        <HeartAsset x={620} y={1170} s={130} beat={0} color="#9AA8A0" />
        <Ecg x={770} y={1176} w={260} beat={0} f={f} />
      </div>
      <Chip f={f} at={D * 0.56} x={440} y={1470} text="JANTUNGNYA BERHENTI" bg={RED} color={CREAM} size={46} />
      <Chip f={f} at={D * 0.80} x={440} y={1602} text="SEMUANYA SELAMAT SAAT MENCAIR" bg={TEAL} color={CREAM} size={40} />
      <KejapAt x={806} y={1520} w={272} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 kamu katak kayu: sembunyi di serasah bawah salju + suhu sarang
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const hop = lin(f, D * 0.05, D * 0.30, 0, 1);
  const hopY = -Math.sin(hop * Math.PI) * 130;
  const snowCover = lin(f, D * 0.34, D * 0.52, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Alaska f={f} groundY={1380} />
      <Pines f={f} groundY={1380} />
      <Title f={f} at={8} y={52} text="KAMU KATAK KAYU DI ALASKA" size={60} />
      <div style={{position: 'absolute', left: 0, top: 0,
        transform: `translate(${-260 + hop * 300}px, ${hopY}px)`}}>
        <WoodFrogAsset x={230} y={760} w={640} frost={lin(f, D * 0.52, D * 0.78, 0, 0.85)}
          eyeOpen={1 - lin(f, D * 0.58, D * 0.74, 0, 0.92)} legPhase={f / 6} />
      </div>
      {/* lapisan salju menutup serasah */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M0 ${1290 - snowCover * 90} C300 ${1240 - snowCover * 90} 700 ${1320 - snowCover * 90} 1080 ${1270 - snowCover * 90} L1080 1500 L0 1500 Z`}
          fill={SNOW} opacity={0.55 + snowCover * 0.4} />
      </svg>
      <Chip f={f} at={D * 0.20} x={450} y={300} text="BERSEMBUNYI DI SERASAH DAUN" bg={BROWN} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.40} x={450} y={432} text="DI BAWAH SALJU" bg={ICE} color={CREAM} size={42} />
      {/* kartu suhu tempat musim dingin (bukan suhu tubuh) */}
      <div style={{position: 'absolute', left: 60, top: 1290, width: 700, background: CREAM, borderRadius: 40,
        padding: '30px 40px 26px', boxShadow: '0 18px 44px rgba(31,42,36,0.25)',
        opacity: lin(f, D * 0.58, D * 0.70, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN, lineHeight: 1.3}}>
          SUHU TEMPAT MUSIM DINGINNYA
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: ICE, marginTop: 14, lineHeight: 1.35}}>
          RATA-RATA −6,3°C <span style={{color: SAGE_D, fontSize: 34}}>OKT–MEI</span>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: ICE, lineHeight: 1.35,
          opacity: lin(f, D * 0.76, D * 0.86, 0, 1)}}>
          MINIMUM RATA-RATA −14,6°C
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: RED, lineHeight: 1.35,
          opacity: lin(f, D * 0.88, D * 0.96, 0, 1)}}>
          TERENDAH −18,1°C
        </div>
      </div>
      <KejapAt x={812} y={1420} w={272} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 es di luar sel: sel menyusut, 65% air tubuh, sel tetap hidup
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const freeze = lin(f, D * 0.16, D * 0.52, 0, 1);
  const bar = lin(f, D * 0.34, D * 0.58, 0, 1);
  const cells: [number, number][] = [[250, 300], [520, 240], [780, 320], [360, 540], [660, 560], [210, 760], [520, 800], [800, 770]];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={52} text="ESNYA TERBENTUK DI LUAR SEL" size={58} />
      <div style={{position: 'absolute', left: 50, top: 220, width: 980, height: 880, background: '#EAF6FB',
        borderRadius: 44, boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={880} style={{position: 'absolute', left: 0, top: 0}}>
          {/* kristal es di ruang antarsel */}
          {[[120, 140], [400, 110], [680, 150], [900, 110], [140, 470], [920, 480], [380, 690], [700, 700], [120, 820], [900, 830]].map(([cx, cy], i) => (
            <g key={i} opacity={freeze} stroke={ICE} strokeWidth={9} strokeLinecap="round">
              <path d={`M${cx - 44} ${cy} L${cx + 44} ${cy} M${cx} ${cy - 44} L${cx} ${cy + 44} M${cx - 31} ${cy - 31} L${cx + 31} ${cy + 31} M${cx + 31} ${cy - 31} L${cx - 31} ${cy + 31}`} />
            </g>
          ))}
          {/* sel menyusut saat air keluar */}
          {cells.map(([cx, cy], i) => {
            const r = 108 - freeze * 34;
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r={112} fill="none" stroke={SAGE_D} strokeWidth={6} strokeDasharray="16 14" opacity={0.55} />
                <circle cx={cx} cy={cy} r={r} fill="#F2C894" stroke={BROWN} strokeWidth={8} />
                <circle cx={cx} cy={cy} r={r * 0.38} fill="#B07B45" />
                <circle cx={cx - r * 0.3} cy={cy - r * 0.34} r={r * 0.16} fill="#FFF6DE" opacity={0.85} />
              </g>
            );
          })}
        </svg>
      </div>
      {/* bar 65% air tubuh */}
      <div style={{position: 'absolute', left: 60, top: 1150, width: 960, background: CREAM, borderRadius: 40,
        padding: '28px 44px 24px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN}}>
          SAMPAI <span style={{color: ICE, fontSize: 58}}>65%</span> AIR TUBUH JADI ES
        </div>
        <svg width={872} height={92} style={{marginTop: 16}}>
          <rect x={4} y={14} width={864} height={52} rx={26} fill="#EFE3C8" />
          <rect x={4} y={14} width={864 * 0.65 * bar} height={52} rx={26} fill={ICE} />
          <text x={4 + 864 * 0.65 + 18} y={56} fontFamily="Pop" fontWeight={900} fontSize={36} fill={SAGE_D}
            opacity={lin(f, D * 0.52, D * 0.62, 0, 1)}>SISANYA CAIR</text>
        </svg>
      </div>
      <Chip f={f} at={D * 0.64} x={440} y={1470} text="AIR KELUAR — SEL MENYUSUT" bg={AMBER} size={42} />
      <Chip f={f} at={D * 0.78} x={440} y={1602} text="NAPAS + JANTUNG BERHENTI" bg={RED} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.90} x={440} y={1734} text="TETAPI SELNYA TETAP HIDUP" bg={TEAL} color={CREAM} size={42} />
      <KejapAt x={812} y={1420} w={272} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 hati glikogen->glukosa + urea + 13x diduga siklus beku-cair
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const flow = (f * 3.4) % 190;
  const bar = lin(f, D * 0.56, D * 0.78, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={52} text="HATINYA MENYIAPKAN ANTIBEKU" size={58} />
      {/* hati -> glukosa diedarkan */}
      <div style={{position: 'absolute', left: 50, top: 230, width: 980, height: 470, background: CREAM,
        borderRadius: 44, boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={470} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M90 150 C90 84 210 60 330 84 C450 108 500 190 452 268 C404 346 250 372 160 330 C104 304 90 230 90 150 Z" fill="#A94438" />
          <path d="M140 150 C200 110 330 112 400 168" fill="none" stroke="#C96A5A" strokeWidth={20} strokeLinecap="round" />
          <text x={272} y={412} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={42} fill={GREEN}>HATI</text>
          <text x={272} y={52} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={38} fill={SAGE_D}
            opacity={lin(f, D * 0.10, D * 0.22, 0, 1)}>GLIKOGEN → GLUKOSA</text>
          {/* aliran glukosa ke jaringan */}
          <path d="M470 210 C620 160 760 250 960 190" fill="none" stroke={ICE_L} strokeWidth={46} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => {
            const cx = 500 + ((i * 190 + flow) % 460);
            const cy = 208 + Math.sin((cx - 470) / 490 * Math.PI) * -34 + (i % 2) * 22 - 11;
            return (
              <g key={i} opacity={lin(f, D * 0.24, D * 0.36, 0, 1)}>
                <circle cx={cx} cy={cy} r={30} fill="#F7C948" stroke={AMBER} strokeWidth={7} />
                <text x={cx} y={cy + 13} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={34} fill={GREEN}>G</text>
              </g>
            );
          })}
          <text x={706} y={330} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={36} fill={GREEN}
            opacity={lin(f, D * 0.34, D * 0.46, 0, 1)}>DIEDARKAN KE JARINGAN</text>
          <text x={706} y={412} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={34} fill={TEAL}
            opacity={lin(f, D * 0.44, D * 0.56, 0, 1)}>+ UREA DARI MUSIM GUGUR</text>
        </svg>
      </div>
      {/* bar 13x vs laboratorium */}
      <div style={{position: 'absolute', left: 60, top: 780, width: 960, background: CREAM, borderRadius: 40,
        padding: '34px 44px 28px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)',
        opacity: lin(f, D * 0.52, D * 0.64, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.32}}>
          GLUKOSA OTOT KATAK ALAMI INI
        </div>
        <svg width={872} height={330} style={{marginTop: 20}}>
          <text x={0} y={52} fontFamily="Pop" fontWeight={900} fontSize={36} fill={SAGE_D}>LAB</text>
          <rect x={170} y={12} width={560 / 13} height={52} rx={26} fill={SAGE_D} />
          <text x={170 + 560 / 13 + 20} y={54} fontFamily="Pop" fontWeight={900} fontSize={38} fill={SAGE_D}>1×</text>
          <text x={0} y={172} fontFamily="Pop" fontWeight={900} fontSize={36} fill={ICE}>ALAMI</text>
          <rect x={170} y={132} width={560 * bar} height={52} rx={26} fill={ICE} />
          <text x={170} y={248} fontFamily="Pop" fontWeight={900} fontSize={46} fill={ICE}
            opacity={lin(f, D * 0.72, D * 0.84, 0, 1)}>RATA-RATA 13×</text>
          <text x={170} y={308} fontFamily="Pop" fontWeight={900} fontSize={40} fill={ICE}
            opacity={lin(f, D * 0.72, D * 0.84, 0, 1)}>KATAK BEKU LABORATORIUM</text>
        </svg>
      </div>
      <Chip f={f} at={D * 0.84} x={440} y={1370} text="DIDUGA: SIKLUS BEKU-CAIR" bg={AMBER} size={44} />
      <Chip f={f} at={D * 0.92} x={440} y={1502} text="SEBELUM PEMBEKUAN PANJANG" size={42} />
      <div style={{opacity: lin(f, D * 0.60, D * 0.74, 0, 1)}}>
        <WoodFrogAsset x={90} y={1510} w={430} frost={0.55} eyeOpen={0.12} legPhase={f / 14} />
      </div>
      <KejapAt x={812} y={1500} w={272} mood="mikir" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 studi pencairan: jantung dulu, napas, refleks, gerak
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const thaw = lin(f, D * 0.10, D * 0.72, 0, 1);
  const beatOn = lin(f, D * 0.24, D * 0.36, 0, 1);
  const hop = lin(f, D * 0.74, D * 0.94, 0, 1);
  const steps: [string, number][] = [['1 · JANTUNG', D * 0.28], ['2 · NAPAS', D * 0.50], ['3 · REFLEKS', D * 0.62], ['4 · BERGERAK', D * 0.80]];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Alaska f={f} groundY={1460} />
      <Title f={f} at={8} y={52} text="DALAM STUDI PENCAIRAN" size={62} />
      <Chip f={f} at={D * 0.08} x={540} y={212} text="JANTUNG BIASANYA HIDUP LAGI LEBIH DULU" bg={RED} color={CREAM} size={40} />
      <div style={{position: 'absolute', left: 0, top: 0,
        transform: `translate(${hop * 190}px, ${-Math.sin(hop * Math.PI) * 110}px)`}}>
        <WoodFrogAsset x={200} y={560} w={680} frost={1 - thaw} eyeOpen={0.1 + thaw * 0.9} legPhase={f / 6} />
      </div>
      <div style={{opacity: lin(f, D * 0.18, D * 0.30, 0, 1)}}>
        <HeartAsset x={120} y={1060} s={150} beat={beatOn * Math.max(0, Math.sin(f / 5))} />
        <Ecg x={300} y={1076} w={430} beat={beatOn} f={f} />
      </div>
      <Chip f={f} at={D * 0.40} x={450} y={1266} text="BAHKAN SEBELUM SELURUH ES HILANG" bg={ICE} color={CREAM} size={40} />
      {/* urutan pulih */}
      <div style={{position: 'absolute', left: 60, top: 1390, width: 700, display: 'flex', flexWrap: 'wrap', gap: 18}}>
        {steps.map(([label, at], i) => (
          <div key={i} style={{background: i === 0 ? RED : CREAM, color: i === 0 ? CREAM : GREEN,
            fontFamily: 'Pop', fontWeight: 900, fontSize: 40, padding: '16px 28px', borderRadius: 999,
            boxShadow: '0 10px 26px rgba(31,42,36,0.30)', transform: `scale(${spr(f, at, 10, 190)})`}}>{label}</div>
        ))}
      </div>
      <Chip f={f} at={D * 0.88} x={430} y={1660} text="KEBANYAKAN FUNGSI PULIH 1–2 HARI" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.95} x={430} y={1792} text="LEBIH LAMA SETELAH PEMBEKUAN BERAT" size={36} />
      <KejapAt x={812} y={1400} w={272} mood="senang" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bookend: bukan mati-hidup lagi + populasi Alaska + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const thaw = lin(f, D * 0.30, D * 0.66, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Alaska f={f} groundY={1480} />
      <Pines f={f} groundY={1480} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={52} text="193 HARI ITU BUKAN" size={72} />
      <Title f={f} at={D * 0.10} y={158} text="MATI LALU HIDUP LAGI" size={72} color={RED} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 26) * 8 + thaw * 60}px, ${-Math.sin(thaw * Math.PI) * 60}px)`}}>
        <WoodFrogAsset x={180} y={560} w={720} frost={1 - thaw} eyeOpen={0.12 + thaw * 0.88} legPhase={f / 7} />
      </div>
      <Chip f={f} at={D * 0.34} x={440} y={1160} text="SELNYA TETAP HIDUP" bg={TEAL} color={CREAM} size={48} />
      <Chip f={f} at={D * 0.52} x={440} y={1296} text="ES MENGAMBIL RUANG DI ANTARANYA" bg={ICE} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.72} x={440} y={1432} text="POPULASI ALASKA YANG DILACAK" bg={AMBER} size={40} />
      <Chip f={f} at={D * 0.86} x={440} y={1568} text="BUKAN JANJI UNTUK SEMUA KATAK KAYU" size={38} />
      <KejapAt x={812} y={1380} w={272} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1706, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.68, D * 0.82, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Larson dkk. 2014 (J Exp Biol) · Storey &amp; Storey 1996 · Costanzo &amp; Lee 2005
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.30), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.44), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.54), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.40), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.30), file: 'sfx/ding.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.70), file: 'sfx/ding.wav', vol: 0.95},
  {at: cues.absStarts[6], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: cues.absStarts[6] + 8, file: 'sfx/sting-kejap.wav', vol: 0.95},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Audio src={staticFile('vo.wav')} volume={1} />
      <Audio src={staticFile('music.wav')} volume={0.5} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={40}>
          <Audio src={staticFile(s.file)} volume={s.vol} />
        </Sequence>
      ))}
      <TransitionSeries>
        {scenes.map((Sc, i) => (
          <React.Fragment key={i}>
            <TransitionSeries.Sequence durationInFrames={S[i]}>
              <Sc />
            </TransitionSeries.Sequence>
            <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: cues.trans})} />
          </React.Fragment>
        ))}
        <TransitionSeries.Sequence durationInFrames={S[6]}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
