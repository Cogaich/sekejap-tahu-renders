import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, MoonAsset, SunAsset, EarthAxisAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C65B3F', GOLD = '#FFC93C', TEAL = '#2E8C83', NIGHT = '#14202E', NIGHT2 = '#1D3049';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(10,16,24,0.45)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 4px 18px rgba(10,16,24,0.55)'}}>{text}</div>
);

const Stars: React.FC<{f: number; n?: number; maxY?: number}> = ({f, n = 70, maxY = 1300}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    {Array.from({length: n}).map((_, i) => {
      const x = random(`stx${i}`) * W, y = random(`sty${i}`) * maxY;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 22 + i * 1.7));
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#FFF6DE" opacity={tw * 0.9} />;
    })}
  </svg>
);

const NightSea: React.FC<{f: number; children: React.ReactNode; seaY?: number}> = ({f, children, seaY = 1400}) => (
  <AbsoluteFill style={{background: NIGHT}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={0} y={0} width={W} height={seaY} fill={NIGHT} />
      <rect x={0} y={seaY - 420} width={W} height={420} fill={NIGHT2} opacity={0.65} />
      <rect x={0} y={seaY} width={W} height={H - seaY} fill="#1E4A63" />
      {[0, 1, 2, 3].map((r) => (
        <path key={r} d={`M0 ${seaY + 40 + r * 110} C180 ${seaY + 10 + r * 110 + Math.sin(f / 16 + r) * 9} 360 ${seaY + 70 + r * 110} 540 ${seaY + 40 + r * 110} C720 ${seaY + 10 + r * 110} 900 ${seaY + 70 + r * 110} 1080 ${seaY + 40 + r * 110}`}
          fill="none" stroke="#7FB6CC" strokeWidth={6} strokeLinecap="round" opacity={0.55 - r * 0.1} />
      ))}
    </svg>
    <Stars f={f} maxY={seaY - 60} />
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

// S1 hook: Bulan besar + pasang menyusut <1/3 (frame 0 objek + angka)
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const shrink = lin(f, 95, 160, 1, 0.3);
  return (
    <NightSea f={f}>
      <Title f={f} at={-10} y={64} text="BULAN LENYAP MALAM INI?!" size={82} />
      <MoonAsset x={470} y={300} d={520} glow opacity={1 - lin(f, 150, 185, 0, 0.55)} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={120} y={1010} width={54} height={400} rx={16} fill={CREAM} opacity={0.95} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={120} y={1010 + i * 100} width={54} height={10} fill={GREEN} opacity={0.5} />
        ))}
        <rect x={196} y={1410 - 380 * shrink} width={300} height={380 * shrink} rx={18} fill={TEAL} opacity={0.95} />
        <path d={`M496 1410 L496 ${1410 - 380 * shrink}`} stroke={GOLD} strokeWidth={8} strokeDasharray="14 10" />
      </svg>
      <Chip f={f} at={70} x={700} y={1080} text="PASANG TIDAK IKUT HILANG" size={40} />
      <Chip f={f} at={120} x={700} y={1200} text="RENTANGNYA < 1/3" bg={AMBER} size={48} />
      <KejapAt x={-120} y={1420} w={390} mood="takjub" from={0} />
    </NightSea>
  );
};

// S2 langit: Bulan lenyap + massanya, andaian mustahil, jeda 1,3 detik
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const vanish = lin(f, 55, 80, 1, 0);
  const ring = lin(f, 70, 150, 0, 1);
  const secs = (lin(f, 300, 395, 0, 1.3)).toFixed(1).replace('.', ',');
  return (
    <NightSea f={f} seaY={1620}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={60} text="LENYAP BESERTA MASSANYA" size={66} />
      <MoonAsset x={290} y={330} d={500} glow opacity={vanish} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={540} cy={580} r={120 + ring * 330} fill="none" stroke={GOLD} strokeWidth={9}
          opacity={(1 - ring) * 0.95} />
        <circle cx={540} cy={580} r={70 + ring * 210} fill="none" stroke={CREAM} strokeWidth={6}
          opacity={(1 - ring) * 0.8} />
        {vanish < 0.05 && (
          <g opacity={lin(f, 90, 115, 0, 1)}>
            <circle cx={540} cy={580} r={215} fill="none" stroke="#7FB6CC" strokeWidth={6} strokeDasharray="20 16" />
          </g>
        )}
      </svg>
      <Chip f={f} at={140} x={540} y={960} text="ANDAIAN MUSTAHIL" bg={RED} color={CREAM} size={46} />
      <Chip f={f} at={215} x={540} y={1080} text="BUKAN BUMI SEJAK AWAL TANPA BULAN" size={37} />
      <Chip f={f} at={310} x={470} y={1240} text={`GRAVITASI TERASA ±${secs} DETIK KEMUDIAN`} bg={AMBER} size={40} />
      <KejapAt x={800} y={1380} w={340} mood="mikir" from={179} />
    </NightSea>
  );
};

