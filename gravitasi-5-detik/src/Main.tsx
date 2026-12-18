import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, GlobeAsset, MoonAsset, SunAsset, ISSAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C65B3F', GOLD = '#FFC93C', TEAL = '#2E8C83', BLUE = '#2E7FA8', DARK = '#14202E', BROWN = '#8A6B45';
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
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 36}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.25)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 58}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

const Bg: React.FC<{seed: string; dark?: boolean; children: React.ReactNode}> = ({seed, dark, children}) => (
  <AbsoluteFill style={{background: dark ? DARK : BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      {!dark && <><circle cx={892} cy={218} r={118} fill="#F6C86B" /><circle cx={892} cy={218} r={88} fill="#F9D98C" /></>}
      <ellipse cx={540} cy={2060} rx={820} ry={340} fill={dark ? '#1D3049' : '#EBC48E'} />
    </svg>
    {Array.from({length: 26}).map((_, i) => {
      const sx = random(`${seed}x${i}`) * 1000 + 40;
      const sy = random(`${seed}y${i}`) * 1100 + 70;
      return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: dark ? 7 : 11, height: dark ? 7 : 11,
        borderRadius: '50%', background: dark ? '#FFF6DE' : AMBER, opacity: dark ? 0.35 + (i % 4) * 0.14 : 0.12 + (i % 4) * 0.06}} />;
    })}
    {children}
  </AbsoluteFill>
);

const GroundShadow: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.38}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.14, borderRadius: '50%',
    background: `radial-gradient(ellipse at center, rgba(90,60,30,${o}) 0%, rgba(90,60,30,0) 70%)`}} />
);

