import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, ArcherfishAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const BLUE = '#3E7CB1', BLUE_D = '#2A5A80', TEAL = '#2E8C83', RED = '#B03A2E', LEAF = '#3E7C4F';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.30)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 3px 0 rgba(255,246,222,0.85)'}}>{text}</div>
);

const Card: React.FC<{f: number; at: number; x: number; y: number; w: number; children: React.ReactNode}> =
({f, at, x, y, w, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, background: CREAM, borderRadius: 40,
    padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(31,42,36,0.25)',
    opacity: lin(f, at, at + 18, 0, 1), transform: `translateY(${(1 - lin(f, at, at + 18, 0, 1)) * 36}px)`}}>
    {children}
  </div>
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

// latar mangrove terang: langit beige-hijau, daun atas, air bawah (surfaceY)
const Mangrove: React.FC<{f: number; surfaceY?: number}> = ({f, surfaceY = 1280}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="mgSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CDEBD2" />
        <stop offset="0.55" stopColor="#F3F0CE" />
        <stop offset="1" stopColor="#FEE5B2" />
      </linearGradient>
      <linearGradient id="mgWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7FC4C9" />
        <stop offset="1" stopColor="#2A7A8C" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#mgSky)" />
    {[90, 420, 760, 1010].map((x, i) => (
      <g key={i} transform={`translate(${x + Math.sin(f / 50 + i * 2) * 14} ${-120 + (i % 2) * 40}) rotate(${i * 24 - 30})`}>
        <ellipse cx={0} cy={90} rx={52} ry={150} fill={LEAF} opacity={0.92} />
        <ellipse cx={64} cy={70} rx={42} ry={118} fill="#57A05F" opacity={0.9} />
      </g>
    ))}
    <rect x={0} y={surfaceY} width={W} height={H - surfaceY} fill="url(#mgWater)" />
    <path d={`M0 ${surfaceY} ${Array.from({length: 9}).map((_, i) => `Q${60 + i * 120} ${surfaceY - 16 + Math.sin(f / 9 + i) * 7} ${120 + i * 120} ${surfaceY}`).join(' ')}`}
      fill="none" stroke="#EAF7F5" strokeWidth={9} strokeLinecap="round" />
    {[180, 520, 880].map((x, i) => (
      <g key={i} opacity={0.5}>
        <ellipse cx={x + Math.sin(f / 30 + i * 3) * 26} cy={surfaceY + 190 + i * 130} rx={90} ry={15} fill="#EAF7F5" />
        <ellipse cx={x + 60} cy={surfaceY + 300 + i * 110} rx={56} ry={11} fill="#EAF7F5" />
      </g>
    ))}
    {/* akar mangrove */}
    {[70, 990].map((x, i) => (
      <path key={i} d={`M${x} ${surfaceY - 260} Q${x + (i ? -70 : 70)} ${surfaceY + 60} ${x + (i ? -30 : 30)} ${surfaceY + 330}`}
        fill="none" stroke="#6B4A2F" strokeWidth={30} strokeLinecap="round" />
    ))}
  </svg>
);