// S3 pantai: bar tarikan Bulan >2x Matahari, rentang pasang menyusut
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const barM = lin(f, 120, 230, 0, 1);
  const barS = lin(f, 230, 320, 0, 1);
  const range = lin(f, 360, 480, 1, 0.3);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={1080} fill="#BFE3EC" />
        <rect x={0} y={0} width={W} height={1080} fill={BEIGE} opacity={0.4} />
        <path d="M0 1080 L1080 1080 L1080 1920 L0 1920 Z" fill="#2A6B8A" />
        <path d="M0 1080 L430 1080 C330 1300 260 1560 300 1920 L0 1920 Z" fill="#F0D9A8" />
        <path d={`M300 1920 C270 1620 330 1330 430 1080`} fill="none" stroke="#FFF6DE" strokeWidth={16} opacity={0.9} />
      </svg>
      <Title f={f} at={8} y={58} text="EFEKNYA TERLIHAT DI PANTAI" color={GREEN} size={62} />
      <div style={{position: 'absolute', left: 90, top: 230, width: 900, background: 'rgba(255,246,222,0.97)',
        borderRadius: 36, padding: '38px 48px', boxShadow: '0 16px 40px rgba(31,42,36,0.28)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>Tarikan pasang Bulan (NOAA)</div>
        <div style={{marginTop: 14, height: 46, borderRadius: 999, background: '#D8E6DA'}}>
          <div style={{height: 46, width: `${barM * 100}%`, borderRadius: 999, background: '#4E7FB8'}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, marginTop: 30}}>Tarikan pasang Matahari</div>
        <div style={{marginTop: 14, height: 46, borderRadius: 999, background: '#D8E6DA'}}>
          <div style={{height: 46, width: `${barS * 42}%`, borderRadius: 999, background: AMBER}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: RED, marginTop: 22, opacity: lin(f, 300, 330, 0, 1)}}>
          Bulan &gt; 2× Matahari
        </div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={640} y={1560 - 330 * range} width={330} height={330 * range} rx={20} fill={TEAL} opacity={0.95} />
        <path d="M610 1230 L1000 1230" stroke={RED} strokeWidth={8} strokeDasharray="16 12" />
      </svg>
      <SunAsset x={760} y={1130} d={190} opacity={lin(f, 330, 365, 0, 1)} />
      <Chip f={f} at={400} x={540} y={1660} text="LAUT TETAP NAIK-TURUN, RENTANG < 1/3" bg={AMBER} size={39} />
      <Chip f={f} at={480} x={540} y={1778} text="BERBEDA DI TIAP PANTAI" size={37} />
      <KejapAt x={-40} y={1180} w={350} mood="default" from={616} />
    </AbsoluteFill>
  );
};

// S4 malam gelap: cahaya Bulan hilang, gerhana tak ada, hari tetap 24 jam
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const hand = lin(f, 200, 420, 0, 360);
  return (
    <NightSea f={f} seaY={1580}>
      <Title f={f} at={8} y={58} text="MALAM KEHILANGAN CAHAYA BULAN" size={58} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={300} cy={420} r={150} fill="none" stroke="#7FB6CC" strokeWidth={7} strokeDasharray="20 16" opacity={0.9} />
        <path d="M195 315 L405 525 M405 315 L195 525" stroke={RED} strokeWidth={16} strokeLinecap="round"
          opacity={lin(f, 90, 125, 0, 1)} />
        <circle cx={760} cy={560} r={185} fill={CREAM} opacity={0.97} />
        <circle cx={760} cy={560} r={185} fill="none" stroke={AMBER} strokeWidth={10} />
        {Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={760 + Math.cos(a) * 148} cy={560 + Math.sin(a) * 148} r={i % 3 === 0 ? 11 : 6} fill={GREEN} />;
        })}
        <line x1={760} y1={560} x2={760 + Math.sin(hand * Math.PI / 180) * 128} y2={560 - Math.cos(hand * Math.PI / 180) * 128}
          stroke={GREEN} strokeWidth={15} strokeLinecap="round" />
        <line x1={760} y1={560} x2={760 + Math.sin(hand / 12 * Math.PI / 180) * 92} y2={560 - Math.cos(hand / 12 * Math.PI / 180) * 92}
          stroke={AMBER} strokeWidth={19} strokeLinecap="round" />
        <circle cx={760} cy={560} r={17} fill={GREEN} />
      </svg>
      <Chip f={f} at={120} x={300} y={680} text="GERHANA TIDAK LAGI" bg={RED} color={CREAM} size={38} />
      <Chip f={f} at={215} x={700} y={880} text="HARI TETAP ±24 JAM" bg={AMBER} size={48} />
      <Chip f={f} at={330} x={540} y={1030} text="PENGEREMAN BULAN BERHENTI" size={40} />
      <Chip f={f} at={405} x={540} y={1150} text="TERSISA PENGEREMAN MATAHARI, LEBIH LEMAH" size={36} />
      <KejapAt x={-110} y={1300} w={360} mood="skeptis" from={1143} />
    </NightSea>
  );
};

