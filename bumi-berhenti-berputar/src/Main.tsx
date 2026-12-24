import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, GlobeAsset, SpeedoAsset, IndonesiaMapAsset, EarthCoreAsset, SunAsset, MoonAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C0392B', TEAL = '#2E8C83', SEA = '#2A7B96', SKY = '#BFE3EC', NIGHT = '#14202E';
const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {...clampO, easing: Easing.inOut(Easing.cubic)});
const spr = (f: number, delay = 0, damping = 11, stiffness = 170) =>
  spring({frame: Math.max(0, f - delay), fps: FPS, config: {damping, stiffness, mass: 0.7}});
const mix = (c1: string, c2: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
};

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

// panah ke timur (kanan)
const Arrow: React.FC<{x: number; y: number; len: number; color?: string; wdt?: number; opacity?: number}> =
({x, y, len, color = AMBER, wdt = 22, opacity = 1}) => (
  <g opacity={opacity}>
    <line x1={x} y1={y} x2={x + len} y2={y} stroke={color} strokeWidth={wdt} strokeLinecap="round" />
    <path d={`M${x + len + wdt * 1.5} ${y} L${x + len - wdt * 0.4} ${y - wdt * 1.15} L${x + len - wdt * 0.4} ${y + wdt * 1.15} Z`} fill={color} />
  </g>
);