// serangga di daun (x,y = pusat badan)
const Insect: React.FC<{x: number; y: number; s?: number; rot?: number; wing?: number}> =
({x, y, s = 1, rot = 0, wing = 0}) => (
  <svg width={220 * s} height={180 * s} viewBox="0 0 220 180"
    style={{position: 'absolute', left: x - 110 * s, top: y - 90 * s, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    <ellipse cx={78} cy={52} rx={62} ry={26} fill="#EAF7F5" opacity={0.85} stroke={SAGE_D} strokeWidth={4}
      transform={`rotate(${-24 - wing * 18} 110 84)`} />
    <ellipse cx={142} cy={52} rx={62} ry={26} fill="#EAF7F5" opacity={0.85} stroke={SAGE_D} strokeWidth={4}
      transform={`rotate(${24 + wing * 18} 110 84)`} />
    <ellipse cx={110} cy={104} rx={42} ry={56} fill="#7A4FA3" stroke={GREEN} strokeWidth={6} />
    <path d="M74 92 Q110 108 146 92 M76 122 Q110 138 144 122" fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" />
    <circle cx={110} cy={46} r={30} fill="#5B3A7E" stroke={GREEN} strokeWidth={6} />
    <circle cx={98} cy={42} r={8} fill={CREAM} /><circle cx={122} cy={42} r={8} fill={CREAM} />
    <circle cx={98} cy={42} r={4} fill={GREEN} /><circle cx={122} cy={42} r={4} fill={GREEN} />
    <path d="M92 22 Q74 2 56 4 M128 22 Q146 2 164 4" fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" />
    {[0, 1, 2].map((i) => (
      <g key={i} stroke={GREEN} strokeWidth={7} strokeLinecap="round">
        <path d={`M76 ${96 + i * 26} L34 ${116 + i * 30}`} fill="none" />
        <path d={`M144 ${96 + i * 26} L186 ${116 + i * 30}`} fill="none" />
      </g>
    ))}
  </svg>
);

// daun besar tempat serangga hinggap
const Leaf: React.FC<{x: number; y: number; w: number; rot?: number}> = ({x, y, w, rot = -14}) => (
  <svg width={w} height={w * 0.42} viewBox="0 0 500 210"
    style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    <path d="M8 160 Q160 10 492 26 Q420 190 190 202 Q60 204 8 160 Z" fill={LEAF} stroke={GREEN} strokeWidth={7} strokeLinejoin="round" />
    <path d="M24 162 Q240 96 478 34" fill="none" stroke="#2C5C39" strokeWidth={8} strokeLinecap="round" />
    {[90, 170, 250, 330].map((lx, i) => (
      <path key={i} d={`M${lx} ${150 - i * 26} Q${lx + 34} ${104 - i * 24} ${lx + 76} ${92 - i * 20}`}
        fill="none" stroke="#57A05F" strokeWidth={7} strokeLinecap="round" />
    ))}
  </svg>
);

// jet air: tetesan mengalir dari (x1,y1) ke (x2,y2), kepala membesar di ujung
const Jet: React.FC<{f: number; x1: number; y1: number; x2: number; y2: number; headR?: number; n?: number}> =
({f, x1, y1, x2, y2, headR = 30, n = 16}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#BFE9F2" strokeWidth={13} strokeLinecap="round" opacity={0.85} />
    {Array.from({length: n}).map((_, i) => {
      const p = ((f * 0.045 + i / n) % 1 + 1) % 1;
      const r = 7 + p * p * headR;
      return <circle key={i} cx={x1 + (x2 - x1) * p} cy={y1 + (y2 - y1) * p} r={r}
        fill="#DFF4FA" stroke={BLUE} strokeWidth={3.5} opacity={0.55 + p * 0.45} />;
    })}
    <circle cx={x2} cy={y2} r={headR + 12 + Math.sin(f / 3) * 5} fill="#EAF9FD" stroke={BLUE} strokeWidth={5} opacity={0.95} />
  </svg>
);

// penggaris mengikuti lintasan jet (bukan vertikal)
const Ruler: React.FC<{x1: number; y1: number; x2: number; y2: number; label: string; f: number; at: number}> =
({x1, y1, x2, y2, label, f, at}) => {
  const p = lin(f, at, at + 26, 0, 1);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: p}}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p}
        stroke={AMBER} strokeWidth={10} strokeDasharray="30 20" strokeLinecap="round" />
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
        <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={11} fill={AMBER} stroke={CREAM} strokeWidth={4} />
      ))}
      {label !== '' && <g transform={`translate(${mx - 40} ${my - 74}) rotate(${ang})`}>
        <rect x={-190} y={-46} width={380} height={92} rx={46} fill={AMBER} />
        <text x={0} y={17} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={50} fill={GREEN}>{label}</text>
      </g>}
    </svg>
  );
};

