import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, SunAsset, GlobeAsset, MoonAsset, SeaIceAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const SPACE = '#0B1026', SPACE2 = '#131B3D', SAGE_L = '#A8C8B4', ICE = '#BFE3F2';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 44}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1),
    textShadow: color === CREAM ? '0 2px 12px rgba(0,0,0,0.8)' : 'none'}}>{text}</div>
);

const Sub: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = SAGE_L, size = 30}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 600, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1)}}>{text}</div>
);

const Stars: React.FC<{f: number; n?: number; dim?: number}> = ({f, n = 70, dim = 1}) => (
  <React.Fragment>
    {Array.from({length: n}).map((_, i) => {
      const rx = random(`stx${i}`), ry = random(`sty${i}`), rs = random(`sts${i}`);
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / 24 + i * 1.7));
      return <div key={i} style={{position: 'absolute', left: rx * 1040 + 20, top: ry * 1780 + 40,
        width: 3 + rs * 5, height: 3 + rs * 5, borderRadius: '50%', background: '#FFF6DE',
        opacity: tw * dim}} />;
    })}
  </React.Fragment>
);

const SpaceBg: React.FC<{f: number; dim?: number}> = ({f, dim = 1}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${SPACE2} 0%, ${SPACE} 55%, #060913 100%)`}}>
    <Stars f={f} dim={dim} />
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK (frame 0: Matahari + Bumi + timer) ----------
// "Kalau Matahari lenyap sekarang, kamu nggak akan tahu selama delapan menit."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const sunOut = lin(f, 96, 126, 1, 0.12);
  return (
    <AbsoluteFill style={{background: SPACE}}>
      <SpaceBg f={f} dim={0.55} />
      <Title f={f} at={-15} y={100} text="KALAU MATAHARI LENYAP SEKARANG" size={44} />
      <Chip f={f} at={-20} x={540} y={185} text="8 MENIT LAGI GELAP?!" bg={AMBER} size={52} />
      {/* berkas cahaya terakhir Matahari -> Bumi */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={430} y1={640} x2={700} y2={880} stroke="#FFC93C" strokeWidth={7}
          strokeDasharray="22 18" strokeDashoffset={-f * 3} opacity={0.75 * sunOut} strokeLinecap="round" />
      </svg>
      <div style={{opacity: sunOut}}>
        <SunAsset x={80} y={400} d={460} />
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 26) * 10}px)`}}>
        <GlobeAsset x={580} y={780} w={400} />
      </div>
      <Chip f={f} at={-20} x={540} y={1260} text="⏱ 8:20" bg={CREAM} size={54} />
      <Sub f={f} at={-15} y={1375} text="KAMU NGGAK AKAN TAHU" color={CREAM} size={32} />
      <div style={{opacity: lin(f, 78, 94, 0, 1)}}>
        <KejapAt x={830} y={1560} w={250} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: ORBIT KOSONG -> BUMI MELUNCUR LURUS (aksi) ----------
// absStart 142. Kalimat 1 s.d. lokal ~278, kalimat 2 ~302-491, kalimat 3 ~519-775.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const cx = 540, cy = 800, r = 335;
  const release = 519;
  const ang = -2.25 + Math.min(f, release) * 0.0042;
  const ox = cx + Math.cos(ang) * r, oy = cy + Math.sin(ang) * r * 0.78;
  const rel = Math.max(0, f - release);
  const ex = rel > 0 ? ox + rel * 0.35 : ox;
  const ey = rel > 0 ? oy - rel * 0.15 : oy;
  const dark = lin(f, release, release + 26, 0, 1);
  return (
    <AbsoluteFill style={{background: SPACE}}>
      <SpaceBg f={f} dim={0.5 + dark * 0.5} />
      <Title f={f} at={20} y={100} text="BUMI TETAP MENGORBIT TEMPAT KOSONG" size={42} />
      {/* orbit */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.78} fill="none" stroke="rgba(255,246,222,0.4)"
          strokeWidth={5} strokeDasharray="16 14" />
        {rel > 0 && <line x1={ox} y1={oy} x2={ex} y2={ey} stroke="#FFC93C" strokeWidth={8}
          strokeDasharray="20 16" strokeLinecap="round" opacity={0.9} />}
      </svg>
      {/* tempat kosong bekas Matahari */}
      <div style={{position: 'absolute', left: cx - 105, top: cy - 105, width: 210, height: 210,
        borderRadius: '50%', border: '6px dashed rgba(222,146,12,0.85)',
        opacity: 1 - dark * 0.55}} />
      <div style={{position: 'absolute', left: cx, top: cy - 26, transform: 'translateX(-50%)',
        fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER, textAlign: 'center',
        opacity: 1 - dark * 0.4}}>TEMPAT<br />KOSONG</div>
      {/* gelombang cahaya + gravitasi merambat */}
      {[0, 1, 2].map((i) => {
        const p = ((f - 310 + i * 42) % 126) / 126;
        return (
          <div key={i} style={{position: 'absolute', left: cx, top: cy, width: 220 + p * 760,
            height: 220 + p * 760, borderRadius: '50%', border: '6px solid rgba(255,201,60,0.8)',
            opacity: lin(f, 310, 335, 0, 1) * (1 - lin(f, 500, 525, 0, 1)) * (1 - p) * 0.85,
            transform: 'translate(-50%,-50%)'}} />
        );
      })}
      <div style={{transform: `translate(${ex - 110}px, ${ey - 110}px)`, position: 'absolute', left: 0, top: 0}}>
        <GlobeAsset x={0} y={0} w={220} />
      </div>
      <div style={{opacity: 1 - lin(f, 500, 525, 0, 1)}}>
        <Chip f={f} at={330} x={540} y={1260} text="CAHAYA + GRAVITASI SECEPAT CAHAYA" bg={CREAM} size={34} />
      </div>
      <div style={{opacity: lin(f, release + 8, release + 30, 0, 1)}}>
        <Chip f={f} at={release + 8} x={540} y={1260} text="SIANG LANGSUNG PADAM" bg={AMBER} size={44} />
      </div>
      <Chip f={f} at={660} x={540} y={1380} text="±30 KM/DETIK, LURUS TERUS" bg={CREAM} size={38} />
      <div style={{opacity: lin(f, 700, 718, 0, 1)}}>
        <KejapAt x={-30} y={1620} w={240} mood="mikir" from={142} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: FOTOSINTESIS BERHENTI ----------
// absStart 928. Kalimat 1 lokal ~35-119, kalimat 2 ~139-313, kalimat 3 ~335-479.
const Plant: React.FC<{x: number; y: number; s: number; wilt: number; big?: boolean}> = ({x, y, s, wilt, big}) => (
  <svg width={s} height={s * 1.25} viewBox="0 0 200 250"
    style={{position: 'absolute', left: x, top: y, transform: `rotate(${wilt * (big ? 3 : 13)}deg)`, transformOrigin: '50% 100%'}}>
    <path d="M100 250 L100 120" stroke="#5A4632" strokeWidth={big ? 22 : 13} strokeLinecap="round" />
    <circle cx={100} cy={88} r={big ? 74 : 56} fill={wilt > 0.5 ? '#7A6A3A' : '#3E7A4E'} />
    <circle cx={58} cy={122} r={big ? 46 : 34} fill={wilt > 0.5 ? '#8A7A44' : '#4E8A5E'} />
    <circle cx={144} cy={120} r={big ? 48 : 36} fill={wilt > 0.5 ? '#6E5E34' : '#356B44'} />
  </svg>
);

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const wilt = lin(f, 150, 300, 0, 1);
  return (
    <AbsoluteFill style={{background: '#18251C'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 760,
        background: `radial-gradient(ellipse 75% 60% at 50% 0%, rgba(255,201,60,${0.20 * (1 - wilt)}) 0%, rgba(255,201,60,0) 70%)`}} />
      <Stars f={f} n={36} dim={wilt} />
      <Title f={f} at={35} y={100} text="FOTOSINTESIS BERHENTI" size={46} />
      <div style={{position: 'absolute', left: 0, top: 1040, width: W, height: 880, background: '#22301F'}} />
      <Plant x={90} y={640} s={250} wilt={wilt} />
      <Plant x={330} y={700} s={200} wilt={wilt} />
      <Plant x={660} y={470} s={380} wilt={wilt * 0.45} big />
      <Chip f={f} at={170} x={440} y={1010} text="TANAMAN MATI: BEBERAPA MINGGU" bg={AMBER} size={31} />
      <Sub f={f} at={245} y={1100} text="POHON BESAR BISA PULUHAN TAHUN" color={CREAM} size={29} />
      {/* rantai makanan runtuh dari bawah */}
      <div style={{opacity: lin(f, 345, 368, 0, 1)}}>
        <Chip f={f} at={345} x={270} y={1260} text="TANAMAN" bg={CREAM} size={32} />
      </div>
      <svg width={90} height={44} viewBox="0 0 90 44" style={{position: 'absolute', left: 432, top: 1282,
        opacity: lin(f, 385, 408, 0, 1)}}>
        <rect x={4} y={17} width={52} height={10} rx={5} fill={AMBER} />
        <polygon points="52,4 86,22 52,40" fill={AMBER} />
      </svg>
      <div style={{opacity: lin(f, 400, 423, 0, 1)}}>
        <Chip f={f} at={400} x={680} y={1260} text="PEMAKAN TUMBUHAN" bg={CREAM} size={30} />
      </div>
      <div style={{opacity: lin(f, 440, 460, 0, 1)}}>
        <Chip f={f} at={440} x={540} y={1385} text="LALU PREDATOR MENYUSUL" bg={AMBER} size={36} />
      </div>
      <div style={{opacity: lin(f, 420, 438, 0, 1)}}>
        <KejapAt x={845} y={1580} w={235} mood="skeptis" from={928} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: SUHU JATUH + LAUT MEMBEKU ----------
// absStart 1401. Kalimat 2 lokal ~86-476, kalimat 3 ~504-623.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const freeze = lin(f, 500, 590, 0, 1);
  return (
    <AbsoluteFill style={{background: '#0E2233'}}>
      <Stars f={f} n={44} />
      <Title f={f} at={20} y={100} text="SUHU PERMUKAAN JATUH CEPAT" size={44} />
      <div style={{transform: `translateY(${Math.sin(f / 28) * 8}px)`}}>
        <GlobeAsset x={315} y={250} w={450} />
      </div>
      <div style={{position: 'absolute', left: 315, top: 250, width: 450, height: 450, borderRadius: '50%',
        background: 'rgba(191,227,242,0.55)', opacity: freeze}} />
      {/* timeline suhu */}
      <div style={{position: 'absolute', left: 150, top: 850, width: 780, height: 10, borderRadius: 5,
        background: 'rgba(255,246,222,0.35)'}} />
      <div style={{position: 'absolute', left: 150, top: 850, width: 780 * lin(f, 150, 400, 0, 1), height: 10,
        borderRadius: 5, background: ICE}} />
      <Chip f={f} at={180} x={300} y={920} text="1 MINGGU: −18°C" bg={AMBER} size={42} />
      <Chip f={f} at={375} x={760} y={920} text="1 TAHUN: −73°C" bg={CREAM} size={42} />
      <Sub f={f} at={455} y={1035} text="ESTIMASI DAVID STEVENSON · CALTECH" size={28} />
      <div style={{opacity: freeze}}>
        <SeaIceAsset x={140} y={1120} w={800} />
      </div>
      <Chip f={f} at={535} x={540} y={1360} text="ES MENGINSULASI AIR DI BAWAHNYA" bg={CREAM} size={34} />
      <div style={{opacity: lin(f, 560, 578, 0, 1)}}>
        <KejapAt x={-30} y={1620} w={240} mood="mikir" from={1401} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: VENTILASI HIDROTERMAL ----------
// absStart 2028. Kalimat 1 lokal ~28-177, kalimat 2 ~198-342, kalimat 3 ~362-562.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #06202E 0%, #04141F 100%)'}}>
      <Title f={f} at={28} y={100} text="DASAR LAUT MASIH HIDUP" size={46} />
      {/* gelembung naik */}
      {Array.from({length: 26}).map((_, i) => {
        const rx = random(`bbx${i}`), rp = random(`bbp${i}`), rs = random(`bbs${i}`);
        const rise = ((f * 1.1 + rp * 1000) % 1000) / 1000;
        const s = 5 + rs * 12;
        return <div key={i} style={{position: 'absolute', left: 60 + rx * 960, top: 1500 - rise * 1250,
          width: s, height: s, borderRadius: '50%', border: '2px solid rgba(168,230,200,0.7)',
          background: 'rgba(168,230,200,0.16)', opacity: 0.3 + 0.5 * (1 - rise)}} />;
      })}
      {/* cerobong ventilasi */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M300 1500 L345 1080 L425 1080 L470 1500 Z" fill="#2A2A33" />
        <path d="M345 1080 L425 1080 L415 1140 L355 1140 Z" fill="#DE920C" opacity={0.85} />
        <path d="M520 1500 L550 1220 L610 1220 L645 1500 Z" fill="#33333E" />
        <path d="M550 1220 L610 1220 L602 1268 L558 1268 Z" fill="#FFC93C" opacity={0.85} />
        <rect x={0} y={1490} width={W} height={430} fill="#0A1A24" />
      </svg>
      {/* bakteri energi kimia: titik-titik berpendar */}
      {Array.from({length: 22}).map((_, i) => {
        const rx = random(`bax${i}`), ry = random(`bay${i}`);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 16 + i * 2.1));
        return <div key={i} style={{position: 'absolute', left: 250 + rx * 480, top: 880 + ry * 330,
          width: 13, height: 13, borderRadius: '50%', background: '#FFD65A', opacity: tw * lin(f, 200, 240, 0, 1)}} />;
      })}
      <Chip f={f} at={90} x={540} y={300} text="SUMBER AIR PANAS DASAR LAUT" bg={CREAM} size={34} />
      <Chip f={f} at={230} x={540} y={410} text="BAKTERI MAKAN ENERGI KIMIA" bg={AMBER} size={38} />
      {/* habitat manusia */}
      <div style={{opacity: lin(f, 400, 430, 0, 1)}}>
        <svg width={340} height={240} viewBox="0 0 340 240" style={{position: 'absolute', left: 700, top: 1260}}>
          <path d="M20 240 A150 150 0 0 1 320 240 Z" fill="#FFF6DE" />
          <circle cx={120} cy={165} r={26} fill="#2E7FA8" />
          <circle cx={215} cy={150} r={20} fill="#2E7FA8" />
          <rect x={150} y={52} width={40} height={26} rx={8} fill="#DE920C" />
        </svg>
      </div>
      <Chip f={f} at={450} x={450} y={1580} text="HABITAT PANAS BUMI / NUKLIR" bg={CREAM} size={36} />
      <div style={{opacity: lin(f, 490, 508, 0, 1)}}>
        <KejapAt x={845} y={1580} w={235} mood="takjub" from={2028} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + SUMBER ----------
// absStart 2593. Kalimat 1 lokal ~28-119, kalimat 2 ~132-278.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const dark = lin(f, 140, 210, 0, 1);
  return (
    <AbsoluteFill style={{background: SPACE}}>
      <SpaceBg f={f} dim={0.5 + dark * 0.5} />
      <Chip f={f} at={30} x={540} y={110} text="⏱ 8:20 CAHAYA TERAKHIR" bg={AMBER} size={42} />
      <div style={{opacity: 1 - dark * 0.88}}>
        <SunAsset x={110} y={300} d={380} />
      </div>
      <MoonAsset x={760} y={330} d={170} opacity={1 - dark * 0.85} />
      <div style={{transform: `translateY(${Math.sin(f / 26) * 9}px)`}}>
        <GlobeAsset x={340} y={620} w={400} />
      </div>
      <div style={{position: 'absolute', left: 340, top: 620, width: 400, height: 400, borderRadius: '50%',
        background: 'rgba(4,8,20,0.62)', opacity: dark}} />
      <Chip f={f} at={175} x={540} y={1080} text="SIANG TIDAK PERNAH KEMBALI" bg={CREAM} size={40} />
      <div style={{position: 'absolute', left: 60, top: 1195, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: lin(f, 200, 218, 0, 1), lineHeight: 1.5}}>
        Sumber: NASA · Caltech / David Stevenson · Popular Science · LIGO-Virgo GW170817
      </div>
      <KejapAt x={320} y={1400} w={440} mood={f >= 170 ? 'senang' : 'default'} from={2593} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 34, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 142, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 472, file: 'sfx/pop.wav', vol: 0.95},
  {at: 669, file: 'sfx/ding.wav', vol: 0.95},
  {at: 802, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 928, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1098, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1368, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1401, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1581, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1776, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1936, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2028, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2118, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2258, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2478, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2593, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2623, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2768, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2864, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2872, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: SPACE}}>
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
