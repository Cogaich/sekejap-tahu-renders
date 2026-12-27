import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, BombardierBeetleAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C0392B', TEAL = '#2E8C83', LEAF = '#5E9263', LEAF_D = '#3E6B47', SOIL = '#8A6A42', SOIL_D = '#6B4E2E';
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

// latar lantai terang: semak belakang, tanah, daun jatuh
const ForestFloor: React.FC<{f: number; groundY?: number}> = ({f, groundY = 1380}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="ff" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7EBC0" />
        <stop offset="0.5" stopColor="#E4E3B4" />
        <stop offset="1" stopColor="#CBD69A" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#ff)" />
    {[120, 420, 760].map((x, i) => (
      <path key={i} d={`M${x} 0 L${x + 130} 0 L${x - 150} ${groundY} L${x - 270} ${groundY} Z`} fill="#FFFFFF" opacity={0.20 + 0.05 * Math.sin(f / 24 + i)} />
    ))}
    <rect x={66} y={180} width={54} height={groundY - 180} rx={26} fill="#7A5A38" opacity={0.75} />
    <rect x={946} y={120} width={66} height={groundY - 120} rx={30} fill="#6B4E2E" opacity={0.8} />
    <ellipse cx={170} cy={groundY - 120} rx={250} ry={150} fill={LEAF} opacity={0.85} />
    <ellipse cx={920} cy={groundY - 150} rx={270} ry={165} fill={LEAF_D} opacity={0.85} />
    <ellipse cx={540} cy={groundY - 60} rx={330} ry={120} fill="#7FAE7C" opacity={0.7} />
    <path d={`M0 ${groundY} C260 ${groundY - 46} 560 ${groundY + 30} 820 ${groundY - 26} C950 ${groundY - 48} 1030 ${groundY - 14} 1080 ${groundY} L1080 1920 L0 1920 Z`} fill={SOIL} />
    <path d={`M0 ${groundY + 150} C300 ${groundY + 104} 700 ${groundY + 180} 1080 ${groundY + 120} L1080 1920 L0 1920 Z`} fill={SOIL_D} opacity={0.75} />
    {[[180, 90, 24], [820, 140, -18], [480, 210, 12], [960, 260, 30]].map(([x, dy, rot], i) => (
      <ellipse key={i} cx={x} cy={groundY + dy} rx={86} ry={30} fill={i % 2 ? '#A8B86B' : '#C9A44E'} opacity={0.9}
        transform={`rotate(${rot} ${x} ${groundY + dy})`} />
    ))}
    <ellipse cx={300} cy={groundY + 300} rx={110} ry={40} fill="#9A8A72" />
    <ellipse cx={760} cy={groundY + 360} rx={140} ry={48} fill="#87765E" />
    {[60, 130, 980, 1040].map((x, i) => (
      <path key={i} d={`M${x} ${groundY + 60} C${x - 22 + Math.sin(f / 17 + i) * 12} ${groundY - 110} ${x + 16} ${groundY - 210} ${x - 6 + Math.sin(f / 14 + i) * 16} ${groundY - 320}`}
        fill="none" stroke={LEAF_D} strokeWidth={16} strokeLinecap="round" opacity={0.9} />
    ))}
  </svg>
);

// termometer tegak, isian naik ke tanda 100 (tidak ditempel ke tubuh kumbang)
const Thermometer: React.FC<{x: number; y: number; fill: number}> = ({x, y, fill}) => (
  <svg width={190} height={560} viewBox="0 0 190 560" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={62} y={30} width={66} height={420} rx={33} fill={CREAM} stroke={GREEN} strokeWidth={8} />
    <rect x={78} y={450 - fill * 372} width={34} height={fill * 372 + 30} rx={17} fill={RED} />
    <circle cx={95} cy={492} r={58} fill={RED} stroke={GREEN} strokeWidth={8} />
    <circle cx={76} cy={472} r={16} fill="#E88A7A" />
    {[0, 25, 50, 75, 100].map((v) => {
      const yy = 450 - (v / 100) * 372;
      return (
        <g key={v}>
          <line x1={128} y1={yy} x2={v === 100 ? 172 : 156} y2={yy} stroke={v === 100 ? RED : GREEN} strokeWidth={v === 100 ? 10 : 6} strokeLinecap="round" />
          <text x={v === 100 ? 178 : 162} y={yy + 12} fontFamily="Pop" fontWeight={900} fontSize={v === 100 ? 40 : 30}
            fill={v === 100 ? RED : GREEN}>{v}</text>
        </g>
      );
    })}
  </svg>
);