// S5 sumbu Bumi: miring ±23°, stabil vs zona kacau 0-85°
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const fan = lin(f, 330, 520, 0, 1);
  const wob = Math.sin(f / 30) * (1.3 + fan * 7);
  return (
    <AbsoluteFill style={{background: NIGHT}}>
      <Stars f={f} maxY={1500} />
      <Title f={f} at={8} y={58} text="DAMPAK TERPANJANGNYA PELAN" size={62} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M540 830 L${540 - 460 * fan} ${830 - 560 * fan} A730 730 0 0 1 ${540 + 480 * fan} ${830 - 540 * fan} Z`}
          fill={RED} opacity={0.28 * fan} />
        <path d="M540 830 L250 300" stroke={TEAL} strokeWidth={8} strokeDasharray="16 12" opacity={lin(f, 180, 230, 0, 1)} />
        <path d="M540 830 L830 300" stroke={TEAL} strokeWidth={8} strokeDasharray="16 12" opacity={lin(f, 180, 230, 0, 1)} />
      </svg>
      <EarthAxisAsset x={240} y={530} d={600} tilt={23.4} wobble={wob} />
      <Chip f={f} at={90} x={540} y={1260} text="SUMBU MIRING ±23°" bg={AMBER} size={46} />
      <Chip f={f} at={230} x={540} y={1380} text="DENGAN BULAN: VARIASI ±1,3° (MODEL LASKAR)" bg={TEAL} color={CREAM} size={37} />
      <Chip f={f} at={420} x={540} y={1500} text="TANPA BULAN: ZONA KACAU HAMPIR 0–85°" bg={RED} color={CREAM} size={39} />
      <KejapAt x={790} y={1560} w={330} mood="mikir" from={1611} />
    </AbsoluteFill>
  );
};

// S6 zona kemungkinan bukan ramalan + sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const fan = lin(f, 60, 200, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={6} y={58} text="ZONA KEMUNGKINAN, BUKAN RAMALAN" color={GREEN} size={58} />
      <div style={{position: 'absolute', left: 90, top: 230, width: 900, background: 'rgba(255,246,222,0.97)',
        borderRadius: 36, padding: '38px 48px', boxShadow: '0 16px 40px rgba(31,42,36,0.28)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, textAlign: 'center', lineHeight: 1.25}}>
          Simulasi Lissauer dkk.: kemiringan menjelajah
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 78, color: AMBER, textAlign: 'center', marginTop: 14, lineHeight: 1.1}}>
          20–25°
        </div>
        <svg width={804} height={230} style={{display: 'block', margin: '10px auto 0'}}>
          <path d={`M402 220 L${402 - 300 * fan} ${220 - 190 * fan} A360 360 0 0 1 ${402 + 300 * fan} ${220 - 190 * fan} Z`}
            fill={TEAL} opacity={0.35} />
          <line x1={402} y1={220} x2={402 - 95} y2={35} stroke={AMBER} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
          <circle cx={402} cy={220} r={15} fill={GREEN} />
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 35, color: SAGE_D, textAlign: 'center'}}>
          selama ratusan juta tahun
        </div>
      </div>
      <Chip f={f} at={250} x={540} y={1180} text="MUSIM TIDAK BERUBAH BESOK" bg={TEAL} color={CREAM} size={44} />
      <Chip f={f} at={335} x={540} y={1310} text="PENSTABIL JANGKA PANJANGNYA HILANG" bg={RED} color={CREAM} size={40} />
      <KejapAt x={330} y={1400} w={420} mood="senang" from={2240} />
      <div style={{position: 'absolute', left: 60, top: 1778, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_D, opacity: lin(f, 350, 385, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: NOAA · NASA · Laskar dkk. 1993 · Lissauer dkk. 2011
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 120, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 179, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 249, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 616, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 916, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1143, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1358, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1611, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2031, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2240, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2575, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2666, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2674, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
