import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, JellyfishAsset, PolypAsset, CystAsset, CoralAsset, SeagrassAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#9DB4A6', SAGE_D = '#4E6B5B';
const SEA = '#0C2B3E', SEA2 = '#14506B', TEAL = '#2E8C83', RED = '#D94F3D';
const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (f: number, a: number, b: number, from = 0, to = 1, easing: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], {...clampO, easing});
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
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 36}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 52}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

const Bubbles: React.FC<{f: number; seed: string; count?: number}> = ({f, seed, count = 46}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const bx = random(`${seed}x${i}`) * 1020 + 30;
      const by = 1850 - ((random(`${seed}y${i}`) * 1800 + f * (1.1 + (i % 5) * 0.35)) % 1800);
      const r = 3 + (i % 4) * 2.2;
      return <div key={i} style={{position: 'absolute', left: bx, top: by, width: r * 2, height: r * 2,
        borderRadius: '50%', border: '2px solid rgba(196,232,238,0.5)', opacity: 0.55}} />;
    })}
  </>
);

const SeaBg: React.FC<{f: number; seed: string; children: React.ReactNode}> = ({f, seed, children}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${SEA2} 0%, ${SEA} 70%)`}}>
    <Bubbles f={f} seed={seed} />
    {children}
  </AbsoluteFill>
);

const BeigeBg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={120} cy={240} r={150} fill="#F6DC9E" />
      <circle cx={990} cy={760} r={190} fill="#F6DC9E" />
      <circle cx={140} cy={1500} r={170} fill="#F6DC9E" />
    </svg>
    {children}
  </AbsoluteFill>
);

const Arrow: React.FC<{x: number; y: number; w?: number; color?: string; opacity?: number}> =
({x, y, w = 90, color = AMBER, opacity = 1}) => (
  <svg width={w} height={44} viewBox="0 0 90 44" style={{position: 'absolute', left: x, top: y, opacity}}>
    <path d="M6 22 L66 22 M48 6 L70 22 L48 38" fill="none" stroke={color} strokeWidth={9}
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- SCENE 1: HOOK (97f) ----------
// "Kalau menua, hewan ini bisa mundur ke tahap polip."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const shrink = lin(f, 52, 92, 1, 0.7);
  return (
    <SeaBg f={f} seed="s1">
      <Title f={f} at={-10} y={104} text="KALAU MENUA..." size={66} />
      <div style={{transform: `translateY(${Math.sin(f / 13) * 14 + lin(f, 52, 92, 0, 130)}px) scale(${shrink})`,
        transformOrigin: '540px 620px'}}>
        <JellyfishAsset x={215} y={270} w={650} pulse={f / 9} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lin(f, 26, 44, 0, 1)}}>
        <path d="M880 420 A 380 380 0 1 0 900 900" fill="none" stroke={AMBER} strokeWidth={13}
          strokeLinecap="round" strokeDasharray="4 30" />
        <path d="M862 856 L902 918 L946 852" fill="none" stroke={AMBER} strokeWidth={15}
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{opacity: lin(f, 34, 48, 0, 1)}}>
        <Chip f={f} at={34} x={500} y={1035} text="MUNDUR KE TAHAP POLIP" bg={AMBER} size={44} />
      </div>
      <PolypAsset x={90} y={1330} w={430} sway={f / 16} />
      <CoralAsset x={760} y={1560} w={300} />
      <KejapAt x={795} y={1160} w={300} mood="takjub" from={0} />
    </SeaBg>
  );
};

// ---------- SCENE 2: IDENTITAS + SIKLUS + MUNDUR (724f, absStart 85) ----------
// Lokal: nama 18-234, siklus normal 249-445, tapi/mundur 465-713.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const dimTop = lin(f, 249, 285, 1, 0.22);
  const shrink = lin(f, 540, 625, 1, 0.34);
  return (
    <SeaBg f={f} seed="s2">
      <div style={{opacity: dimTop}}>
        <Title f={f} at={10} y={84} text="TURRITOPSIS DOHRNII" size={56} />
        <div style={{transform: `translateY(${Math.sin(f / 12) * 12}px)`}}>
          <JellyfishAsset x={70} y={210} w={430} pulse={f / 9} />
        </div>
        <div style={{opacity: lin(f, 55, 72, 0, 1)}}>
          <Chip f={f} at={55} x={745} y={300} text="PERUT MERAH" size={38} />
        </div>
        <div style={{opacity: lin(f, 120, 137, 0, 1)}}>
          <Chip f={f} at={120} x={745} y={420} text="80–90 TENTAKEL" bg={AMBER} size={38} />
        </div>
        <div style={{opacity: lin(f, 180, 197, 0, 1)}}>
          <Chip f={f} at={180} x={745} y={540} text="MAKS ±4,5 MM" size={38} />
        </div>
      </div>
      {/* siklus normal */}
      <div style={{opacity: lin(f, 249, 270, 0, 1)}}>
        <Chip f={f} at={249} x={540} y={712} text="SIKLUS NORMALNYA" size={36} />
      </div>
      <div style={{opacity: lin(f, 280, 298, 0, 1)}}>
        <svg width={150} height={150} viewBox="0 0 150 150" style={{position: 'absolute', left: 70, top: 845}}>
          <ellipse cx={75} cy={75} rx={52} ry={34} fill="#E8A183" transform="rotate(-18 75 75)" />
          {[-30, -12, 8, 28].map((o) => (
            <path key={o} d={`M${75 + o} 92 q -8 26 4 40`} fill="none" stroke="#E8A183" strokeWidth={6} strokeLinecap="round" />
          ))}
        </svg>
        <Chip f={f} at={280} x={145} y={1010} text="LARVA" size={34} />
      </div>
      <Arrow x={238} y={905} opacity={lin(f, 330, 348, 0, 1)} />
      <div style={{opacity: lin(f, 355, 375, 0, 1)}}>
        <PolypAsset x={330} y={800} w={390} sway={f / 16} />
        <Chip f={f} at={355} x={525} y={1010} text="POLIP BERKOLONI" size={34} />
      </div>
      <Arrow x={735} y={905} opacity={lin(f, 405, 423, 0, 1)} />
      <div style={{opacity: lin(f, 425, 445, 0, 1), transform: `translateY(${Math.sin(f / 11) * 10}px)`}}>
        <JellyfishAsset x={825} y={795} w={230} pulse={f / 8} />
        <Chip f={f} at={425} x={940} y={1010} text="MEDUSA" size={34} />
      </div>
      {/* mundur */}
      <div style={{opacity: lin(f, 465, 483, 0, 1)}}>
        <Chip f={f} at={465} x={540} y={1120} text="TERLUKA · KONDISI BURUK · MENUA" bg={RED} color={CREAM} size={36} />
      </div>
      <div style={{transform: `scale(${shrink})`, transformOrigin: '330px 1420px',
        opacity: lin(f, 500, 520, 0, 1) * lin(f, 625, 650, 1, 0)}}>
        <JellyfishAsset x={130} y={1210} w={400} pulse={f / 7} />
      </div>
      <div style={{opacity: lin(f, 615, 640, 0, 1)}}>
        <CystAsset x={205} y={1330} w={270} pulse={f / 10} />
        <Chip f={f} at={615} x={340} y={1575} text="GUMPALAN KISTA" size={34} />
      </div>
      <Arrow x={500} y={1425} opacity={lin(f, 650, 665, 0, 1)} />
      <div style={{opacity: lin(f, 662, 682, 0, 1)}}>
        <PolypAsset x={600} y={1300} w={410} sway={f / 15} />
        <Chip f={f} at={662} x={805} y={1575} text="KEMBALI JADI POLIP" bg={AMBER} size={34} />
      </div>
      <KejapAt x={-45} y={1620} w={255} mood="skeptis" from={85} />
    </SeaBg>
  );
};

// ---------- SCENE 3: SEL BERGANTI IDENTITAS (634f, absStart 797) ----------
// Lokal: transdiferensiasi 22-164, otot/saraf+apoptosis 187-374, seperdelapan 446-530, polip lagi 551-622.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const cells: {label?: string; from: string; to: string}[] = [
    {label: 'OTOT', from: '#D94F3D', to: TEAL}, {from: '#E8A183', to: '#7FC4C9'},
    {label: 'SARAF', from: '#DE920C', to: '#5FBF94'}, {from: '#C97B5A', to: '#2E8C83'},
    {from: '#E0A183', to: '#9DB4A6'}, {from: '#D98A66', to: '#4E9B8F'},
    {from: '#E8A183', to: '#7FC4C9'}, {from: '#C97B5A', to: TEAL},
  ];
  const swap = lin(f, 200, 300, 0, 1);
  return (
    <SeaBg f={f} seed="s3">
      <Title f={f} at={8} y={84} text="SELNYA BERGANTI IDENTITAS" size={50} />
      <div style={{opacity: lin(f, 45, 62, 0, 1)}}>
        <Chip f={f} at={45} x={540} y={185} text="TRANSDIFERENSIASI" bg={AMBER} size={40} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 290, width: 900, height: 400, background: CREAM,
        borderRadius: 40, boxShadow: '0 16px 40px rgba(0,0,0,0.35)', opacity: lin(f, 25, 45, 0, 1)}}>
        {cells.map((c, i) => {
          const cx = 140 + (i % 4) * 210, cy = 105 + Math.floor(i / 4) * 185;
          const col = swap > (i + 1) / 9 ? c.to : c.from;
          return (
            <div key={i} style={{position: 'absolute', left: cx - 72, top: cy - 72, width: 144, height: 144}}>
              <svg width={144} height={144} viewBox="0 0 144 144">
                <circle cx={72} cy={72} r={62} fill={col} />
                <circle cx={72} cy={72} r={26} fill="rgba(31,42,36,0.35)" />
                <circle cx={48} cy={46} r={12} fill="rgba(255,246,222,0.55)" />
              </svg>
              {c.label && (
                <div style={{position: 'absolute', left: 0, top: 148, width: 144, textAlign: 'center',
                  fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN}}>{c.label}</div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{opacity: lin(f, 300, 318, 0, 1)}}>
        <Chip f={f} at={300} x={330} y={745} text="APOPTOSIS" size={36} />
      </div>
      <div style={{opacity: lin(f, 345, 363, 0, 1)}}>
        <Chip f={f} at={345} x={730} y={745} text="AUTOFAGI" size={36} />
      </div>
      <div style={{opacity: lin(f, 385, 403, 0, 1)}}>
        <Chip f={f} at={385} x={540} y={845} text="JARINGANNYA DISUSUN ULANG" bg={AMBER} size={36} />
      </div>
      {/* seperdelapan */}
      <div style={{opacity: lin(f, 446, 466, 0, 1)}}>
        <div style={{position: 'absolute', left: 90, top: 985, fontFamily: 'Pop', fontWeight: 900,
          fontSize: 150, color: '#FFC93C', lineHeight: 1}}>1/8</div>
        <Chip f={f} at={466} x={255} y={1175} text="JUMLAH SELNYA" size={34} />
      </div>
      <div style={{opacity: lin(f, 551, 572, 0, 1)}}>
        <PolypAsset x={520} y={950} w={480} bud={lin(f, 575, 620, 0, 1)} sway={f / 15} />
        <Chip f={f} at={575} x={760} y={1300} text="MEDUSA MUDA TUMBUH LAGI" bg={AMBER} size={34} />
      </div>
      <SeagrassAsset x={60} y={1560} w={260} sway={Math.sin(f / 18)} />
      <KejapAt x={330} y={1330} w={420} mood="mikir" from={797} />
    </SeaBg>
  );
};

// ---------- SCENE 4: STUDI CELL + LAB (646f, absStart 1419) ----------
// Lokal: studi 24-172, populasi/genom 192-442, lab seminggu 466-633.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const bar = (y: number, at: number, label: string, frac: number, color: string) => (
    <div style={{position: 'absolute', left: 110, top: y, width: 860, opacity: lin(f, at, at + 16, 0, 1)}}>
      <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: CREAM}}>{label}</div>
      <div style={{marginTop: 10, height: 46, borderRadius: 999, background: 'rgba(255,246,222,0.16)'}}>
        <div style={{height: '100%', borderRadius: 999, background: color,
          width: `${lin(f, at + 10, at + 90, 0, frac * 100)}%`}} />
      </div>
    </div>
  );
  return (
    <SeaBg f={f} seed="s4">
      <Title f={f} at={8} y={84} text="DESEMBER 2026 · JURNAL CELL" size={50} />
      <div style={{opacity: lin(f, 60, 78, 0, 1)}}>
        <Chip f={f} at={60} x={540} y={185} text="MEKANISMENYA TERPETAKAN" bg={AMBER} size={38} />
      </div>
      {/* gua + populasi lab */}
      <div style={{opacity: lin(f, 192, 212, 0, 1)}}>
        <svg width={430} height={330} viewBox="0 0 430 330" style={{position: 'absolute', left: 70, top: 290}}>
          <path d="M20 320 C10 160 90 40 215 30 C340 40 420 160 410 320 L330 320 C336 200 290 120 215 112 C140 120 94 200 100 320 Z"
            fill="#3D4A5C" />
          <path d="M100 320 C94 200 140 120 215 112 C290 120 336 200 330 320 Z" fill="#0C2B3E" />
        </svg>
        <JellyfishAsset x={175} y={400} w={220} pulse={f / 9} />
        <Chip f={f} at={212} x={285} y={645} text="GUA LAUT TRICASE, ITALIA" size={32} />
      </div>
      <div style={{opacity: lin(f, 270, 288, 0, 1)}}>
        <div style={{position: 'absolute', left: 600, top: 300, fontFamily: 'Pop', fontWeight: 900,
          fontSize: 170, color: '#FFC93C', lineHeight: 1}}>8</div>
        <Chip f={f} at={288} x={790} y={505} text="TAHUN POPULASI LAB" size={34} />
      </div>
      {bar(745, 360, 'GEN REGENERASI — SPESIES INI', 0.92, '#FFC93C')}
      {bar(905, 405, 'GEN REGENERASI — UBUR-UBUR LAIN', 0.45, TEAL)}
      {/* lab seminggu */}
      <div style={{opacity: lin(f, 466, 486, 0, 1)}}>
        <Chip f={f} at={466} x={540} y={1065} text="JALUR SINYAL DIMANIPULASI DI LAB" size={36} />
      </div>
      <div style={{opacity: lin(f, 500, 520, 0, 1), transform: `translateY(${Math.sin(f / 12) * 9}px)`}}>
        <JellyfishAsset x={110} y={1160} w={300} pulse={f / 9} />
        <Chip f={f} at={500} x={260} y={1500} text="MEDUSA DEWASA" size={32} />
      </div>
      <Arrow x={445} y={1300} w={110} opacity={lin(f, 545, 562, 0, 1)} />
      <div style={{opacity: lin(f, 560, 580, 0, 1)}}>
        <PolypAsset x={590} y={1210} w={400} bud={lin(f, 590, 630, 0, 1)} sway={f / 15} />
        <Chip f={f} at={580} x={790} y={1500} text="TAHAP MUDA" bg={AMBER} size={32} />
      </div>
      <div style={{opacity: lin(f, 595, 613, 0, 1)}}>
        <Chip f={f} at={595} x={540} y={1605} text="DALAM SEMINGGU" bg={RED} color={CREAM} size={40} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="senang" from={1419} />
    </SeaBg>
  );
};

// ---------- SCENE 5: TIDAK KEBAL (529f, absStart 2053) ----------
// Lokal: tidak kebal 24-69, dimangsa/sakit/mati 79-226, teori/batas umur 248-515.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const fishX = lin(f, 85, 230, -520, 330, Easing.out(Easing.cubic));
  const jellyX = lin(f, 150, 240, 0, 190);
  return (
    <BeigeBg>
      <Title f={f} at={8} y={92} text="TAPI DIA TIDAK KEBAL" color={GREEN} size={58} />
      <div style={{transform: `translateX(${jellyX}px) translateY(${Math.sin(f / 11) * 12}px)`,
        opacity: lin(f, 30, 48, 0, 1)}}>
        <JellyfishAsset x={560} y={300} w={360} pulse={f / 8} />
      </div>
      <svg width={560} height={340} viewBox="0 0 560 340"
        style={{position: 'absolute', left: fishX, top: 360, opacity: lin(f, 85, 105, 0, 1)}}>
        <path d="M30 170 C130 60 330 30 470 120 L540 60 L515 170 L540 280 L470 220 C330 310 130 280 30 170 Z"
          fill="#3D5A6B" />
        <path d="M30 170 C90 120 150 150 150 170 C150 190 90 220 30 170 Z" fill="#FFF6DE" />
        <path d="M42 148 L78 170 L42 192 L66 170 Z" fill="#FFFFFF" />
        <circle cx={150} cy={128} r={17} fill="#1F2A24" />
        <circle cx={156} cy={122} r={6} fill="#FFF6DE" />
        <path d="M250 84 C300 40 360 44 395 84 C340 96 290 96 250 84 Z" fill="#2C4353" />
      </svg>
      <div style={{opacity: lin(f, 120, 138, 0, 1)}}>
        <Chip f={f} at={120} x={270} y={760} text="DIMANGSA" bg={RED} color={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 175, 193, 0, 1)}}>
        <Chip f={f} at={175} x={560} y={760} text="SAKIT" size={38} />
      </div>
      <div style={{opacity: lin(f, 215, 233, 0, 1)}}>
        <Chip f={f} at={215} x={845} y={760} text="MATI DULUAN" size={38} />
      </div>
      {/* siklus berputar + batas umur */}
      <svg width={W} height={620} viewBox="0 0 1080 620" style={{position: 'absolute', left: 0, top: 830,
        opacity: lin(f, 280, 305, 0, 1)}}>
        <path d="M540 90 A 220 220 0 1 1 538 88" fill="none" stroke={TEAL} strokeWidth={16}
          strokeLinecap="round" strokeDasharray="4 34" />
        <path d="M500 52 L542 96 L586 50" fill="none" stroke={TEAL} strokeWidth={17}
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{opacity: lin(f, 300, 318, 0, 1), transform: `translateY(${Math.sin(f / 12) * 10}px)`}}>
        <JellyfishAsset x={400} y={960} w={280} pulse={f / 9} />
      </div>
      <div style={{opacity: lin(f, 340, 358, 0, 1)}}>
        <Chip f={f} at={340} x={540} y={1405} text="SECARA TEORI SIKLUSNYA BERPUTAR TERUS" size={36} />
      </div>
      <div style={{opacity: lin(f, 445, 463, 0, 1)}}>
        <Chip f={f} at={445} x={540} y={1515} text="BATAS UMUR KARENA TUA: BELUM TERLIHAT" bg={AMBER} size={36} />
      </div>
      <KejapAt x={790} y={1580} w={300} mood="skeptis" from={2053} />
    </BeigeBg>
  );
};

// ---------- SCENE 6: SIKLUS ULANG + SUMBER (302f, absStart 2570) ----------
// Lokal: bukan kebal rusak 25-94, siklus ulangnya 112-289 (rusak 183, menyusut 209, polip 237, mulai lagi 267).
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <BeigeBg>
      <Title f={f} at={8} y={88} text="SIKLUS ULANGNYA" color={GREEN} size={60} />
      <div style={{opacity: lin(f, 35, 53, 0, 1)}}>
        <Chip f={f} at={35} x={540} y={185} text="BUKAN TUBUH YANG KEBAL RUSAK" size={36} />
      </div>
      <svg width={W} height={760} viewBox="0 0 1080 760" style={{position: 'absolute', left: 0, top: 250,
        opacity: lin(f, 110, 135, 0, 1)}}>
        <circle cx={540} cy={380} r={300} fill="none" stroke={TEAL} strokeWidth={14}
          strokeDasharray="4 32" strokeLinecap="round" />
      </svg>
      <div style={{transform: `translateY(${Math.sin(f / 12) * 11}px)`}}>
        <JellyfishAsset x={340} y={400} w={400} pulse={f / 9} />
      </div>
      <div style={{opacity: lin(f, 183, 198, 0, 1)}}>
        <Chip f={f} at={183} x={540} y={292} text="RUSAK" bg={RED} color={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 209, 224, 0, 1)}}>
        <Chip f={f} at={209} x={888} y={590} text="MENYUSUT" size={38} />
      </div>
      <div style={{opacity: lin(f, 237, 252, 0, 1)}}>
        <Chip f={f} at={237} x={540} y={925} text="JADI POLIP" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 262, 277, 0, 1)}}>
        <Chip f={f} at={262} x={205} y={590} text="MULAI LAGI" bg={TEAL} color={CREAM} size={38} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 1065, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_D, opacity: lin(f, 150, 172, 0, 1), lineHeight: 1.5}}>
        Sumber: Cell 2026 (Grigorenko dkk.) · Nature 10 Des 2026<br />
        Matsumoto dkk. 2019 (G3) · Encyclopedia of Life
      </div>
      <KejapAt x={335} y={1240} w={410} mood="senang" from={2570} />
    </BeigeBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 34, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 85, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 140, file: 'sfx/pop.wav', vol: 0.95},
  {at: 440, file: 'sfx/pop.wav', vol: 0.95},
  {at: 550, file: 'sfx/pop.wav', vol: 0.95},
  {at: 700, file: 'sfx/ding.wav', vol: 0.95},
  {at: 747, file: 'sfx/pop.wav', vol: 0.95},
  {at: 797, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 842, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1097, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1243, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1348, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1419, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1479, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1689, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1885, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2014, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2053, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2173, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2393, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2498, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2570, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2753, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2832, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2860, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2868, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
