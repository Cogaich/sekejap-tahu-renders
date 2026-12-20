import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, PineTreeAsset, MushroomClusterAsset, SeagrassAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C65B3F', GOLD = '#FFC93C', TEAL = '#2E8C83', SKY = '#BFE3EC', SOIL = '#5C4230', SOIL_D = '#42301F';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.30)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 4px 18px rgba(254,229,178,0.65)'}}>{text}</div>
);

const Forest: React.FC<{f: number; children: React.ReactNode; groundY?: number}> = ({f, children, groundY = 1420}) => (
  <AbsoluteFill style={{background: BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={0} y={0} width={W} height={groundY} fill={SKY} />
      <rect x={0} y={0} width={W} height={groundY} fill={BEIGE} opacity={0.45} />
      <circle cx={920} cy={190} r={86} fill={GOLD} opacity={0.9} />
      <path d={`M0 ${groundY - 190} Q270 ${groundY - 300} 540 ${groundY - 210} Q810 ${groundY - 120} 1080 ${groundY - 230} L1080 ${groundY} L0 ${groundY} Z`} fill="#9DBE9B" />
      <rect x={0} y={groundY} width={W} height={H - groundY} fill="#7FA86B" />
      <rect x={0} y={groundY} width={W} height={26} fill="#67945A" />
    </svg>
    {children}
  </AbsoluteFill>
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

const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Forest f={f}>
      <PineTreeAsset x={-40} y={430} w={300} sway={Math.sin(f / 26) * 0.8} />
      <PineTreeAsset x={820} y={400} w={320} sway={Math.sin(f / 26 + 2) * 0.8} />
      <PineTreeAsset x={640} y={560} w={230} sway={Math.sin(f / 26 + 4) * 0.9} />
      <Title f={f} at={-10} y={64} text="965 HEKTARE?!" size={104} />
      <MushroomClusterAsset x={250} y={1010} w={580} grow={0.86 + spr(f, 6, 12, 120) * 0.14} />
      <Chip f={f} at={86} x={540} y={700} text="BUKAN PAUS BIRU — JAMUR!" bg={AMBER} size={42} />
      <Chip f={f} at={176} x={540} y={806} text="TERSEMBUNYI DI BAWAH HUTAN" size={38} />
      <KejapAt x={-130} y={1330} w={400} mood="takjub" from={0} />
    </Forest>
  );
};

const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const ha = Math.round(lin(f, 190, 300, 0, 965));
  const fields = Math.round(lin(f, 330, 420, 0, 1350));
  const blob = spr(f, 60, 13, 90);
  return (
    <Forest f={f} groundY={1700}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={60} text="HUTAN NASIONAL MALHEUR, OREGON" size={52} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M540 330 C800 300 960 520 920 790 C880 1060 700 1240 470 1210 C240 1180 120 980 150 720 C180 470 300 355 540 330 Z"
          fill="#B7D69A" stroke={SAGE_D} strokeWidth={8} strokeDasharray="22 16" opacity={blob} />
        {Array.from({length: 26}).map((_, i) => {
          const px = 230 + random(`p2x${i}`) * 620, py = 430 + random(`p2y${i}`) * 700;
          return <path key={i} d={`M${px} ${py - 34} L${px + 26} ${py + 22} L${px - 26} ${py + 22} Z`} fill="#2E6B4F" opacity={0.75 * blob} />;
        })}
        <circle cx={540} cy={770} r={16 + Math.sin(f / 8) * 4} fill={AMBER} stroke={GREEN} strokeWidth={5} opacity={blob} />
      </svg>
      <Chip f={f} at={120} x={540} y={1320} text="1 INDIVIDU GENETIK · ARMILLARIA OSTOYAE" size={33} />
      <Chip f={f} at={215} x={440} y={1432} text={`WILAYAH SEBARAN ${ha} HEKTARE`} bg={AMBER} size={44} />
      <Chip f={f} at={350} x={440} y={1552} text={`±${fields.toLocaleString('id-ID')} LAPANGAN SEPAK BOLA`} size={40} />
      <KejapAt x={800} y={1400} w={340} mood="mikir" from={242} />
    </Forest>
  );
};

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const grow = lin(f, 120, 400, 0, 1);
  const nodes = Array.from({length: 22}).map((_, i) => ({
    x: 90 + random(`m3x${i}`) * 900, y: 1080 + random(`m3y${i}`) * 560,
  }));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={900} fill={SKY} />
        <rect x={0} y={0} width={W} height={900} fill={BEIGE} opacity={0.4} />
        <rect x={0} y={900} width={W} height={1020} fill={SOIL} />
        <rect x={0} y={900} width={W} height={120} fill={SOIL_D} />
        <rect x={0} y={874} width={W} height={30} fill="#67945A" />
        {nodes.map((n, i) => {
          const m = nodes[(i * 7 + 3) % nodes.length];
          return <path key={i} d={`M${n.x} ${n.y} Q${(n.x + m.x) / 2} ${(n.y + m.y) / 2 - 60} ${m.x} ${m.y}`}
            fill="none" stroke="#F3E3C2" strokeWidth={5} strokeLinecap="round" opacity={0.85 * grow} />;
        })}
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={7 + (i % 3) * 3} fill="#FFF6DE" opacity={grow} />
        ))}
        {[210, 540, 870].map((x, i) => (
          <path key={i} d={`M${x} 900 C${x - 70} 1010 ${x - 120} 1080 ${x - 170} 1160 M${x} 900 C${x} 1030 ${x - 10} 1120 ${x - 30} 1220 M${x} 900 C${x + 70} 1010 ${x + 120} 1080 ${x + 170} 1160`}
            fill="none" stroke="#6B4A2F" strokeWidth={13} strokeLinecap="round" />
        ))}
      </svg>
      <Title f={f} at={8} y={58} text="YANG TERLIHAT CUMA SEDIKIT" size={58} />
      <PineTreeAsset x={60} y={300} w={280} sway={Math.sin(f / 26) * 0.8} />
      <PineTreeAsset x={400} y={260} w={300} sway={Math.sin(f / 26 + 2) * 0.8} />
      <PineTreeAsset x={740} y={300} w={280} sway={Math.sin(f / 26 + 4) * 0.8} />
      <MushroomClusterAsset x={700} y={730} w={300} grow={spr(f, 40, 11, 150)} />
      <Chip f={f} at={150} x={540} y={1280} text="JARINGAN UTAMA: MISELIUM" bg={AMBER} size={42} />
      <Chip f={f} at={330} x={540} y={1400} text="SEBAGIAN BESAR ±1 METER DI BAWAH TANAH" size={36} />
      <KejapAt x={-120} y={1460} w={360} mood="takjub" from={676} />
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const cols = [AMBER, TEAL, RED, '#7A5FA8', '#4E7FB8'];
  const dots = Array.from({length: 112}).map((_, i) => {
    const grp = i < 64 ? 0 : 1 + (i % 4);
    const cx = grp === 0 ? 540 : [215, 865, 250, 840][grp - 1];
    const cy = grp === 0 ? 760 : [470, 470, 1080, 1080][grp - 1];
    return {x: cx + (random(`d4x${i}`) - 0.5) * (grp === 0 ? 640 : 230),
            y: cy + (random(`d4y${i}`) - 0.5) * (grp === 0 ? 560 : 220), grp};
  });
  const reveal = lin(f, 190, 330, 0, 1);
  const span = lin(f, 400, 500, 0, 1);
  return (
    <Forest f={f} groundY={1700}>
      <Title f={f} at={8} y={58} text="112 SAMPEL DIUJI DNA" size={62} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={90} y={300} width={900} height={980} rx={40} fill="rgba(255,246,222,0.92)" />
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={13} fill={reveal > (i % 10) / 12 ? cols[d.grp] : '#9DB4A6'}
            stroke={GREEN} strokeWidth={3} opacity={lin(f, 30 + i * 1.2, 60 + i * 1.2, 0, 1)} />
        ))}
        <path d="M235 1010 L845 510" stroke={RED} strokeWidth={9} strokeDasharray="20 14" strokeLinecap="round" opacity={span} />
        <circle cx={235} cy={1010} r={18} fill={RED} opacity={span} />
        <circle cx={845} cy={510} r={18} fill={RED} opacity={span} />
      </svg>
      <Chip f={f} at={250} x={450} y={1340} text="TERNYATA CUMA 5 INDIVIDU GENETIK" bg={AMBER} size={40} />
      <Chip f={f} at={440} x={450} y={1458} text="TERBESAR: SAMPEL TERJAUH 3,8 KM" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={560} x={450} y={1576} text="BUKAN RIBUAN JAMUR TERPISAH" size={38} />
      <KejapAt x={810} y={1420} w={330} mood="mikir" from={1149} />
    </Forest>
  );
};