// S1 hook: Bumi + garis khatulistiwa + Indonesia + speedometer 1.670 (frame 0 objek)
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const needle = lin(f, 4, D * 0.42, 0.06, 0.94);
  const spin = lin(f, 0, D, 0, 26);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={1180} fill={SKY} />
        <rect x={0} y={0} width={W} height={1180} fill={BEIGE} opacity={0.35} />
        {/* garis kecepatan tanah ke timur */}
        {[300, 420, 900, 1010].map((y, i) => (
          <line key={i} x1={-60 + ((f * 14 + i * 260) % 1240)} y1={y} x2={120 + ((f * 14 + i * 260) % 1240)} y2={y}
            stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.75} />
        ))}
      </svg>
      <Title f={f} at={-10} y={66} text="1.670 KM/JAM?!" size={104} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${Math.sin(spin / 8) * 1.6}deg)`, transformOrigin: '540px 640px'}}>
        <GlobeAsset x={150} y={250} w={780} />
      </div>
      {/* garis khatulistiwa + peta Indonesia di atasnya */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={540} cy={640} rx={392} ry={104} fill="none" stroke={AMBER} strokeWidth={10}
          strokeDasharray="34 22" strokeDashoffset={-f * 3.2} />
      </svg>
      <IndonesiaMapAsset x={235} y={520} w={610} land="#F2B33D" />
      <Chip f={f} at={D * 0.16} x={540} y={1108} text="TANAH DI DEKAT KHATULISTIWA" size={42} />
      <SpeedoAsset x={96} y={1230} w={430} value={needle} />
      <div style={{position: 'absolute', left: 560, top: 1310, width: 470, fontFamily: 'Pop', fontWeight: 900,
        fontSize: 92, color: GREEN, lineHeight: 1.05}}>
        ±1.670
        <div style={{fontSize: 44, color: SAGE_D}}>km per jam</div>
      </div>
      <Chip f={f} at={D * 0.66} x={460} y={1720} text="TAPI KAMU TIDAK MERASAKANNYA" bg={AMBER} size={44} />
      <KejapAt x={862} y={1400} w={300} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 tanah Indonesia: berhenti mendadak vs melambat perlahan
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const stop = lin(f, D * 0.30, D * 0.40, 0, 1); // momen hentakan
  const lean = stop * 7;
  const dust = lin(f, D * 0.40, D * 0.62, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={1250} fill={SKY} />
        <rect x={0} y={0} width={W} height={1250} fill={BEIGE} opacity={0.35} />
        {/* bintang jauh tetap */}
        {[[120, 240], [300, 170], [760, 200], [950, 300], [880, 130]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 20} L${x + 6} ${y - 6} L${x + 20} ${y} L${x + 6} ${y + 6} L${x} ${y + 20} L${x - 6} ${y + 6} L${x - 20} ${y} L${x - 6} ${y - 6} Z`}
            fill="#FFFFFF" opacity={0.9} />
        ))}
        {/* tanah */}
        <rect x={0} y={1250} width={W} height={670} fill="#7A9B5A" />
        <rect x={0} y={1250} width={W} height={46} fill="#5E7D43" />
        {/* retakan tanah sesudah hentakan */}
        <g opacity={stop} stroke="#4A3A28" strokeWidth={9} strokeLinecap="round" fill="none">
          <path d="M180 1420 L300 1480 L270 1560 L390 1620" />
          <path d="M700 1400 L640 1490 L760 1560 L710 1660" />
        </g>
        {/* debu */}
        {[240, 520, 820].map((x, i) => (
          <circle key={i} cx={x + dust * 130} cy={1230 - dust * 70} r={44 + dust * 66} fill="#E8DCC2" opacity={0.55 * (1 - dust * 0.55) * stop} />
        ))}
      </svg>
      <SunAsset x={872} y={300} d={160} />
      <Title f={f} at={8} y={64} text="KAMU BERDIRI DI INDONESIA…" size={62} />
      <IndonesiaMapAsset x={150} y={430} w={780} equator />
      {/* rumah miring + pohon condong sesudah hentakan (bukan utuh normal) */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`rotate(${lean} 300 1250)`}>
          <rect x={205} y={1030} width={190} height={220} fill="#F2E3C2" />
          <path d="M185 1035 L300 930 L415 1035 Z" fill="#B4552D" />
          <rect x={272} y={1130} width={56} height={120} fill="#6B4A2F" />
          <rect x={222} y={1070} width={44} height={44} fill={SKY} />
          <path d="M330 1070 L362 1114 M362 1070 L330 1114" stroke={GREEN} strokeWidth={6} opacity={stop} />
        </g>
        <g transform={`rotate(${lean * 1.7} 790 1250)`}>
          <rect x={776} y={980} width={28} height={270} rx={12} fill="#6B4A2F" />
          <circle cx={790} cy={920} r={105} fill="#3E7D52" />
          <circle cx={712} cy={980} r={68} fill="#4C9263" />
          <circle cx={868} cy={975} r={62} fill="#35704A" />
        </g>
        {/* orang berdiri, terhentak condong ke timur */}
        <g transform={`rotate(${lean * 2.1} 545 1250)`}>
          <circle cx={545} cy={1015} r={40} fill="#E8B48C" />
          <path d="M545 1055 L545 1170" stroke={GREEN} strokeWidth={34} strokeLinecap="round" />
          <path d="M545 1095 L478 1145 M545 1095 L622 1052" stroke={GREEN} strokeWidth={24} strokeLinecap="round" />
          <path d="M545 1170 L498 1250 M545 1170 L596 1250" stroke="#33475B" strokeWidth={27} strokeLinecap="round" />
        </g>
        {/* panah rotasi yang putus saat berhenti */}
        <g opacity={1 - stop * 0.85}>
          <Arrow x={120} y={860} len={300 - stop * 190} wdt={26} />
        </g>
        {stop > 0.5 && <g stroke={RED} strokeWidth={22} strokeLinecap="round">
          <line x1={478} y1={800} x2={562} y2={884} /><line x1={562} y1={800} x2={478} y2={884} />
        </g>}
      </svg>
      <Chip f={f} at={D * 0.34} x={540} y={1360} text="TANAH BERHENTI MENDADAK" bg={RED} color={CREAM} size={46} />
      <Chip f={f} at={D * 0.55} x={540} y={1492} text="ANDAIAN MUSTAHIL" size={42} />
      <Chip f={f} at={D * 0.78} x={540} y={1624} text="MELAMBAT PERLAHAN = BEDA TOTAL" bg={TEAL} color={CREAM} size={41} />
      <KejapAt x={-115} y={1695} w={285} mood="skeptis" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 inersia: udara/laut/benda lepas terus ke timur, tidak seragam, kutub ~nol
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const go = lin(f, D * 0.12, D * 0.55, 0, 1);
  const rows = [
    {label: 'UDARA', y: 430, color: '#7FC4E8', len: 430},
    {label: 'LAUT', y: 640, color: SEA, len: 380},
    {label: 'BENDA LEPAS', y: 850, color: AMBER, len: 330},
  ];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={64} text="YANG LEPAS TERUS KE TIMUR" size={64} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {rows.map((r, i) => (
          <g key={i}>
            <rect x={70} y={r.y - 78} width={940} height={156} rx={36} fill={CREAM} />
            {/* awan / gelombang / kotak lepas */}
            {i === 0 && <g fill="#FFFFFF" stroke="#B9D6E2" strokeWidth={6}>
              <ellipse cx={215 + go * 90} cy={r.y + 8} rx={86} ry={42} />
              <ellipse cx={270 + go * 90} cy={r.y - 22} rx={58} ry={38} />
            </g>}
            {i === 1 && <path d={`M130 ${r.y + 18} C190 ${r.y - 30} 250 ${r.y + 52} 310 ${r.y + 6} C350 ${r.y - 22} 390 ${r.y + 30} 430 ${r.y + 4}`}
              fill="none" stroke={SEA} strokeWidth={20} strokeLinecap="round" transform={`translate(${go * 70} 0)`} />}
            {i === 2 && <g transform={`translate(${go * 110} 0) rotate(${go * 14} 250 ${r.y})`}>
              <rect x={195} y={r.y - 52} width={104} height={104} rx={14} fill="#C8A06B" />
              <path d={`M195 ${r.y} L299 ${r.y} M247 ${r.y - 52} L247 ${r.y + 52}`} stroke="#8A6A3F" strokeWidth={9} />
            </g>}
            <Arrow x={470} y={r.y} len={r.len * (0.25 + go * 0.75)} color={r.color} wdt={30} />
          </g>
        ))}
        {/* tanah berhenti */}
        <rect x={70} y={1030} width={940} height={120} rx={30} fill="#7A9B5A" />
        <g stroke={RED} strokeWidth={20} strokeLinecap="round">
          <line x1={905} y1={1052} x2={965} y2={1112} /><line x1={965} y1={1052} x2={905} y2={1112} />
        </g>
      </svg>
      {rows.map((r, i) => (
        <div key={i} style={{position: 'absolute', left: 110, top: r.y - 118, fontFamily: 'Pop', fontWeight: 900,
          fontSize: 36, color: GREEN, letterSpacing: 2}}>{r.label}</div>
      ))}
      <div style={{position: 'absolute', left: 110, top: 1062, fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: CREAM}}>
        TANAH: BERHENTI
      </div>
      <Chip f={f} at={D * 0.50} x={540} y={1230} text="LEPAS = MELAJU · TERIKAT = TERHENTAK" size={40} />
      {/* skala lintang */}
      <div style={{position: 'absolute', left: 90, top: 1350, width: 900, background: CREAM, borderRadius: 36,
        padding: '30px 40px', boxShadow: '0 16px 40px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.66, D * 0.76, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>
          <span>KHATULISTIWA</span><span style={{color: RED}}>PALING KENCANG</span>
        </div>
        <div style={{height: 44, borderRadius: 999, margin: '16px 0',
          background: `linear-gradient(90deg, ${RED}, ${AMBER} 55%, #D8E4EC)`}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>
          <span>±1.670 KM/JAM</span><span>KUTUB ≈ 0</span>
        </div>
      </div>
      <Chip f={f} at={D * 0.86} x={540} y={1690} text="TIDAK SEMUA TERLEMPAR SERAGAM" bg={AMBER} size={42} />
      <KejapAt x={838} y={1715} w={270} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 udara > kecepatan suara lalu mereda; laut menumpuk di timur
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const fadeWind = lin(f, D * 0.30, D * 0.58, 1, 0.38);
  const pile = lin(f, D * 0.62, D * 0.88, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={64} text="SELISIH AWALNYA MELEBIHI SUARA" size={58} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={210} width={W} height={620} fill={SKY} />
        <rect x={0} y={210} width={W} height={620} fill={BEIGE} opacity={0.3} />
        {/* garis angin kencang -> mereda */}
        {[330, 450, 570, 690].map((y, i) => {
          const x0 = -260 + ((f * (16 - i * 2) + i * 340) % 1500);
          return <line key={i} x1={x0} y1={y} x2={x0 + 300 * fadeWind + 60} y2={y}
            stroke="#FFFFFF" strokeWidth={20 - i * 2} strokeLinecap="round" opacity={0.45 + fadeWind * 0.55} />;
        })}
        {/* pohon condong kena angin */}
        <g transform={`rotate(${4 + fadeWind * 13} 180 830)`}>
          <rect x={166} y={560} width={28} height={270} rx={12} fill="#6B4A2F" />
          <circle cx={180} cy={505} r={100} fill="#3E7D52" />
          <circle cx={105} cy={560} r={62} fill="#4C9263" />
          <circle cx={258} cy={558} r={58} fill="#35704A" />
        </g>
        <rect x={0} y={830} width={W} height={54} fill="#7A9B5A" />
        {/* cekungan laut: air menumpuk sisi timur (kanan) */}
        <path d="M60 1180 L1020 1180 L1020 1560 L60 1560 Z" fill="#E8DCC2" />
        <path d={`M60 ${1330 - pile * 30} C340 ${1300 - pile * 60} 640 ${1240 - pile * 150} 900 ${1160 - pile * 60} L1020 1140 L1020 1560 L60 1560 Z`}
          fill={SEA} opacity={0.92} />
        {/* pantai timur terendam sebagian, bukan banjir permanen */}
        <path d="M880 1560 L1020 1560 L1020 1140 Q950 1200 920 1330 Q895 1450 880 1560 Z" fill="#C8A06B" />
        <g opacity={pile}>
          <Arrow x={300} y={1420} len={330} color="#A8D8E4" wdt={26} />
          <Arrow x={360} y={1500} len={270} color="#A8D8E4" wdt={22} />
        </g>
      </svg>
      <Chip f={f} at={D * 0.14} x={540} y={920} text="UDARA AWALNYA LEBIH CEPAT DARI SUARA" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.42} x={540} y={1032} text="BUKAN ANGIN SUPERSONIK SELAMANYA" size={40} />
      <div style={{position: 'absolute', left: 72, top: 1126, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: SAGE_D, letterSpacing: 2}}>
        BARAT
      </div>
      <div style={{position: 'absolute', right: 185, top: 1126, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: RED, letterSpacing: 2}}>
        TIMUR
      </div>
      <Chip f={f} at={D * 0.80} x={540} y={1650} text="LAUT MENUMPUK DI SISI TIMUR" bg={SEA} color={CREAM} size={43} />
      <Chip f={f} at={D * 0.90} x={540} y={1772} text="MENGHANTAM PANTAI MENGHADAP BARAT" size={38} />
      <KejapAt x={-130} y={1420} w={310} mood="takjub" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 orbit setahun: siang/malam berbulan-bulan
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const ang = lin(f, 0, D, -90, 200) * Math.PI / 180;
  const ex = 540 + Math.cos(ang) * 370, ey = 700 + Math.sin(ang) * 370;
  const night = lin(f, D * 0.55, D * 0.75, 0, 1);
  return (
    <AbsoluteFill style={{background: mix('#F7E8C8', NIGHT, night * 0.85)}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {night > 0.2 && [[140, 300], [320, 200], [820, 240], [960, 420], [200, 520], [920, 900], [150, 1000]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7} fill="#FFFFFF" opacity={night} />
        ))}
        <circle cx={540} cy={700} r={370} fill="none" stroke={AMBER} strokeWidth={8} strokeDasharray="26 20"
          strokeDashoffset={-f * 1.6} opacity={0.85} />
        {/* penanda bulan-bulan di orbit */}
        {['JAN', 'APR', 'JUL', 'OKT'].map((m, i) => {
          const a = (-90 + i * 90) * Math.PI / 180;
          return <g key={m}>
            <circle cx={540 + Math.cos(a) * 370} cy={700 + Math.sin(a) * 370} r={17} fill={CREAM} stroke={AMBER} strokeWidth={6} />
          </g>;
        })}
      </svg>
      {['JAN', 'APR', 'JUL', 'OKT'].map((m, i) => {
        const a = (-90 + i * 90) * Math.PI / 180;
        return <div key={m} style={{position: 'absolute', left: 540 + Math.cos(a) * 370 - 60, top: 700 + Math.sin(a) * 370 + 26,
          width: 120, textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 34,
          color: mix(GREEN, CREAM, night)}}>{m}</div>;
      })}
      <SunAsset x={420} y={580} d={240} />
      <div style={{position: 'absolute', left: 0, top: 0}}>
        <GlobeAsset x={ex - 105} y={ey - 105} w={210} />
        {/* sisi malam Bumi menghadap menjauhi Matahari */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M${ex} ${ey - 105} A105 105 0 0 1 ${ex} ${ey + 105} Z`} fill={NIGHT} opacity={0.55}
            transform={`rotate(${Math.atan2(ey - 700, ex - 540) * 180 / Math.PI - 90} ${ex} ${ey})`} />
        </svg>
      </div>
      <Title f={f} at={8} y={64} text="ORBITNYA TETAP SETAHUN" color={mix(GREEN, CREAM, night)} size={66} />
      <Chip f={f} at={D * 0.30} x={540} y={1210} text="MATAHARI TAMPAK MENGELILINGI LANGIT" size={40} />
      <Chip f={f} at={D * 0.52} x={540} y={1332} text="SEKALI SETAHUN" bg={AMBER} size={46} />
      <div style={{position: 'absolute', left: 90, top: 1440, width: 900, display: 'flex', gap: 32,
        opacity: lin(f, D * 0.68, D * 0.8, 0, 1)}}>
        <div style={{flex: 1, background: '#F6C453', borderRadius: 34, padding: '28px 20px', textAlign: 'center',
          boxShadow: '0 16px 40px rgba(31,42,36,0.3)'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 48, color: GREEN}}>SIANG</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>BERBULAN-BULAN</div>
        </div>
        <div style={{flex: 1, background: NIGHT, borderRadius: 34, padding: '28px 20px', textAlign: 'center',
          boxShadow: '0 16px 40px rgba(31,42,36,0.3)'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 48, color: CREAM}}>MALAM</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: CREAM}}>BERBULAN-BULAN</div>
        </div>
      </div>
      <MoonAsset x={888} y={150} d={130} glow opacity={night} />
      <KejapAt x={-120} y={1520} w={330} mood="mikir" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 inti + medan magnet belum divonis mati + bookend 1.670 + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const field = lin(f, D * 0.16, D * 0.45, 0, 1);
  const needle = lin(f, D * 0.62, D * 0.82, 0.94, 0.02);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={6} y={60} text="MEDAN MAGNETNYA?" size={72} />
      {/* garis medan magnet putus-putus + tanda tanya: belum vonis */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={540} cy={620} rx={330 + i * 78} ry={430 + i * 62} fill="none"
            stroke={TEAL} strokeWidth={9} strokeDasharray="30 24" strokeDashoffset={-f * (1.4 + i * 0.4)}
            opacity={field * (0.85 - i * 0.22)} />
        ))}
      </svg>
      <EarthCoreAsset x={240} y={320} d={600} flow={(f % 90) / 90} />
      <div style={{position: 'absolute', left: 806, top: 330, fontFamily: 'Pop', fontWeight: 900, fontSize: 150,
        color: AMBER, opacity: field, transform: `scale(${spr(f, D * 0.34, 9, 160)})`}}>?</div>
      <Chip f={f} at={D * 0.24} x={540} y={1010} text="DIJAGA BESI CAIR DI INTI LUAR" size={42} />
      <Chip f={f} at={D * 0.44} x={540} y={1132} text="BELUM BISA DIVONIS MATI" bg={AMBER} size={46} />
      <SpeedoAsset x={110} y={1260} w={360} value={needle} />
      <div style={{position: 'absolute', left: 520, top: 1300, width: 500, fontFamily: 'Pop', fontWeight: 900,
        fontSize: 54, color: GREEN, lineHeight: 1.18, opacity: lin(f, D * 0.60, D * 0.72, 0, 1)}}>
        BAHAYANYA KEHILANGAN <span style={{color: RED}}>1.670 KM/JAM</span> SEKETIKA
      </div>
      <KejapAt x={820} y={1540} w={300} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1790, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 32, color: SAGE_D, opacity: lin(f, D * 0.74, D * 0.86, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: NASA · perhitungan sendiri
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.42), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.36), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.50), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.80), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.68), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.66), file: 'sfx/ding.wav', vol: 0.95},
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
