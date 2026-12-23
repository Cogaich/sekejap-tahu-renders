import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, HippoAsset, SunAsset, MoonAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C65B3F', ORANGE = '#E07B2E', BROWN = '#7A4A26', TEAL = '#2E8C83', RIVER = '#2A7B96', SKY = '#BFE3EC';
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
// warna sekresi: bening -> merah-oranye -> cokelat mengikuti progres adegan
const secColor = (p: number) => (p < 0.55 ? mix('#DFF2EE', '#D94F26', p / 0.55) : mix('#D94F26', BROWN, (p - 0.55) / 0.45));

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
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 38}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 66}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 3px 0 rgba(255,246,222,0.85)'}}>{text}</div>
);

const RiverBank: React.FC<{f: number; children: React.ReactNode; waterY?: number; night?: number}> =
({f, children, waterY = 1330, night = 0}) => (
  <AbsoluteFill style={{background: BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={0} y={0} width={W} height={waterY} fill={mix('#BFE3EC', '#14202E', night)} />
      <rect x={0} y={0} width={W} height={waterY} fill={BEIGE} opacity={0.35 * (1 - night)} />
      {/* pepohonan tepi sungai */}
      {[45, 1035].map((tx, i) => (
        <g key={i} opacity={0.9}>
          <rect x={tx - 13} y={waterY - 330} width={26} height={340} rx={10} fill={mix('#6B4A2F', '#2A2118', night)} />
          <circle cx={tx} cy={waterY - 400} r={118 - (i % 2) * 26} fill={mix('#3E7D52', '#1D3325', night)} />
          <circle cx={tx - 74} cy={waterY - 330} r={76} fill={mix('#4C9263', '#24402E', night)} />
          <circle cx={tx + 76} cy={waterY - 336} r={70} fill={mix('#35704A', '#1D3325', night)} />
        </g>
      ))}
      {/* bantaran lumpur */}
      <path d={`M0 ${waterY} L1080 ${waterY} L1080 ${waterY + 120} C760 ${waterY + 60} 320 ${waterY + 150} 0 ${waterY + 90} Z`} fill={mix('#C8A06B', '#4A3A28', night)} />
      <rect x={0} y={waterY + 80} width={W} height={H - waterY} fill={mix(RIVER, '#16303F', night)} />
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M0 ${waterY + 170 + r * 120} C180 ${waterY + 140 + r * 120 + Math.sin(f / 16 + r) * 9} 360 ${waterY + 200 + r * 120} 540 ${waterY + 170 + r * 120} C720 ${waterY + 140 + r * 120} 900 ${waterY + 200 + r * 120} 1080 ${waterY + 170 + r * 120}`}
          fill="none" stroke="#A8D8E4" strokeWidth={6} strokeLinecap="round" opacity={(0.55 - r * 0.12) * (1 - night * 0.5)} />
      ))}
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

// S1 hook: kuda nil + cairan bening berubah merah-oranye (frame 0 objek)
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const p = lin(f, D * 0.18, D * 0.85, 0, 0.62);
  return (
    <RiverBank f={f}>
      <SunAsset x={830} y={70} d={190} opacity={0.95} />
      <Title f={f} at={-10} y={70} text="BUKAN KERINGAT DARAH?!" size={84} />
      <HippoAsset x={70} y={560} w={940} secrete={lin(f, 6, 40, 0.25, 1)} secColor={secColor(p)} />
      <Chip f={f} at={D * 0.30} x={540} y={1220} text="CAIRANNYA KELUAR BENING" size={42} />
      <Chip f={f} at={D * 0.62} x={540} y={1352} text="LALU BERUBAH MERAH-ORANYE" bg={RED} color={CREAM} size={44} />
      <KejapAt x={-110} y={1480} w={370} mood="takjub" from={cues.absStarts[0]} />
    </RiverBank>
  );
};

// S2 tepi sungai: naik ke daratan, bening -> merah-oranye -> cokelat
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const rise = lin(f, 10, D * 0.35, 130, 0);
  const p = lin(f, D * 0.25, D * 0.95, 0, 1);
  return (
    <RiverBank f={f}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={64} text="BARU NAIK KE DARATAN" size={66} />
      <div style={{position: 'absolute', left: 0, top: rise}}>
        <HippoAsset x={90} y={600} w={900} secrete={lin(f, D * 0.2, D * 0.45, 0, 1)} secColor={secColor(p)} />
      </div>
      <Chip f={f} at={D * 0.38} x={540} y={1240} text="CAIRAN BENING MEREMBES KELUAR" size={40} />
      <Chip f={f} at={D * 0.62} x={540} y={1370} text="MERAH-ORANYE DALAM HITUNGAN MENIT" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.84} x={540} y={1500} text="LALU BERANGSUR COKELAT" bg={BROWN} color={CREAM} size={42} />
      <KejapAt x={820} y={1630} w={320} mood="default" from={cues.absStarts[1]} />
    </RiverBank>
  );
};

// S3 potongan kulit: kelenjar dalam -> lubang kulit; dua pigmen 2004
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const flow = lin(f, D * 0.18, D * 0.5, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={64} text="BUKAN DARAH, BUKAN PERSIS KERINGAT" size={56} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {/* lapisan kulit */}
        <rect x={90} y={300} width={900} height={150} rx={28} fill="#9C8C7B" />
        <rect x={90} y={450} width={900} height={330} rx={28} fill="#C8A88E" />
        <rect x={90} y={780} width={900} height={120} rx={28} fill="#A87F5F" />
        {/* kelenjar besar & dalam */}
        {[300, 540, 780].map((cx, i) => (
          <g key={i}>
            <ellipse cx={cx} cy={700} rx={105} ry={88} fill="#E8B4A0" stroke="#B97E63" strokeWidth={7} />
            <ellipse cx={cx} cy={700} rx={58} ry={44} fill="#D98E72" opacity={0.85} />
            <path d={`M${cx} 625 C${cx - 14} 540 ${cx + 14} 470 ${cx} ${450 - flow * 130}`}
              fill="none" stroke={i === 1 ? RED : ORANGE} strokeWidth={17} strokeLinecap="round"
              strokeDasharray="26 18" strokeDashoffset={-f * 2.2} opacity={flow} />
            <circle cx={cx} cy={318} r={17} fill="#5C5148" />
            <path d={`M${cx} 300 q16 24 0 42 q-16 -18 0 -42 Z`} fill={i === 1 ? RED : ORANGE} opacity={flow} />
          </g>
        ))}
      </svg>
      <Chip f={f} at={D * 0.14} x={540} y={950} text="KELENJAR KULIT LEBIH BESAR & DALAM" size={40} />
      <Chip f={f} at={D * 0.34} x={540} y={1076} text="KELUAR LEWAT LUBANG-LUBANG KULIT" size={40} />
      {/* dua botol pigmen */}
      <div style={{position: 'absolute', left: 90, top: 1210, width: 900, display: 'flex', gap: 36,
        opacity: lin(f, D * 0.55, D * 0.65, 0, 1), transform: `translateY(${(1 - lin(f, D * 0.55, D * 0.7, 0, 1)) * 60}px)`}}>
        {[{c: '#C22E1F', n: 'ASAM HIPPOSUDORAT', s: 'pigmen merah'}, {c: ORANGE, n: 'NORHIPPOSUDORAT', s: 'pigmen oranye'}].map((v, i) => (
          <div key={i} style={{flex: 1, background: CREAM, borderRadius: 34, padding: '30px 24px',
            boxShadow: '0 16px 40px rgba(31,42,36,0.25)', textAlign: 'center'}}>
            <svg width={110} height={150} viewBox="0 0 110 150" style={{display: 'block', margin: '0 auto'}}>
              <rect x={38} y={4} width={34} height={26} rx={6} fill={GREEN} />
              <path d="M42 30 L68 30 L86 66 L86 136 Q86 146 76 146 L34 146 Q24 146 24 136 L24 66 Z" fill="#DCEFEA" />
              <path d="M24 62 L86 62 L86 136 Q86 146 76 146 L34 146 Q24 146 24 136 Z" fill={v.c} />
            </svg>
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 37, color: GREEN, marginTop: 14, lineHeight: 1.2}}>{v.n}</div>
            <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 33, color: SAGE_D}}>{v.s}</div>
          </div>
        ))}
      </div>
      <Chip f={f} at={D * 0.80} x={540} y={1690} text="DIISOLASI 2004 · KEBUN BINATANG UENO" size={36} />
      <KejapAt x={-150} y={1500} w={300} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 UV + bakteri lab, pagar belum terbukti di alam liar
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const shield = lin(f, D * 0.16, D * 0.4, 0, 1);
  const inhibit = lin(f, D * 0.45, D * 0.68, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={760} fill={SKY} />
        <rect x={0} y={0} width={W} height={760} fill={BEIGE} opacity={0.35} />
        {/* sinar UV */}
        {[190, 360, 540, 720, 890].map((x, i) => (
          <path key={i} d={`M${x} 210 L${x - 70} ${640 - shield * 90}`} stroke="#8E6BC8" strokeWidth={13}
            strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-f * 3} opacity={0.9} />
        ))}
        {/* lapisan pigmen di kulit */}
        <path d="M90 700 C320 620 760 620 990 700 L990 790 C760 720 320 720 90 790 Z" fill={RED} opacity={0.35 + shield * 0.6} />
        <path d="M90 790 C320 720 760 720 990 790 L990 900 L90 900 Z" fill="#9C8C7B" />
      </svg>
      <SunAsset x={880} y={36} d={165} />
      <Title f={f} at={8} y={70} text="PIGMENNYA MENYERAP ULTRAVIOLET" size={58} />
      <Chip f={f} at={D * 0.30} x={540} y={930} text="LAPISAN PIGMEN DI KULIT" bg={RED} color={CREAM} size={42} />
      {/* cawan lab bakteri */}
      <div style={{position: 'absolute', left: 190, top: 1050, width: 700, background: CREAM, borderRadius: 38,
        padding: '34px 40px', boxShadow: '0 16px 40px rgba(31,42,36,0.25)', opacity: lin(f, D * 0.42, D * 0.52, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, textAlign: 'center'}}>
          Uji laboratorium
        </div>
        <svg width={620} height={250} viewBox="0 0 620 250" style={{display: 'block', margin: '8px auto 0'}}>
          <ellipse cx={310} cy={128} rx={290} ry={108} fill="#EAF4EF" stroke={TEAL} strokeWidth={8} />
          <ellipse cx={310} cy={128} rx={120} ry={46} fill={RED} opacity={0.25 + inhibit * 0.55} />
          {Array.from({length: 26}).map((_, i) => {
            const a = (i / 26) * Math.PI * 2, r = 150 + (i % 4) * 34;
            const bx = 310 + Math.cos(a) * r, by = 128 + Math.sin(a) * r * 0.36;
            const dead = inhibit > (i % 5) / 5;
            return <g key={i} opacity={dead ? 0.25 : 1}>
              <rect x={bx - 22} y={by - 8} width={44} height={16} rx={8} fill={TEAL} transform={`rotate(${(i * 37) % 70 - 35} ${bx} ${by})`} />
            </g>;
          })}
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: RED, textAlign: 'center', lineHeight: 1.25}}>
          Pigmen merah menghambat<br />2 jenis bakteri tertentu
        </div>
      </div>
      <Chip f={f} at={D * 0.78} x={540} y={1680} text="BELUM TERBUKTI DI ALAM LIAR" bg={AMBER} size={42} />
      <KejapAt x={-150} y={1430} w={320} mood="skeptis" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 siang berendam -> malam merumput
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const night = lin(f, D * 0.52, D * 0.72, 0, 1);
  const sink = lin(f, D * 0.1, D * 0.35, 0, 150) * (1 - night);
  return (
    <RiverBank f={f} night={night}>
      {night < 0.6 && <SunAsset x={875} y={250} d={165} opacity={1 - night} />}
      {night > 0.3 && <MoonAsset x={875} y={255} d={150} glow opacity={night} />}
      <Title f={f} at={8} y={70} text="KULIT TEBAL, TETAP BISA TERBAKAR" color={mix(GREEN, CREAM, night)} size={60} />
      <div style={{position: 'absolute', left: 0, top: sink}}>
        <HippoAsset x={90} y={640} w={900} secrete={0.85} secColor={mix('#D94F26', BROWN, night * 0.7)} />
      </div>
      {/* garis air/lumpur saat berendam */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - night}}>
        <path d={`M0 ${1210 + Math.sin(f / 14) * 8} C240 ${1170} 480 ${1250} 720 ${1210} C880 ${1184} 1000 ${1226} 1080 ${1210} L1080 1920 L0 1920 Z`}
          fill={RIVER} opacity={0.82} />
      </svg>
      <div style={{opacity: 1 - night}}>
        <Chip f={f} at={D * 0.16} x={540} y={1280} text="PERMUKAAN KULITNYA MUDAH KERING" size={40} />
        <Chip f={f} at={D * 0.34} x={540} y={1410} text="SIANG: BERENDAM DI AIR / BERLUMPUR" bg={TEAL} color={CREAM} size={41} />
      </div>
      <Chip f={f} at={D * 0.74} x={540} y={1410} text="MALAM: KELUAR MERUMPUT" bg={GREEN} color={CREAM} size={44} />
      <KejapAt x={-110} y={1500} w={350} mood="default" from={cues.absStarts[4]} />
    </RiverBank>
  );
};

// S6 rantai pigmen memanjang + bookend + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const chain = lin(f, D * 0.18, D * 0.55, 0, 1);
  const p = lin(f, D * 0.1, D * 0.8, 0.3, 1);
  return (
    <RiverBank f={f}>
      <WaveWash f={f} />
      <Title f={f} at={6} y={64} text="BELUM TENTU LUKA" size={72} />
      <HippoAsset x={70} y={430} w={940} secrete={1} secColor={secColor(p)} />
      {/* rantai pigmen memanjang */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 9}).map((_, i) => {
          const on = chain > i / 9;
          const cx = 190 + i * 88, cy = 1080 + Math.sin(i * 1.15) * 44;
          return <g key={i} opacity={on ? 1 : 0.18}>
            {i > 0 && <line x1={cx - 88} y1={1080 + Math.sin((i - 1) * 1.15) * 44} x2={cx} y2={cy}
              stroke={BROWN} strokeWidth={13} strokeLinecap="round" />}
            <circle cx={cx} cy={cy} r={34} fill={mix('#D94F26', BROWN, i / 8)} stroke={CREAM} strokeWidth={6} />
          </g>;
        })}
      </svg>
      <Chip f={f} at={D * 0.30} x={540} y={1220} text="PIGMEN MEMBENTUK RANTAI LEBIH PANJANG" size={39} />
      <Chip f={f} at={D * 0.58} x={540} y={1345} text="MULAI BENING, BERUBAH DI DEPAN MATAMU" bg={AMBER} size={41} />
      <KejapAt x={375} y={1425} w={330} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1790, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_D, opacity: lin(f, D * 0.72, D * 0.84, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Saikawa dkk. 2004 (Nature) · Science News · Denver Zoo
      </div>
    </RiverBank>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.62), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.62), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.55), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.78), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.74), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.58), file: 'sfx/ding.wav', vol: 0.95},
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