// semut generik kecil (penyerang)
const Ant: React.FC<{x: number; y: number; w: number; flip?: boolean; shake?: number}> = ({x, y, w, flip = false, shake = 0}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 420 260" style={{position: 'absolute', left: x + shake, top: y, overflow: 'visible',
    transform: flip ? 'scaleX(-1)' : undefined}}>
    {[[150, 0], [210, 2.1], [268, 4.2]].map(([lx, ph], i) => (
      <path key={i} d={`M${lx} 150 L${lx - 44} 216 L${lx - 78} 252 M${lx + 16} 152 L${lx + 44} 212 L${lx + 76} 246`}
        fill="none" stroke="#4A2C14" strokeWidth={13} strokeLinecap="round" opacity={i === 1 ? 0.7 : 1} />
    ))}
    <ellipse cx={310} cy={128} rx={92} ry={62} fill="#6B3A17" />
    <ellipse cx={196} cy={122} rx={52} ry={40} fill="#7D471C" />
    <circle cx={104} cy={112} r={52} fill="#5F3413" />
    <circle cx={88} cy={98} r={11} fill="#1F2A24" />
    <path d="M60 140 C38 152 26 170 24 190 M70 156 C54 174 48 192 52 210" fill="none" stroke="#4A2C14" strokeWidth={11} strokeLinecap="round" />
    <path d="M84 66 C64 30 36 12 4 6 M112 62 C104 24 86 -2 58 -18" fill="none" stroke="#4A2C14" strokeWidth={10} strokeLinecap="round" />
  </svg>
);