// Penggaris vertikal 42 cm: dari tanah (yGround) naik 210px
const Ruler42: React.FC<{x: number; yGround: number; f: number; at: number; dark?: boolean}> = ({x, yGround, f, at, dark}) => (
  <div style={{opacity: lin(f, at, at + 16, 0, 1)}}>
    <svg width={240} height={280} style={{position: 'absolute', left: x, top: yGround - 240}}>
      <path d={`M60 240 L60 ${240 - 210 * lin(f, at, at + 34, 0, 1)}`} stroke={dark ? CREAM : GREEN} strokeWidth={9} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M60 ${240 - i * 52.5} L${i % 2 === 0 ? 112 : 92} ${240 - i * 52.5}`}
          stroke={dark ? CREAM : GREEN} strokeWidth={7} strokeLinecap="round" />
      ))}
      <path d="M28 240 L150 240" stroke={AMBER} strokeWidth={10} strokeLinecap="round" />
    </svg>
    <Chip f={f} at={at + 22} x={x + 92} y={yGround - 332} text="42 CM" bg={AMBER} size={44} />
  </div>
);

// Ombak Sekejap sederhana: gelombang krem menyapu bawah saat ganti kanvas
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

// ---------- S1 HOOK (135f, abs 0): Kejap melayang 42 cm + penggaris ----------
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const lift = lin(f, 8, 105, 0, 1);
  return (
    <Bg seed="s1">
      <Title f={f} at={-10} y={80} text="5 DETIK TANPA GRAVITASI" size={72} />
      {/* tanah */}
      <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 1440}}>
        <path d="M0 130 C300 92 780 92 1080 130 L1080 300 L0 300 Z" fill="#DFA96F" />
        <path d="M0 130 C300 92 780 92 1080 130" fill="none" stroke="#C98F56" strokeWidth={14} />
        <g stroke="#5E8C61" strokeWidth={9} strokeLinecap="round">
          <path d="M120 118 l-16 -44 M150 114 l4 -48 M930 116 l14 -46 M900 112 l-4 -48" />
        </g>
      </svg>
      <GroundShadow x={250} y={1546} w={580} o={0.38 - lift * 0.16} />
      {/* Kejap terangkat perlahan, bukan terlempar */}
      <div style={{transform: `translateY(${-lift * 150 + Math.sin(f / 9) * 7}px)`}}>
        <KejapAt x={230} y={690} w={620} mood="takjub" from={0} />
      </div>
      <Ruler42 x={812} yGround={1568} f={f} at={26} />
      <div style={{opacity: lin(f, 62, 78, 0, 1)}}>
        <Chip f={f} at={62} x={540} y={1668} text="BUKAN TERLEMPAR KE LUAR ANGKASA" bg={RED} color={CREAM} size={37} />
      </div>
    </Bg>
  );
};

// ---------- S2 ANDAIAN MUSTAHIL (608f, abs 123) ----------
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const off = lin(f, 215, 265, 0, 1);
  return (
    <Bg seed="s2">
      <Title f={f} at={5} y={76} text="ANDAIAN MUSTAHIL" size={64} />
      <div style={{opacity: lin(f, 35, 53, 0, 1)}}>
        <Chip f={f} at={35} x={540} y={172} text="SELAMA BUMI BERMASSA, TAK BISA DIMATIKAN" size={33} />
      </div>
      {/* Bumi + panah tarikan ke dalam */}
      <div style={{transform: `scale(${1 + Math.sin(f / 16) * 0.012})`, transformOrigin: '50% 42%'}}>
        <GlobeAsset x={240} y={300} w={600} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - off}}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + 0.4;
          const r1 = 420 - lin(f, 90, 210, 0, 60);
          const x1 = 540 + Math.cos(a) * r1, y1 = 600 + Math.sin(a) * r1;
          const x2 = 540 + Math.cos(a) * 322, y2 = 600 + Math.sin(a) * 322;
          return (
            <g key={i} stroke={TEAL} strokeWidth={13} strokeLinecap="round" fill="none">
              <path d={`M${x1} ${y1} L${x2} ${y2}`} />
              <path d={`M${x2} ${y2} l${Math.cos(a + 2.6) * 34} ${Math.sin(a + 2.6) * 34} M${x2} ${y2} l${Math.cos(a - 2.6) * 34} ${Math.sin(a - 2.6) * 34}`} />
            </g>
          );
        })}
      </svg>
      {/* saklar mati */}
      <div style={{opacity: lin(f, 215, 240, 0, 1)}}>
        <Chip f={f} at={225} x={540} y={952} text="TARIKAN BUMI SAJA BERHENTI · 5 DETIK" bg={RED} color={CREAM} size={36} />
      </div>
      {/* Matahari + Bulan tetap bekerja */}
      <div style={{opacity: lin(f, 330, 358, 0, 1)}}>
        <SunAsset x={36} y={1046} d={270} rays={12} />
        <MoonAsset x={742} y={1062} d={250} glow />
        <Chip f={f} at={360} x={540} y={1226} text="MATAHARI + BULAN TETAP BEKERJA" bg={TEAL} color={CREAM} size={36} />
      </div>
      {/* tidak ada dorongan ke atas */}
      <div style={{opacity: lin(f, 465, 492, 0, 1)}}>
        <svg width={300} height={240} style={{position: 'absolute', left: 100, top: 1400}}>
          <path d="M150 205 L150 45" stroke={SAGE_D} strokeWidth={17} strokeLinecap="round" />
          <path d="M105 88 L150 38 L195 88" fill="none" stroke={SAGE_D} strokeWidth={17} strokeLinecap="round" />
          <path d="M62 30 L238 212 M238 30 L62 212" stroke={RED} strokeWidth={19} strokeLinecap="round" />
        </svg>
        <Chip f={f} at={485} x={650} y={1472} text="TIDAK ADA DORONGAN KE ATAS" size={37} />
        <Chip f={f} at={525} x={650} y={1578} text="KAMU + TANAH BERGERAK BERSAMA" bg={AMBER} size={35} />
      </div>
      <KejapAt x={786} y={1648} w={260} mood="skeptis" from={123} />
    </Bg>
  );
};

// ---------- S3 KHATULISTIWA (562f, abs 719): lurus vs melengkung ----------
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const go = lin(f, 190, 430, 0, 1);
  const kx = 120 + go * 560;
  const groundY = 1180 + Math.pow(go, 2) * 210;
  const speed = Math.round(lin(f, 45, 165, 0, 1670));
  return (
    <Bg seed="s3">
      <Title f={f} at={5} y={76} text="DI DEKAT KHATULISTIWA" size={60} />
      <div style={{position: 'absolute', left: 0, top: 180, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 92, color: GREEN, opacity: lin(f, 40, 60, 0, 1)}}>
        {speed.toLocaleString('id-ID')}<span style={{fontSize: 44, color: SAGE_D}}> km/jam</span>
      </div>
      <div style={{opacity: lin(f, 120, 140, 0, 1)}}>
        <Chip f={f} at={120} x={540} y={322} text="KECEPATAN PERMUKAAN BUMI" size={35} />
      </div>
      {/* garis lurus Kejap vs lengkung tanah */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M60 1180 C400 1180 760 1300 1020 1560 L1020 1920 L60 1920 Z" fill="#DFA96F" />
        <path d="M60 1180 C400 1180 760 1300 1020 1560" fill="none" stroke="#C98F56" strokeWidth={16} />
        <path d={`M120 1180 L${120 + go * 760} 1180`} stroke={TEAL} strokeWidth={11} strokeDasharray="26 18" strokeLinecap="round" />
        <path d={`M${kx + 150} 1180 L${kx + 150} ${groundY}`} stroke={AMBER} strokeWidth={9} strokeDasharray="14 12" />
      </svg>
      <div style={{transform: `translateX(${go * 560}px) translateY(${Math.sin(f / 9) * 6}px)`}}>
        <KejapAt x={-70} y={600} w={470} mood="takjub" from={719} />
      </div>
      <div style={{opacity: lin(f, 250, 272, 0, 1)}}>
        <Chip f={f} at={250} x={360} y={1086} text="KAMU LANJUT LURUS" bg={TEAL} color={CREAM} size={36} />
      </div>
      <div style={{opacity: lin(f, 330, 352, 0, 1)}}>
        <Chip f={f} at={330} x={600} y={1468} text="TANAH MELENGKUNG MENJAUH" size={33} />
      </div>
      <Ruler42 x={856} yGround={1568} f={f} at={420} />
      <div style={{opacity: lin(f, 455, 478, 0, 1)}}>
        <Chip f={f} at={455} x={430} y={1638} text="MODEL BUMI KAKU" bg={AMBER} size={38} />
      </div>
    </Bg>
  );
};

// ---------- S4 ORBIT (545f, abs 1269): ISS >100 m, Bulan 3 cm ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const go = lin(f, 90, 330, 0, 1);
  return (
    <Bg seed="s4" dark>
      <Title f={f} at={5} y={76} text="DI ORBIT, BEDA CERITA" color={CREAM} size={60} />
      {/* Bumi di bawah + lintasan melingkar vs lurus */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={540} cy={2350} r={760} fill="#2E7FA8" />
        <circle cx={540} cy={2350} r={760} fill="none" stroke="#7FC4E8" strokeWidth={8} />
        <path d="M-40 1050 C320 880 760 880 1120 1050" fill="none" stroke="#7FA8D9" strokeWidth={9} strokeDasharray="24 18" />
        <path d={`M60 760 L${60 + go * 880} ${760 - go * 90}`} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={{transform: `translate(${go * 520}px, ${-go * 56 + Math.sin(f / 12) * 8}px)`}}>
        <ISSAsset x={40} y={560} w={520} rot={-4} glow={lin(f, 120, 200, 0, 1)} />
      </div>
      <div style={{opacity: lin(f, 150, 172, 0, 1)}}>
        <Chip f={f} at={150} x={540} y={330} text="ISS: HAMPIR 40 KM LURUS" bg={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 245, 268, 0, 1)}}>
        <Chip f={f} at={245} x={540} y={952} text="MENYIMPANG >100 METER" bg={AMBER} size={42} />
        <Chip f={f} at={290} x={540} y={1058} text="DARI LINTASAN MELINGKARNYA" size={34} />
      </div>
      {/* Bulan tenang */}
      <div style={{opacity: lin(f, 355, 382, 0, 1)}}>
        <MoonAsset x={120} y={1220} d={250} glow />
        <svg width={420} height={160} style={{position: 'absolute', left: 380, top: 1280}}>
          <path d="M20 80 C140 30 300 30 400 80" fill="none" stroke="#7FA8D9" strokeWidth={8} strokeDasharray="20 16" />
          <path d="M20 72 L400 72" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <Chip f={f} at={390} x={640} y={1468} text="BULAN: SIMPANGAN ±3 CM" bg={TEAL} color={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 455, 478, 0, 1)}}>
        <Chip f={f} at={455} x={470} y={1596} text="PERHITUNGAN SENDIRI · DATA NASA" size={32} />
      </div>
      <KejapAt x={800} y={1652} w={250} mood="mikir" from={1269} />
      <WaveWash f={f} />
    </Bg>
  );
};

// ---------- S5 UDARA/AIR/INTERIOR (631f, abs 1802): mulai, bukan hancur ----------
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const expand = lin(f, 150, 330, 0, 1);
  return (
    <Bg seed="s5">
      <Title f={f} at={5} y={76} text="YANG SULIT DITEBAK" size={62} />
      <div style={{opacity: lin(f, 35, 55, 0, 1)}}>
        <Chip f={f} at={35} x={540} y={174} text="UDARA · AIR · ISI BUMI" bg={AMBER} size={38} />
      </div>
      {/* penampang Bumi: atmosfer mengembang */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={540} cy={760} r={330 + expand * 62} fill="none" stroke="#7FC4E8" strokeWidth={34} opacity={0.55 - expand * 0.2} />
        <circle cx={540} cy={760} r={300} fill="#2E7FA8" />
        <g fill="#4E6B5B">
          <path d="M330 640 Q420 570 520 610 Q560 680 470 720 Q370 730 330 640 Z" />
          <path d="M590 820 Q700 780 760 860 Q720 950 610 930 Q560 880 590 820 Z" />
        </g>
        <circle cx={540} cy={760} r={150} fill="#C65B3F" opacity={0.92} />
        <circle cx={540} cy={760} r={150 + lin(f, 380, 540, 0, 26)} fill="none" stroke="#DE920C" strokeWidth={16}
          strokeDasharray="30 20" opacity={lin(f, 380, 430, 0, 1)} />
        <circle cx={540} cy={760} r={74} fill="#FFC93C" />
      </svg>
      <div style={{opacity: lin(f, 170, 194, 0, 1)}}>
        <Chip f={f} at={170} x={540} y={300} text="ATMOSFER MULAI MENGEMBANG" bg={BLUE} color={CREAM} size={36} />
      </div>
      <div style={{opacity: lin(f, 265, 288, 0, 1)}}>
        <Chip f={f} at={265} x={540} y={1136} text="5 DETIK TERLALU SINGKAT UNTUK HILANG" size={35} />
      </div>
      <div style={{opacity: lin(f, 360, 384, 0, 1)}}>
        <Chip f={f} at={360} x={440} y={1252} text="LAUTAN MULAI KEHILANGAN PENAHAN" bg={TEAL} color={CREAM} size={31} />
        <Chip f={f} at={405} x={720} y={1358} text="TEKANAN INTERIOR MULAI LEPAS" bg={RED} color={CREAM} size={33} />
      </div>
      {/* tanda tanya besar, bukan Bumi hancur */}
      <div style={{position: 'absolute', left: 0, top: 1440, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 150, color: AMBER, opacity: lin(f, 500, 530, 0, 1),
        transform: `scale(${spr(f, 500, 9, 160)})`}}>?</div>
      <div style={{opacity: lin(f, 530, 552, 0, 1)}}>
        <Chip f={f} at={530} x={610} y={1646} text="SEBERAPA PARAH? BELUM BISA DIPASTIKAN" size={34} />
      </div>
      <KejapAt x={36} y={1628} w={260} mood="skeptis" from={1802} />
      <WaveWash f={f} />
    </Bg>
  );
};

// ---------- S6 PENUTUP + SUMBER (435f, abs 2421) ----------
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const back = lin(f, 215, 340, 0, 1);
  return (
    <Bg seed="s6">
      <Title f={f} at={5} y={78} text="CUMA 42 CM" size={76} />
      <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 1080}}>
        <path d="M0 130 C300 92 780 92 1080 130 L1080 300 L0 300 Z" fill="#DFA96F" />
        <path d="M0 130 C300 92 780 92 1080 130" fill="none" stroke="#C98F56" strokeWidth={14} />
      </svg>
      <GroundShadow x={230} y={1186} w={560} />
      <div style={{transform: `translateY(${-150 + back * 60 + Math.sin(f / 9) * 7}px)`}}>
        <KejapAt x={245} y={430} w={540} mood="senang" from={2421} />
      </div>
      <Ruler42 x={812} yGround={1208} f={f} at={30} />
      <div style={{opacity: lin(f, 95, 116, 0, 1)}}>
        <Chip f={f} at={95} x={540} y={1308} text="DI KHATULISTIWA · HITUNGAN BUMI KAKU" size={35} />
      </div>
      {/* udara/air/material bergeser saat gravitasi kembali */}
      <div style={{opacity: lin(f, 215, 240, 0, 1)}}>
        {Array.from({length: 14}).map((_, i) => {
          const sx = 140 + random(`backx${i}`) * 800;
          const sy = 1420 + ((f * 2.2 + i * 37) % 110);
          return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: 20, height: 20,
            borderRadius: '50%', background: [BLUE, TEAL, BROWN][i % 3], opacity: 0.8}} />;
        })}
        <Chip f={f} at={235} x={540} y={1436} text="WASPADAI SAAT GRAVITASI KEMBALI" bg={RED} color={CREAM} size={36} />
        <Chip f={f} at={275} x={540} y={1542} text="UDARA · AIR · MATERIAL YANG BERGESER" size={34} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 1662, width: W - 240, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, 150, 178, 0, 1), lineHeight: 1.5,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: NASA · HowStuffWorks · perhitungan sendiri
      </div>
    </Bg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 48, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 123, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 348, file: 'sfx/pop.wav', vol: 0.95},
  {at: 719, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 969, file: 'sfx/tick.wav', vol: 0.8},
  {at: 1269, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1514, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1802, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2052, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2421, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2451, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2844, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2852, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