const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const age = lin(f, 60, 240, 0, 1);
  const dead = lin(f, 470, 620, 0, 1);
  return (
    <Forest f={f}>
      <Title f={f} at={8} y={58} text="UMUR & BERATNYA ESTIMASI" size={58} />
      <div style={{position: 'absolute', left: 90, top: 250, width: 900, background: 'rgba(255,246,222,0.96)',
        borderRadius: 36, padding: '40px 48px', boxShadow: '0 16px 40px rgba(31,42,36,0.28)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 74, color: GREEN, textAlign: 'center', lineHeight: 1.1}}>
          1.900–8.650 <span style={{fontSize: 44}}>TAHUN</span>
        </div>
        <div style={{marginTop: 30, height: 32, borderRadius: 999, background: '#D8E6DA', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 32, width: `${age * 100}%`, borderRadius: 999, background: TEAL}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 33, color: SAGE_D, textAlign: 'center', marginTop: 16}}>
          bergantung asumsi rambat 0,2–1 meter/tahun
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 64, color: GREEN, textAlign: 'center', marginTop: 34,
          opacity: lin(f, 290, 325, 0, 1), lineHeight: 1.1}}>
          7.500–35.000 <span style={{fontSize: 40}}>TON AS</span>
        </div>
      </div>
      <PineTreeAsset x={120} y={820} w={300} dead={dead} sway={Math.sin(f / 26) * 0.7} />
      <PineTreeAsset x={660} y={820} w={300} dead={lin(f, 520, 660, 0, 1)} sway={Math.sin(f / 26 + 3) * 0.7} />
      <MushroomClusterAsset x={390} y={1240} w={320} grow={0.7 + dead * 0.3} />
      <Chip f={f} at={500} x={610} y={1600} text="MENGINFEKSI AKAR · MEMBUNUH PERLAHAN" bg={RED} color={CREAM} size={36} />
      <KejapAt x={-120} y={1400} w={350} mood="skeptis" from={1803} />
    </Forest>
  );
};