// S1 hook: kumbang + semprotan uap (frame 0 objek) + termometer 100 di samping
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const fill = lin(f, D * 0.10, D * 0.46, 0.15, 1);
  const spray = 0.35 + 0.65 * Math.abs(Math.sin(f / 9));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1420} />
      <Title f={f} at={-10} y={56} text="100°C?!" size={132} />
      <Thermometer x={828} y={236} fill={fill} />
      <Chip f={f} at={D * 0.34} x={430} y={486} text="BISA MENCAPAI SEKITAR" bg={RED} color={CREAM} size={38} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 22) * 12}px, 0)`}}>
        <BombardierBeetleAsset x={36} y={700} w={780} legPhase={f / 7} spray={spray} />
      </div>
      <Chip f={f} at={D * 0.52} x={400} y={1266} text="DARI UJUNG PERUTNYA" bg={AMBER} size={46} />
      <Chip f={f} at={D * 0.74} x={400} y={1398} text="TUBUHNYA TIDAK IKUT PECAH" size={42} />
      <KejapAt x={792} y={1546} w={290} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 kamu semut menggigit kaki: Stenaptinus membidik segmen kakinya sendiri
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bite = lin(f, D * 0.10, D * 0.34, 0, 1);
  const aim = lin(f, D * 0.52, D * 0.72, 0, 1);
  const retreat = lin(f, D * 0.80, D * 0.98, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1460} />
      <Title f={f} at={8} y={56} text="KAMU SEMUT YANG MENGGIGIT KAKINYA" size={54} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 24) * 10}px, 0)`}}>
        <BombardierBeetleAsset x={190} y={430} w={800} legPhase={f / 9} />
      </div>
      {/* semut mendekat lalu menggigit kaki depan, mundur kena semprotan */}
      <Ant x={-160 + bite * 330 - retreat * 190} y={1060 + retreat * 60} w={360} flip
        shake={aim > 0 ? Math.sin(f * 2.2) * 7 * aim : 0} />
      {/* busur semprotan dari ujung perut ke segmen kaki */}
      {aim > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} opacity={aim}>
          <path d="M862 640 C760 920 560 1080 408 1128" fill="none" stroke={AMBER} strokeWidth={16}
            strokeLinecap="round" strokeDasharray="46 34" />
          <path d="M862 640 C790 900 620 1040 452 1084" fill="none" stroke="#F3E2C2" strokeWidth={30}
            strokeLinecap="round" opacity={0.65} />
          {[[820, 760, 26], [712, 934, 34], [580, 1052, 30], [452, 1108, 24]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF6DE" opacity={0.92} />
          ))}
          <circle cx={408} cy={1128} r={54} fill="none" stroke={RED} strokeWidth={11} strokeDasharray="30 22" />
        </svg>
      )}
      <Chip f={f} at={D * 0.20} x={540} y={270} text="STENAPTINUS INSIGNIS — AFRIKA" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.62} x={470} y={1326} text="DIARAHKAN KE SEGMENT KAKINYA SENDIRI" bg={AMBER} size={36} />
      <KejapAt x={812} y={1500} w={290} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 sepasang kelenjar dua ruang: campuran bersama, enzim terpisah oleh katup
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const reveal = lin(f, D * 0.30, D * 0.55, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={56} text="SEPA SANG KELENJAR, DUA RUANG" size={58} />
      <div style={{position: 'absolute', left: 50, top: 210, width: 980, height: 920, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={920} style={{position: 'absolute', left: 0, top: 0}}>
          {/* kelenjar kedua (pasangan) samar di belakang */}
          <g opacity={0.35}>
            <ellipse cx={760} cy={210} rx={170} ry={110} fill="#B9D2C4" />
            <ellipse cx={760} cy={210} rx={104} ry={66} fill="#8FB8A2" />
          </g>
          {/* ruang simpan: campuran BERSAMA */}
          <path d="M110 300 C110 190 240 120 380 128 C500 135 566 220 560 330 C554 450 470 540 340 548 C215 556 110 460 110 300 Z" fill="#F6D9A8" stroke={AMBER} strokeWidth={10} />
          {[[220, 260], [310, 210], [400, 280], [260, 380], [380, 420], [460, 340], [200, 460], [330, 320]].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={26} fill={i % 2 ? '#7FB3D5' : '#E8A13C'} opacity={0.92} />
              <circle cx={cx + 30} cy={cy + 22} r={15} fill={i % 2 ? '#E8A13C' : '#7FB3D5'} opacity={0.92} />
            </g>
          ))}
          {/* katup */}
          <g transform={`translate(592 330) rotate(${Math.sin(f / 16) * 6})`}>
            <path d="M0 -78 L64 0 L0 78 Z" fill={TEAL} />
            <circle cx={4} cy={0} r={17} fill={GREEN} />
          </g>
          <path d="M560 330 L592 330 M656 330 L700 330" stroke={TEAL} strokeWidth={13} strokeLinecap="round" />
          {/* ruang reaksi: enzim di dinding */}
          <path d="M700 240 C800 200 902 262 906 372 C910 486 824 572 716 560 C648 552 622 470 630 386 C638 310 656 262 700 240 Z"
            fill="#F9E8D8" stroke={RED} strokeWidth={10} />
          {[[716, 292], [790, 248], [864, 300], [888, 400], [840, 500], [748, 534], [676, 470], [664, 356]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={19} fill="#C96F4A" opacity={0.55 + reveal * 0.45} />
          ))}
          <text x={335} y={640} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={44} fill={GREEN}>RUANG SIMPAN</text>
          <text x={335} y={696} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={34} fill={SAGE_D}>CAMPURAN BERSAMA</text>
          <text x={768} y={640} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={44} fill={RED}>RUANG REAKSI</text>
          <text x={768} y={696} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={34} fill={SAGE_D}>ENZIM DI DINDING</text>
          <text x={624} y={206} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={42} fill={TEAL}>KATUP</text>
          <text x={760} y={130} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={32} fill={SAGE_D} opacity={0.8}>PASANGANNYA</text>
        </svg>
        <div style={{position: 'absolute', left: 60, top: 736, width: 860, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 37, color: GREEN, lineHeight: 1.5, opacity: reveal}}>
          ±25% HIDROGEN PEROKSIDA · ±10% HIDROKUINON<br />±10% PELARUT ALKANA
        </div>
      </div>
      <Chip f={f} at={D * 0.62} x={450} y={1210} text="KATALASE + PEROKSIDASE" bg="#C96F4A" color={CREAM} size={42} />
      <Chip f={f} at={D * 0.80} x={490} y={1342} text="KATUP MEMISAHKAN CAMPURAN DARI ENZIM" bg={TEAL} color={CREAM} size={36} />
      <KejapAt x={820} y={1460} w={290} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 reaksi: otot menekan, tetesan lewat katup, membran menutup, semburan 10 m/detik
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const press = lin(f, D * 0.08, D * 0.30, 0, 1);
  const drop = lin(f, D * 0.30, D * 0.48, 0, 1);
  const react = lin(f, D * 0.48, D * 0.68, 0, 1);
  const jet = lin(f, D * 0.68, D * 0.86, 0, 1);
  const pulse = 1 + Math.sin(f / 5) * 0.10 * react;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={56} text="REAKSI DI DALAM PERUTNYA" size={60} />
      <div style={{position: 'absolute', left: 50, top: 220, width: 980, height: 900, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={900} style={{position: 'absolute', left: 0, top: 0}}>
          {/* ruang simpan ditekan otot */}
          <path d="M90 330 C90 220 210 150 340 158 C450 165 512 248 506 356 C500 472 422 556 302 562 C185 568 90 476 90 330 Z"
            fill="#F6D9A8" stroke={AMBER} strokeWidth={10} transform={`translate(${press * 22} 0) scale(${1 - press * 0.05} 1)`} />
          {[[200, 280], [300, 230], [380, 320], [240, 420], [360, 450]].map(([cx, cy], i) => (
            <circle key={i} cx={cx + press * 26} cy={cy} r={24} fill={i % 2 ? '#7FB3D5' : '#E8A13C'} opacity={0.92} />
          ))}
          {/* panah otot menekan */}
          <g opacity={press}>
            <path d="M96 130 L210 196" stroke={RED} strokeWidth={20} strokeLinecap="round" />
            <path d="M168 140 L218 202 L146 208 Z" fill={RED} />
            <text x={196} y={104} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={38} fill={RED}>OTOT MENEKAN</text>
          </g>
          {/* tetesan melewati katup */}
          <circle cx={506 + drop * 150} cy={356} r={27} fill="#E8A13C" opacity={drop > 0 && jet < 0.4 ? 1 : 0} />
          <g transform="translate(560 356)">
            <path d="M0 -72 L58 0 L0 72 Z" fill={TEAL} />
            <circle cx={4} cy={0} r={16} fill={GREEN} />
          </g>
          {/* ruang reaksi + membran fleksibel */}
          <g transform={`translate(770 380) scale(${pulse}) translate(-770 -380)`}>
            <path d="M652 268 C752 226 866 292 870 404 C874 516 786 600 682 588 C616 580 592 500 600 416 C608 342 620 292 652 268 Z"
              fill="#F9E8D8" stroke={RED} strokeWidth={10} />
          </g>
          {[[700, 320], [786, 282], [846, 348], [830, 486], [726, 540], [652, 452]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={18} fill="#C96F4A" opacity={0.9} />
          ))}
          {/* gelembung gas hasil reaksi */}
          {react > 0 && [[720, 420, 22], [786, 386, 30], [742, 478, 18], [812, 452, 15]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy - react * 60} r={r * react} fill="#FFF6DE" stroke={AMBER} strokeWidth={5} opacity={0.95} />
          ))}
          <text x={300} y={646} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={40} fill={GREEN}>RUANG SIMPAN</text>
          <text x={740} y={680} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={40} fill={RED}>RUANG REAKSI</text>
          <text x={560} y={250} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={38} fill={TEAL}>KATUP</text>
        </svg>
        <div style={{position: 'absolute', left: 40, top: 726, width: 900, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 38, color: GREEN, lineHeight: 1.5, opacity: react}}>
          BENZOKUINON MENGIRITASI + OKSIGEN<br />+ UAP AIR + PANAS
        </div>
      </div>
      {/* semburan keluar */}
      {jet > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} opacity={jet}>
          <path d="M920 640 L1080 576 L1080 720 Z" fill="#F3E2C2" opacity={0.8} />
          {[[962, 626, 20], [1006, 668, 26], [1044, 622, 18]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF6DE" opacity={0.95} />
          ))}
        </svg>
      )}
      <Chip f={f} at={D * 0.56} x={490} y={1206} text="MEMBRAN MENGEMBANG — KATUP MENUTUP" bg={TEAL} color={CREAM} size={36} />
      <Chip f={f} at={D * 0.78} x={470} y={1338} text="CAIRAN KELUAR 10 METER PER DETIK" bg={RED} color={CREAM} size={38} />
      <KejapAt x={820} y={1460} w={290} mood="takjub" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 Brachinus sinar-X: katup 368-735x/detik (diperlambat), jeda = lepas panas
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const count = Math.round(lin(f, D * 0.24, D * 0.58, 368, 735));
  const train = lin(f, D * 0.58, D * 0.88, 0, 1);
  const valve = Math.abs(Math.sin(f / 7));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={56} text="DIREKAM SINAR-X BERKECEPATAN TINGGI" size={52} />
      <div style={{position: 'absolute', left: 50, top: 210, width: 980, height: 760, background: '#22303E', borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.30)', overflow: 'hidden'}}>
        <svg width={980} height={760} style={{position: 'absolute', left: 0, top: 0}}>
          <ellipse cx={490} cy={330} rx={420} ry={215} fill="#33485E" opacity={0.85} />
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0, opacity: 0.92}}>
          <BombardierBeetleAsset x={110} y={120} w={720} legPhase={f / 10} spray={0.25 + valve * 0.75} />
        </div>
        {/* katup buka-tutup */}
        <svg width={980} height={760} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={700} cy={330} r={86} fill="none" stroke="#FFC93C" strokeWidth={9} strokeDasharray="30 22" opacity={0.9} />
          <g transform={`translate(700 330) rotate(${-38 + valve * 76})`}>
            <path d="M0 -56 L46 0 L0 56 Z" fill="#2E8C83" />
          </g>
          <text x={700} y={480} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={36} fill="#FFC93C">KATUP BUKA-TUTUP</text>
        </svg>
        <div style={{position: 'absolute', left: 44, top: 36, fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: CREAM}}>
          BRACHINUS ELONGATULUS
        </div>
        <div style={{position: 'absolute', right: 44, top: 30, background: RED, color: CREAM, fontFamily: 'Pop',
          fontWeight: 900, fontSize: 36, padding: '10px 26px', borderRadius: 999}}>DIPERLAMBAT</div>
        <div style={{position: 'absolute', left: 0, top: 612, width: 980, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 64, color: '#FFC93C', opacity: lin(f, D * 0.18, D * 0.30, 0, 1)}}>
          368–{count}× PER DETIK
        </div>
      </div>
      {/* kereta denyut dengan jeda */}
      <div style={{position: 'absolute', left: 80, top: 1040, width: 920, background: CREAM, borderRadius: 36,
        padding: '30px 42px', boxShadow: '0 16px 40px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.52, D * 0.62, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>
          <span>DENYUT</span><span style={{color: TEAL}}>JEDA = LEPAS PANAS</span>
        </div>
        <svg width={836} height={130} style={{marginTop: 14}}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const x = 30 + i * 104;
            const on = train * 8 > i;
            return (
              <g key={i} opacity={on ? 1 : 0.18}>
                <path d={`M${x} 110 L${x + 26} 26 L${x + 52} 110`} fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" />
                {i < 7 && (
                  <path d={`M${x + 66} 96 C${x + 78} 74 ${x + 66} 56 ${x + 80} 34`} fill="none" stroke={TEAL}
                    strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <Chip f={f} at={D * 0.72} x={450} y={1406} text="SEMPROTAN TIDAK MENGALIR TERUS" bg={AMBER} size={42} />
      <KejapAt x={820} y={1480} w={290} mood="mikir" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 perlindungan struktural + bookend 100°C + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const back = lin(f, D * 0.30, D * 0.62, 0, 1);
  const spray = 0.3 + 0.7 * Math.abs(Math.sin(f / 8));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1560} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={56} text="PERLINDUNGANNYA STRUKTURAL" size={58} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 22) * 12}px, 0)`}}>
        <BombardierBeetleAsset x={70} y={250} w={740} legPhase={f / 8} spray={spray} />
      </div>
      <Ant x={620 + back * 130} y={520 + back * 60} w={330} shake={Math.sin(f * 2.0) * 6} />
      <Chip f={f} at={D * 0.16} x={420} y={760} text="DINDING KAKU MENAHAN TEKANAN" size={40} />
      <Chip f={f} at={D * 0.34} x={420} y={892} text="CAMPURAN DIPISAH DARI ENZIM" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.52} x={420} y={1024} text="REAKSI BERDENYUT RATUSAN KALI" bg={AMBER} size={40} />
      <Chip f={f} at={D * 0.70} x={450} y={1186} text="SEMPROTAN BISA MENCAPAI ±100°C" bg={RED} color={CREAM} size={44} />
      <Chip f={f} at={D * 0.84} x={480} y={1318} text="PENYERANG MUNDUR, TUBUH TIDAK PECAH" size={38} />
      <KejapAt x={824} y={1400} w={290} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1706, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.66, D * 0.80, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Arndt dkk. 2015 (Science) · Eisner &amp; Aneshansley 1999 (PNAS) · Vogel dkk. 2025
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.40), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.58), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.40), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.60), file: 'sfx/pop.wav', vol: 0.95},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.80), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.36), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.72), file: 'sfx/ding.wav', vol: 0.95},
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