// S1 hook: ikan menyembur serangga di daun, penggaris lintasan >2 m (frame 0)
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1300} />
      <Title f={f} at={-10} y={44} text="JARAK >2 METER?!" size={88} />
      <Chip f={f} at={D * 0.05} x={540} y={212} text="BUKAN TINGGI LURUS" bg={RED} color={CREAM} size={42} />
      <Leaf x={560} y={330} w={520} />
      <Insect x={830} y={392} s={1.05} wing={Math.abs(Math.sin(f / 4))} />
      <Jet f={f} x1={452} y1={1386} x2={806} y2={430} headR={26} />
      <Ruler x1={420} y1={1440} x2={760} y2={500} label="> 2 METER" f={f} at={D * 0.30} />
      <ArcherfishAsset x={36} y={1330} w={470} />
      <Chip f={f} at={D * 0.52} x={430} y={1064} text="DI LAPANGAN" bg={TEAL} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.72} x={430} y={1194} text="MANGSA DI ATAS AIR" size={40} />
      <KejapAt x={816} y={1500} w={262} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 POV serangga: diincar, jet kena, jatuh ke air dimangsa
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const fall = lin(f, D * 0.62, D * 0.88, 0, 1);
  const ix = 540 + fall * 60, iy = 560 + fall * fall * 760;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1360} />
      <Title f={f} at={8} y={52} text="KAMU SERANGGANYA" size={72} />
      <Leaf x={250} y={600} w={620} rot={-8} />
      <Insect x={ix} y={iy} s={1.5} rot={fall * 150} wing={Math.abs(Math.sin(f / 3))} />
      {f > D * 0.34 && fall < 0.25 && <Jet f={f} x1={430} y1={1450} x2={520} y2={600} headR={30} />}
      <ArcherfishAsset x={60} y={1400} w={440} />
      <Chip f={f} at={D * 0.14} x={540} y={216} text="HINGGAP DI DAUN MANGROVE" bg={LEAF} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.42} x={460} y={1010} text="DIINCAR DARI BAWAH PERMUKAAN" bg={BLUE_D} color={CREAM} size={38} />
      <Chip f={f} at={D * 0.78} x={500} y={1140} text="JATUH KE AIR, LALU DIMANGSA" bg={AMBER} size={40} />
      <KejapAt x={816} y={1500} w={262} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 bukaan mulut berubah, air belakang menyusul, kepala membesar 2->4 m/dtk
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const speed = lin(f, D * 0.62, D * 0.90, 2, 4);
  const bar = lin(f, D * 0.62, D * 0.90, 0.5, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1180} />
      <WaveWash f={f} />
      <Title f={f} at={8} y={52} text="BUKAN ALIRAN RATA" size={72} />
      <ArcherfishAsset x={30} y={880} w={560} />
      {/* zoom mulut: lingkaran pembesar */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={560} cy={1010} r={128} fill="#EAF7F5" stroke={AMBER} strokeWidth={12} opacity={lin(f, D * 0.16, D * 0.30, 0, 1)} />
        <path d={`M470 ${1010 - 26 - Math.sin(f / 7) * 16} Q560 1010 650 ${1010 - 26 - Math.sin(f / 7) * 16}
                 M470 ${1010 + 26 + Math.sin(f / 7) * 16} Q560 1010 650 ${1010 + 26 + Math.sin(f / 7) * 16}`}
          fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" opacity={lin(f, D * 0.16, D * 0.30, 0, 1)} />
      </svg>
      <Jet f={f} x1={560} y1={1010} x2={950} y2={430} headR={40} n={18} />
      <Chip f={f} at={D * 0.20} x={540} y={216} text="BUKAAN MULUT BERUBAH" bg={RED} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.38} x={480} y={1306} text="AIR BELAKANG MENYUSUL UJUNG" bg={BLUE_D} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.52} x={480} y={1436} text="KEPALA SEMBURAN MEMBESAR" bg={TEAL} color={CREAM} size={40} />
      <Card f={f} at={D * 0.64} x={60} y={1560} w={700}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>KEPALA JET BERAKSELERASI</div>
        <svg width={612} height={96} style={{marginTop: 10}}>
          <rect x={0} y={8} width={612} height={50} rx={25} fill="#EFE3C8" />
          <rect x={0} y={8} width={612 * bar} height={50} rx={25} fill={BLUE} />
          <text x={306} y={92} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={42} fill={BLUE_D}>
            ±{speed.toFixed(1).replace('.', ',')} METER/DETIK
          </text>
        </svg>
      </Card>
      <KejapAt x={816} y={1500} w={262} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 lab: target 20/40/60 cm, titik kumpul tepat sebelum target, belum bukti >2 m
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const targets = [{cm: 20, y: 1060}, {cm: 40, y: 820}, {cm: 60, y: 580}];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1420} />
      <Title f={f} at={8} y={52} text="DI LABORATORIUM" size={72} />
      <Chip f={f} at={D * 0.10} x={540} y={216} text="TARGET DI ATAS PERMUKAAN" bg={BLUE_D} color={CREAM} size={40} />
      <ArcherfishAsset x={40} y={1460} w={430} />
      {targets.map((t, i) => {
        const at = D * (0.20 + i * 0.16);
        const on = lin(f, at, at + 18, 0, 1);
        const tx = 760;
        return (
          <g key={t.cm} opacity={on}>
            <Leaf x={tx - 150} y={t.y + 26} w={340} rot={-10} />
            <Insect x={tx + 40} y={t.y} s={0.72} wing={Math.abs(Math.sin(f / 4 + i))} />
            <Jet f={f} x1={452} y1={1540} x2={tx + 6} y2={t.y + 34} headR={22} n={12} />
            <Chip f={f} at={at} x={250} y={t.y - 44} text={`${t.cm} CM`} bg={AMBER} size={46} />
          </g>
        );
      })}
      <Chip f={f} at={D * 0.68} x={470} y={1216} text="TITIK KUMPUL TEPAT SEBELUM TARGET" bg={TEAL} color={CREAM} size={38} />
      <Chip f={f} at={D * 0.84} x={470} y={1346} text="BELUM BUKTI PADA JARAK >2 METER" bg={RED} color={CREAM} size={38} />
      <KejapAt x={816} y={1560} w={250} mood="mikir" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 refraksi: ukuran semu berubah, belajar menilai ukuran, bukan hitung sudut
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bend = lin(f, D * 0.20, D * 0.44, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1020} />
      <Title f={f} at={8} y={52} text="CAHAYANYA MEMBELOK" size={72} />
      <Leaf x={600} y={430} w={470} />
      <Insect x={852} y={478} s={0.95} wing={Math.abs(Math.sin(f / 4))} />
      {/* bayangan semu lebih besar, putus-putus */}
      <g opacity={0.55 * bend}>
        <Insect x={700} y={300} s={1.25} />
      </g>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {/* garis pandang membelok di permukaan */}
        <path d={`M330 1330 L${560 + bend * 60} 1020 L852 478`} fill="none" stroke={AMBER}
          strokeWidth={11} strokeDasharray="30 22" strokeDashoffset={-f * 4} strokeLinecap="round" opacity={bend} />
        <line x1={330} y1={1330} x2={700} y2={300} stroke={RED} strokeWidth={7}
          strokeDasharray="16 20" opacity={0.75 * bend} />
        <circle cx={560 + bend * 60} cy={1020} r={17} fill={AMBER} stroke={CREAM} strokeWidth={5} opacity={bend} />
      </svg>
      <ArcherfishAsset x={40} y={1260} w={460} />
      <Chip f={f} at={D * 0.24} x={420} y={216} text="BATAS AIR DAN UDARA" bg={BLUE_D} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.42} x={500} y={1116} text="UKURAN SEMU MANGSA BERUBAH" bg={AMBER} size={40} />
      <Chip f={f} at={D * 0.62} x={480} y={1596} text="BELAJAR MENILAI UKURAN SEBENARNYA" bg={TEAL} color={CREAM} size={38} />
      <Chip f={f} at={D * 0.80} x={480} y={1726} text="BUKAN BUKTI PERHITUNGAN SUDUT" bg={RED} color={CREAM} size={38} />
      <KejapAt x={816} y={1400} w={262} mood="skeptis" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bookend: pengukuran berbeda, 3.000 W/kg 6x, bukan gaya total/tembakan 2 m + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.34, D * 0.62, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Mangrove f={f} surfaceY={1240} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={52} text="PENGUKURAN BERBEDA" size={70} />
      <Leaf x={620} y={300} w={440} />
      <Insect x={866} y={352} s={0.9} wing={Math.abs(Math.sin(f / 4))} />
      <Jet f={f} x1={440} y1={1320} x2={832} y2={392} headR={24} />
      <Ruler x1={412} y1={1372} x2={792} y2={462} label="" f={f} at={D * 0.12} />
      <Chip f={f} at={D * 0.12} x={330} y={216} text=">2 METER DI LAPANGAN" bg={AMBER} size={40} />
      <ArcherfishAsset x={36} y={1264} w={450} />
      <Card f={f} at={D * 0.30} x={60} y={880} w={660}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN}}>DAYA SPESIFIK KEPALA JET</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 74, color: AMBER, lineHeight: 1.2}}>
          ±3.000 <span style={{fontSize: 40}}>WATT/KG</span>
        </div>
        <svg width={572} height={64}>
          <rect x={0} y={6} width={572} height={42} rx={21} fill="#EFE3C8" />
          <rect x={0} y={6} width={572 * bar} height={42} rx={21} fill={TEAL} />
          <text x={286} y={38} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={32} fill={CREAM}
            opacity={lin(f, D * 0.52, D * 0.64, 0, 1)}>6× PATOKAN OTOT VERTEBRATA</text>
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: SAGE_D, marginTop: 8}}>
          PER KG MASSA OTOT PENEMBAKNYA
        </div>
      </Card>
      <Chip f={f} at={D * 0.68} x={460} y={1506} text="BUKAN GAYA TOTAL" bg={RED} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.82} x={460} y={1636} text="BUKAN PENGUKURAN TEMBAKAN 2 METER" size={36} />
      <KejapAt x={816} y={1420} w={262} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1762, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 29, color: SAGE_D, opacity: lin(f, D * 0.60, D * 0.74, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Gerullis &amp; Schuster 2014 (Current Biology) · Vailati dkk. 2012 (PLoS ONE) · Schuster dkk. 2004 (Current Biology)
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.34), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.62), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.66), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.52), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.62), file: 'sfx/ding.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.46), file: 'sfx/pop-big.wav', vol: 0.95},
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
