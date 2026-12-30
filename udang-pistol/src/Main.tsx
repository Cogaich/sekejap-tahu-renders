import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, SnappingShrimpAsset, ShrimpAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const SEA = '#1B7F8E', SEA_D = '#0E4A5E', SEA_L = '#BFE9F2', SAND = '#F2DFA7', RED = '#B03A2E', TEAL = '#2E8C83', HOT = '#E85D26';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(14,74,94,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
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

// bawah air terang: sinar permukaan, pasir, karang, gelembung naik
const Sea: React.FC<{f: number; dark?: boolean}> = ({f, dark = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id={dark ? 'seaD' : 'seaL'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dark ? '#0A2E42' : '#A8E0EC'} />
        <stop offset="0.55" stopColor={dark ? '#071E2E' : '#D8F2F4'} />
        <stop offset="1" stopColor={dark ? '#04141F' : '#FDF3D8'} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill={`url(#${dark ? 'seaD' : 'seaL'})`} />
    {!dark && [120, 380, 660, 920].map((x, i) => (
      <path key={i} d={`M${x} 0 L${x + 130} 0 L${x + 40} 980 L${x - 90} 980 Z`} fill="#FFFFFF" opacity={0.16 + 0.04 * Math.sin(f / 36 + i)} />
    ))}
    {Array.from({length: 22}).map((_, i) => {
      const x = ((i * 197) % 1080) + Math.sin(f / 28 + i) * 14;
      const y = 1500 - ((i * 173 + f * (1.6 + (i % 4) * 0.5)) % 1450);
      return <circle key={i} cx={x} cy={y} r={5 + (i % 3) * 3.4} fill="none" stroke={dark ? '#7FB6C9' : '#FFFFFF'} strokeWidth={3} opacity={0.75} />;
    })}
    <path d="M0 1560 C280 1500 620 1586 860 1530 C960 1508 1030 1526 1080 1544 L1080 1920 L0 1920 Z" fill={dark ? '#12303F' : SAND} />
    <path d="M0 1700 C340 1640 760 1720 1080 1660 L1080 1920 L0 1920 Z" fill={dark ? '#0B2531' : '#E8CF92'} />
  </svg>
);

// gelembung runtuh: cincin tekanan + kilatan bintang di titik runtuh
const Collapse: React.FC<{cx: number; cy: number; p: number; flash?: number}> = ({cx, cy, p, flash = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {[0, 1, 2].map((i) => {
      const r = 34 + ((p * 190 + i * 64) % 192);
      return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={SEA} strokeWidth={9}
        opacity={Math.max(0, 0.85 - r / 260)} />;
    })}
    <circle cx={cx} cy={cy} r={40 - p * 22} fill="#EAF9FC" stroke={SEA} strokeWidth={8} />
    {flash > 0 && (
      <g opacity={flash}>
        <path d={`M${cx} ${cy - 150} L${cx + 30} ${cy - 34} L${cx + 150} ${cy} L${cx + 30} ${cy + 34} L${cx} ${cy + 150} L${cx - 30} ${cy + 34} L${cx - 150} ${cy} L${cx - 30} ${cy - 34} Z`}
          fill="#FFE9A8" stroke={AMBER} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={cx} cy={cy} r={42} fill="#FFF6DE" />
      </g>
    )}
  </svg>
);

// termometer vertikal dengan isian panas
const Thermo: React.FC<{x: number; y: number; h: number; fill: number}> = ({x, y, h, fill}) => (
  <svg width={130} height={h + 90} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={38} y={6} width={54} height={h} rx={27} fill="#EFE3C8" stroke={GREEN} strokeWidth={7} />
    <rect x={47} y={6 + h * (1 - fill)} width={36} height={h * fill} rx={18} fill={HOT} />
    <circle cx={65} cy={h + 34} r={46} fill={HOT} stroke={GREEN} strokeWidth={7} />
    {[0.25, 0.5, 0.75].map((t, i) => (
      <path key={i} d={`M92 ${6 + h * t} L122 ${6 + h * t}`} stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
    ))}
  </svg>
);

// S1 hook: Alpheus capit besar + gelembung runtuh + termometer 5.000 K frame 0
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const snap = lin(f, D * 0.16, D * 0.30, 0, 1);
  const collapse = lin(f, D * 0.30, D * 0.52, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sea f={f} />
      <Title f={f} at={-10} y={44} text="5.000 KELVIN?!" size={104} />
      <Chip f={f} at={D * 0.10} x={540} y={232} text="BATAS BAWAH · TITIK RUNTUH GELEMBUNG" bg={HOT} color={CREAM} size={38} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 30) * 8}px, ${Math.sin(f / 24) * 10}px)`}}>
        <SnappingShrimpAsset x={6} y={420} w={830} snap={snap} legPhase={f / 12} />
      </div>
      <Collapse cx={918} cy={688} p={collapse} flash={lin(f, D * 0.44, D * 0.58, 0, 1) * (1 - lin(f, D * 0.78, D * 0.94, 0, 1) * 0.55)} />
      <Chip f={f} at={D * 0.34} x={400} y={1006} text="ALPHEUS HETEROCHAELIS" bg={SEA_D} color={CREAM} size={40} />
      {/* kartu termometer */}
      <div style={{position: 'absolute', left: 56, top: 1136, width: 452, height: 452, background: CREAM,
        borderRadius: 40, boxShadow: '0 16px 40px rgba(14,74,94,0.28)'}}>
        <Thermo x={36} y={34} h={300} fill={lin(f, D * 0.36, D * 0.62, 0.12, 0.94)} />
        <div style={{position: 'absolute', left: 176, top: 84, fontFamily: 'Pop', fontWeight: 900, color: HOT, lineHeight: 1.05}}>
          <div style={{fontSize: 84}}>5.000</div>
          <div style={{fontSize: 58}}>KELVIN</div>
          <div style={{fontSize: 36, color: SAGE_D, marginTop: 12}}>SESAAT</div>
        </div>
      </div>
      <Chip f={f} at={D * 0.62} x={782} y={1216} text="BUKAN SUHU TUBUH" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.76} x={782} y={1350} text="BUKAN SUHU AIR SEKITARNYA" bg={SEA} color={CREAM} size={36} />
      <Chip f={f} at={D * 0.88} x={440} y={1652} text="BUKAN SUHU UDANGNYA" bg={AMBER} size={46} />
      <KejapAt x={806} y={1490} w={272} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 kamu mangsa kecil: bukan pukulan mantis, jet air 25 m/detik
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const snap = lin(f, D * 0.52, D * 0.64, 0, 1);
  const jet = lin(f, D * 0.60, D * 0.80, 0, 1);
  const preyShake = jet > 0.7 ? Math.sin(f * 1.7) * 7 : 0;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sea f={f} />
      <Title f={f} at={8} y={52} text="KAMU MANGSA KECILNYA" size={62} />
      <Chip f={f} at={D * 0.16} x={450} y={250} text="DI DEPAN CAPIT BESAR ITU" bg={SEA_D} color={CREAM} size={40} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(0px, ${Math.sin(f / 24) * 10}px)`}}>
        <SnappingShrimpAsset x={-70} y={470} w={760} snap={snap} legPhase={f / 12} />
      </div>
      {/* mangsa kecil di kanan */}
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${preyShake}px, ${Math.sin(f / 18) * 12}px)`}}>
        <ShrimpAsset x={806} y={700} w={230} flip wiggle={f / 6} />
      </div>
      {/* jet air dari capit ke mangsa */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M660 ${712 + i * 34} L${660 + jet * 170} ${700 + i * 40}`} stroke={SEA}
            strokeWidth={17 - i * 3} strokeLinecap="round" opacity={jet * 0.95} strokeDasharray="34 26"
            strokeDashoffset={-f * 7} />
        ))}
      </svg>
      <Chip f={f} at={D * 0.34} x={450} y={1016} text="BUKAN PUKULAN SEPERTI UDANG MANTIS" bg={RED} color={CREAM} size={38} />
      <Chip f={f} at={D * 0.48} x={450} y={1150} text="CAPIT BESAR MENUTUP SANGAT CEPAT" size={40} />
      {/* kartu kecepatan jet */}
      <div style={{position: 'absolute', left: 60, top: 1300, width: 700, background: CREAM, borderRadius: 40,
        padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(14,74,94,0.25)',
        opacity: lin(f, D * 0.66, D * 0.78, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>JET AIR KE ARAHMU</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 76, color: SEA, lineHeight: 1.15}}>
          ±25 <span style={{fontSize: 44}}>METER/DETIK</span>
        </div>
      </div>
      <KejapAt x={812} y={1420} w={272} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 gelembung kavitasi memanjang, jari-jari ekuivalen 3,5 mm, lalu runtuh
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const grow = lin(f, D * 0.18, D * 0.48, 0, 1);
  const collapse = lin(f, D * 0.78, D * 0.99, 0, 1);
  const rx = 120 + grow * 300 - collapse * 290;
  const ry = 66 + grow * 96 - collapse * 100;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={52} text="GELEMBUNG KAVITASI" size={66} />
      <Chip f={f} at={D * 0.12} x={450} y={238} text="JET CEPAT MENURUNKAN TEKANAN" bg={SEA} color={CREAM} size={40} />
      {/* panel diagram gelembung memanjang searah jet */}
      <div style={{position: 'absolute', left: 50, top: 372, width: 980, height: 640, background: '#DFF4F8',
        borderRadius: 44, boxShadow: '0 18px 44px rgba(14,74,94,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={640} style={{position: 'absolute', left: 0, top: 0}}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M40 ${270 + i * 52} L300 ${270 + i * 52}`} stroke="#FFFFFF" strokeWidth={16 - i * 3}
              strokeLinecap="round" strokeDasharray="36 28" strokeDashoffset={-f * 7} opacity={0.95} />
          ))}
          <text x={150} y={190} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={38} fill={SEA_D}>JET →</text>
          <ellipse cx={600} cy={322} rx={Math.max(26, rx)} ry={Math.max(18, ry)} fill="#F4FCFE" stroke={SEA} strokeWidth={10} />
          <ellipse cx={600 - rx * 0.34} cy={322 - ry * 0.38} rx={rx * 0.3} ry={ry * 0.3} fill="#FFFFFF" opacity={0.9} />
          {/* panah tekanan air menekan dari segala arah saat runtuh */}
          {collapse > 0.05 && [[600, 84, 600, 170], [600, 560, 600, 474], [252, 322, 338, 322], [948, 322, 862, 322]].map(([x1, y1, x2, y2], i) => (
            <g key={i} opacity={collapse} stroke={RED} strokeWidth={14} strokeLinecap="round">
              <path d={`M${x1} ${y1} L${x2} ${y2}`} />
            </g>
          ))}
          <text x={490} y={596} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={36} fill={SEA_D}
            opacity={lin(f, D * 0.40, D * 0.52, 0, 1)}>MEMANJANG SEARAH JET</text>
        </svg>
      </div>
      {/* label ukuran */}
      <div style={{position: 'absolute', left: 60, top: 1070, width: 960, background: CREAM, borderRadius: 40,
        padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(14,74,94,0.22)',
        opacity: lin(f, D * 0.48, D * 0.60, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, lineHeight: 1.32}}>
          RATA-RATA JARI-JARI EKUIVALEN MAKSIMUM
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 80, color: SEA, lineHeight: 1.15}}>3,5 MM</div>
      </div>
      <Chip f={f} at={D * 0.76} x={440} y={1436} text="TEKANAN AIR MENEKANNYA" bg={AMBER} size={42} />
      <Chip f={f} at={D * 0.88} x={440} y={1570} text="SAMPAI RUNTUH" bg={RED} color={CREAM} size={48} />
      <KejapAt x={812} y={1400} w={272} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 kamera 40.500 fps + hidrofon: letupan saat runtuh, bukan capit beradu
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const steps: [string, number][] = [['1 · CAPIT TERTUTUP', D * 0.30], ['2 · GELEMBUNG RUNTUH', D * 0.52], ['3 · LETUPAN', D * 0.68]];
  const wave = lin(f, D * 0.66, D * 0.86, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sea f={f} />
      <Title f={f} at={8} y={52} text="LETUPANNYA SAAT GELEMBUNG RUNTUH" size={54} />
      {/* kartu instrumen */}
      <div style={{position: 'absolute', left: 60, top: 238, width: 960, background: CREAM, borderRadius: 40,
        padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(14,74,94,0.25)',
        opacity: lin(f, D * 0.08, D * 0.20, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.35}}>
          KAMERA HINGGA <span style={{color: SEA}}>40.500 FRAME/DETIK</span>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.35,
          opacity: lin(f, D * 0.18, D * 0.30, 0, 1)}}>
          + HIDROFON <span style={{color: SAGE_D, fontSize: 34}}>(MIKROFON BAWAH AIR)</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(0px, ${Math.sin(f / 24) * 10}px)`}}>
        <SnappingShrimpAsset x={30} y={560} w={720} snap={lin(f, D * 0.24, D * 0.38, 0, 1)} legPhase={f / 12} />
      </div>
      <Collapse cx={868} cy={806} p={lin(f, D * 0.46, D * 0.70, 0, 1)} flash={lin(f, D * 0.64, D * 0.76, 0, 1) * 0.9} />
      <Chip f={f} at={D * 0.40} x={450} y={1036} text="BUKAN SAAT PERMUKAAN CAPIT BERADU" bg={RED} color={CREAM} size={38} />
      {/* urutan kejadian */}
      <div style={{position: 'absolute', left: 60, top: 1170, width: 760, display: 'flex', flexWrap: 'wrap', gap: 18}}>
        {steps.map(([label, at], i) => (
          <div key={i} style={{background: i === 2 ? HOT : CREAM, color: i === 2 ? CREAM : GREEN,
            fontFamily: 'Pop', fontWeight: 900, fontSize: 40, padding: '16px 28px', borderRadius: 999,
            boxShadow: '0 10px 26px rgba(14,74,94,0.30)', transform: `scale(${spr(f, at, 10, 190)})`}}>{label}</div>
        ))}
      </div>
      <Chip f={f} at={D * 0.80} x={440} y={1470} text="GELOMBANG TEKANANNYA" bg={SEA} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.90} x={470} y={1604} text="MANGSA KECIL DEKAT BISA PINGSAN ATAU MATI" bg={AMBER} size={33} />
      <div style={{opacity: wave}}>
        <ShrimpAsset x={836} y={1080} w={200} flip wiggle={f / 5} />
      </div>
      <KejapAt x={812} y={1400} w={272} mood="skeptis" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 eksperimen lain gelap total: kilatan <10 ns, sonoluminesensi, >4.700°C
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const flash = lin(f, D * 0.30, D * 0.42, 0, 1);
  return (
    <AbsoluteFill style={{background: '#04141F'}}>
      <Sea f={f} dark />
      <Title f={f} at={8} y={52} text="EKSPERIMEN LAIN: GELAP TOTAL" size={58} color={CREAM} />
      <Chip f={f} at={D * 0.12} x={450} y={238} text="DETEKTOR FOTON MENANGKAP KILATAN" bg={SEA_D} color={CREAM} size={40} />
      <div style={{opacity: 0.92}}>
        <SnappingShrimpAsset x={-30} y={470} w={720} snap={lin(f, D * 0.18, D * 0.30, 0, 1)} legPhase={f / 12} />
      </div>
      <Collapse cx={842} cy={726} p={lin(f, D * 0.26, D * 0.48, 0, 1)} flash={flash} />
      <Chip f={f} at={D * 0.36} x={500} y={996} text="BERTEPATAN DENGAN RUNTUHNYA GELEMBUNG" bg={AMBER} size={34} />
      <Chip f={f} at={D * 0.48} x={450} y={1130} text="KILATAN DIPERKUAT + DIPERLAMBAT" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.58} x={500} y={1264} text="ASLINYA DI BAWAH RESOLUSI 10 NANODETIK" size={34} />
      <Chip f={f} at={D * 0.68} x={450} y={1398} text="TAK TERDETEKSI MATA TELANJANG" size={40} />
      {/* kartu simpulan suhu */}
      <div style={{position: 'absolute', left: 60, top: 1520, width: 700, background: CREAM, borderRadius: 40,
        padding: '28px 44px 24px', boxShadow: '0 18px 44px rgba(0,0,0,0.45)',
        opacity: lin(f, D * 0.76, D * 0.88, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN, lineHeight: 1.32}}>
          MERUJUK SONOLUMINESENSI, DISIMPULKAN MINIMAL
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: HOT, lineHeight: 1.2}}>
          5.000 K <span style={{fontSize: 38, color: SEA_D}}>= LEBIH DARI 4.700°C</span>
        </div>
      </div>
      <KejapAt x={812} y={1440} w={272} mood="takjub" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bookend: simpulan cahaya, bukan termometer, batas bawah vs Matahari + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.34, D * 0.58, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sea f={f} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={52} text="5.000 KELVIN TADI" size={72} />
      <Title f={f} at={D * 0.10} y={158} text="BATAS BAWAH SIMPULAN DARI CAHAYA" size={52} color={HOT} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 30) * 8}px, ${Math.sin(f / 24) * 10}px)`}}>
        <SnappingShrimpAsset x={120} y={300} w={700} snap={1} legPhase={f / 12} />
      </div>
      <Collapse cx={908} cy={548} p={lin(f, D * 0.16, D * 0.40, 0, 1)} flash={lin(f, D * 0.34, D * 0.48, 0, 1) * 0.8} />
      <Chip f={f} at={D * 0.22} x={440} y={800} text="BUKAN BACAAN TERMOMETER" bg={RED} color={CREAM} size={44} />
      {/* bar pembanding batas bawah vs nominal Matahari */}
      <div style={{position: 'absolute', left: 60, top: 930, width: 960, background: CREAM, borderRadius: 40,
        padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(14,74,94,0.22)',
        opacity: lin(f, D * 0.30, D * 0.42, 0, 1)}}>
        <svg width={872} height={300}>
          <text x={0} y={50} fontFamily="Pop" fontWeight={900} fontSize={37} fill={HOT}>BATAS BAWAH GELEMBUNG</text>
          <rect x={0} y={70} width={872 * (5000 / 5772) * bar} height={54} rx={27} fill={HOT} />
          <text x={872 * (5000 / 5772) - 176} y={108} fontFamily="Pop" fontWeight={900} fontSize={40} fill={CREAM}
            opacity={lin(f, D * 0.52, D * 0.64, 0, 1)}>5.000 K</text>
          <text x={0} y={196} fontFamily="Pop" fontWeight={900} fontSize={37} fill={AMBER}>SUHU EFEKTIF NOMINAL MATAHARI</text>
          <rect x={0} y={216} width={872 * bar} height={54} rx={27} fill={AMBER} />
          <text x={872 - 176} y={254} fontFamily="Pop" fontWeight={900} fontSize={40} fill={CREAM}
            opacity={lin(f, D * 0.58, D * 0.70, 0, 1)}>5.772 K</text>
        </svg>
      </div>
      <Chip f={f} at={D * 0.66} x={500} y={1330} text="SUHU SEBENARNYA TAK TERUKUR LANGSUNG" bg={SEA_D} color={CREAM} size={34} />
      <Chip f={f} at={D * 0.78} x={440} y={1464} text="YANG RUNTUH GELEMBUNGNYA" bg={SEA} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.88} x={490} y={1598} text="UDANG + AIR SEKITARNYA TIDAK IKUT SEPANAS ITU" bg={TEAL} color={CREAM} size={32} />
      <KejapAt x={812} y={1360} w={272} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1722, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.68, D * 0.82, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Versluis dkk. 2000 (Science) · Lohse dkk. 2001 (Nature) · IAU 2015 Res. B3
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.44), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.62), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.54), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.66), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.36), file: 'sfx/ding.wav', vol: 0.95},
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