const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const barP = lin(f, 90, 220, 0, 1);
  const barJ = lin(f, 240, 330, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={1150} fill={SKY} />
        <rect x={0} y={0} width={W} height={1150} fill={BEIGE} opacity={0.35} />
        <rect x={0} y={1150} width={W} height={770} fill="#2A6B8A" />
        <path d={`M0 1152 C180 ${1132 + Math.sin(f / 14) * 8} 360 1172 540 1152 C720 1132 900 1172 1080 1152 L1080 1190 L0 1190 Z`} fill="#BFE3EC" opacity={0.9} />
      </svg>
      <WaveWash f={f} />
      <Title f={f} at={6} y={58} text="GELAR “TERBESAR” PERLU HATI-HATI" size={54} />
      <div style={{position: 'absolute', left: 90, top: 240, width: 900, background: 'rgba(255,246,222,0.96)',
        borderRadius: 36, padding: '38px 48px', boxShadow: '0 16px 40px rgba(31,42,36,0.28)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>Padang lamun Posidonia, Australia</div>
        <div style={{marginTop: 16, height: 44, borderRadius: 999, background: '#D8E6DA'}}>
          <div style={{height: 44, width: `${barP * 100}%`, borderRadius: 999, background: TEAL}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color: TEAL, marginTop: 12}}>±200 km² — jauh lebih luas</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, marginTop: 34}}>Jamur Oregon</div>
        <div style={{marginTop: 16, height: 44, borderRadius: 999, background: '#D8E6DA'}}>
          <div style={{height: 44, width: `${Math.max(barJ * 4.8, barJ > 0 ? 3 : 0)}%`, borderRadius: 999, background: AMBER}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color: AMBER, marginTop: 12}}>965 hektare = 9,65 km²</div>
      </div>
      {[120, 330, 540, 750].map((x, i) => (
        <SeagrassAsset key={i} x={x} y={1420 + (i % 2) * 60} w={230} sway={Math.sin(f / 18 + i * 1.7)} />
      ))}
      <Chip f={f} at={360} x={540} y={1270} text="JUARA SEBARAN JAMUR + ESTIMASI BIOMASSA" bg={AMBER} size={36} />
      <KejapAt x={800} y={1420} w={340} mood="senang" from={2492} />
      <div style={{position: 'absolute', left: 90, top: 1752, width: W - 180, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_D, opacity: lin(f, 430, 465, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Oregon Encyclopedia · Guinness World Records · Schmitt &amp; Tatum 2008
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 86, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 242, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 457, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 676, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 826, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1149, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1399, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1803, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2093, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2492, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2852, file: 'sfx/ding.wav', vol: 0.95},
  {at: 3078, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 3086, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
