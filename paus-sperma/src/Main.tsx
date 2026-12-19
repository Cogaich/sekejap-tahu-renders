import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, SpermWhaleAsset, BrainAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C65B3F', GOLD = '#FFC93C', TEAL = '#2E8C83', BLUE = '#2E7FA8', DEEP = '#173A4D', SEA = '#2A6B8A', FOAM = '#BFE3EC';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(23,58,77,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 6px 24px rgba(10,35,50,0.45)'}}>{text}</div>
);

const Sea: React.FC<{seed: string; f: number; children: React.ReactNode}> = ({seed, f, children}) => (
  <AbsoluteFill style={{background: SEA}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={0} y={0} width={W} height={300} fill="#7FC4D8" />
      <rect x={0} y={300} width={W} height={520} fill="#3E86A6" />
      <rect x={0} y={820} width={W} height={560} fill="#27607E" />
      <rect x={0} y={1380} width={W} height={540} fill={DEEP} />
      {[180, 420, 700, 920].map((x, i) => (
        <path key={i} d={`M${x} 290 L${x + 90} 290 L${x - 60} 1150 L${x - 190} 1150 Z`} fill="#FFF3C4" opacity={0.10 + (i % 2) * 0.05} />
      ))}
      <path d={`M0 292 C180 ${272 + Math.sin(f / 14) * 8} 360 312 540 292 C720 272 900 312 1080 292 L1080 330 L0 330 Z`} fill={FOAM} opacity={0.9} />
    </svg>
    {Array.from({length: 30}).map((_, i) => {
      const bx = random(`${seed}x${i}`) * 1000 + 40;
      const by = 380 + ((random(`${seed}y${i}`) * 1400 + f * (1.1 + (i % 4) * 0.35)) % 1450);
      const r = 5 + (i % 4) * 4;
      return <div key={i} style={{position: 'absolute', left: bx, top: by, width: r, height: r, borderRadius: '50%',
        border: '3px solid rgba(191,227,236,0.75)', opacity: 0.35 + (i % 3) * 0.2}} />;
    })}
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

const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Pop', fontWeight: 900, color: FOAM}}>
    {[0, 1, 2].map((i) => {
      const p = ((f + i * 26) % 78) / 78;
      return <div key={i} style={{position: 'absolute', left: p * 70, top: -p * 150, fontSize: 44 + p * 40, opacity: 1 - p}}>Z</div>;
    })}
  </div>
);

const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Sea seed="s1" f={f}>
      <Title f={f} at={-10} y={70} text="TIDUR TEGAK?!" size={92} color={GREEN} />
      <div style={{transform: `translateY(${Math.sin(f / 22) * 12}px)`}}>
        <SpermWhaleAsset x={330} y={430} w={420} eyeClosed={1} sway={Math.sin(f / 30) * 1.6} />
      </div>
      <Zzz f={f} x={760} y={560} />
      <Chip f={f} at={30} x={540} y={1480} text="DIDUGA TIDUR · MELAYANG TEGAK" bg={AMBER} size={40} />
      <KejapAt x={-120} y={1230} w={400} mood="takjub" from={0} />
    </Sea>
  );
};

const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const boatX = lin(f, 330, 560, -520, 640);
  const flip = f > 210;
  return (
    <Sea seed="s2" f={f}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={66} text="BEBERAPA METER DI BAWAH PERMUKAAN" size={52} color={GREEN} />
      <div style={{transform: `translateX(${boatX}px)`}}>
        <svg width={520} height={240} style={{position: 'absolute', left: 0, top: 96}}>
          <path d="M60 170 L460 170 L400 232 L120 232 Z" fill={RED} />
          <rect x={180} y={104} width={170} height={66} rx={12} fill={CREAM} />
          <rect x={210} y={122} width={34} height={30} fill={BLUE} /><rect x={262} y={122} width={34} height={30} fill={BLUE} />
          <path d="M330 104 L330 34 L404 104 Z" fill={CREAM} opacity={0.95} />
        </svg>
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 24) * 10}px)`}}>
        <SpermWhaleAsset x={360} y={470} w={360} eyeClosed={1} flip={flip} sway={Math.sin(f / 30) * 1.4} />
      </div>
      <Chip f={f} at={60} x={540} y={1400} text={flip ? 'KEPALA KE BAWAH' : 'KEPALA KE ATAS'} size={38} />
      <Chip f={f} at={470} x={540} y={1510} text="KAPAL LEWAT DEKAT — TIDAK BEREAKSI" bg={RED} color={CREAM} size={36} />
      <KejapAt x={800} y={1060} w={380} mood="skeptis" from={121} />
    </Sea>
  );
};

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const n59 = Math.round(lin(f, 40, 120, 0, 59));
  const n563 = Math.round(lin(f, 150, 240, 0, 563));
  return (
    <Sea seed="s3" f={f}>
      <Title f={f} at={8} y={66} text="TERCATAT ALAT PEREKAM" size={60} color={GREEN} />
      <div style={{transform: `translateY(${Math.sin(f / 24) * 10}px)`}}>
        <SpermWhaleAsset x={90} y={430} w={330} eyeClosed={1} sway={Math.sin(f / 30) * 1.4} />
      </div>
      <div style={{position: 'absolute', left: 392, top: 700, transform: `scale(${spr(f, 26, 10, 190)})`}}>
        <svg width={130} height={130}>
          <rect x={18} y={38} width={94} height={62} rx={16} fill={AMBER} stroke={GREEN} strokeWidth={6} />
          <circle cx={65} cy={69} r={14} fill={RED} opacity={0.45 + 0.55 * Math.abs(Math.sin(f / 9))} />
          <path d="M65 38 L65 8" stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
        </svg>
      </div>
      <Chip f={f} at={70} x={760} y={520} text={`${n59} PAUS SPERMA`} size={44} />
      <Chip f={f} at={180} x={760} y={660} text={`${n563} JAM DATA`} bg={AMBER} size={44} />
      <Chip f={f} at={300} x={760} y={800} text="31 MELAYANG PASIF" size={40} />
      <Chip f={f} at={390} x={540} y={1300} text="TANPA KLIK BERBURU" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={470} x={540} y={1420} text="PALING SERING 18.00–24.00" size={38} />
      <KejapAt x={700} y={1010} w={360} mood="mikir" from={727} />
    </Sea>
  );
};

const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const bar = lin(f, 60, 200, 0, 1);
  const pct = lin(f, 420, 500, 0, 7.1);
  return (
    <Sea seed="s4" f={f}>
      <Title f={f} at={8} y={66} text="SATU SESI DIAMNYA" size={64} color={GREEN} />
      <div style={{position: 'absolute', left: 90, top: 300, width: 900, background: 'rgba(255,246,222,0.96)',
        borderRadius: 36, padding: '44px 48px', boxShadow: '0 16px 40px rgba(10,35,50,0.35)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 120, color: GREEN, textAlign: 'center', lineHeight: 1}}>
          ±13 <span style={{fontSize: 56}}>MENIT</span>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 36, color: SAGE_D, textAlign: 'center', marginTop: 10}}>
          rata-rata per sesi melayang
        </div>
        <div style={{marginTop: 44, height: 34, borderRadius: 999, background: '#D8E6DA', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, height: 34, width: `${bar * 100}%`, borderRadius: 999, background: TEAL}} />
          <div style={{position: 'absolute', left: `${(13 / 31.5) * 100}%`, top: -12, width: 12, height: 58, borderRadius: 6, background: AMBER}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 600, fontSize: 32, color: SAGE_D, marginTop: 14}}>
          <span>&lt;1 menit</span><span>31,5 menit</span>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, textAlign: 'center', marginTop: 36, opacity: lin(f, 270, 300, 0, 1)}}>
          di permukaan ±8 menit di antaranya
        </div>
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 24) * 9}px)`}}>
        <SpermWhaleAsset x={110} y={1080} w={250} eyeClosed={1} flip sway={Math.sin(f / 30) * 1.4} />
      </div>
      <Chip f={f} at={430} x={680} y={1240} text={`${pct.toFixed(1).replace('.', ',')}% WAKTU PEREKAMAN`} bg={AMBER} size={40} />
      <KejapAt x={690} y={1420} w={340} mood="mikir" from={1269} />
    </Sea>
  );
};

const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Sea seed="s5" f={f}>
      <Title f={f} at={8} y={66} text="TAPI BELUM BUKTI FINAL" size={60} color={GREEN} />
      <div style={{transform: `translateY(${Math.sin(f / 24) * 10}px)`}}>
        <SpermWhaleAsset x={100} y={440} w={340} eyeClosed={1} sway={Math.sin(f / 30) * 1.4} />
      </div>
      <div style={{position: 'absolute', left: 560, top: 470, transform: `scale(${spr(f, 90, 10, 170)})`}}>
        <BrainAsset x={0} y={0} w={330} />
        <div style={{position: 'absolute', left: 118, top: -70, fontFamily: 'Pop', fontWeight: 900, fontSize: 110, color: GOLD,
          textShadow: '0 6px 20px rgba(10,35,50,0.5)'}}>?</div>
      </div>
      <Chip f={f} at={150} x={725} y={880} text="AKTIVITAS OTAK BELUM DIUKUR" bg={RED} color={CREAM} size={36} />
      <Chip f={f} at={300} x={540} y={1260} text="BISA SAJA DIAM SAMBIL TERJAGA" size={38} />
      <Chip f={f} at={400} x={540} y={1380} text="ATAU BERISTIRAHAT CARA LAIN" size={38} />
      <KejapAt x={720} y={1480} w={340} mood="skeptis" from={1824} />
    </Sea>
  );
};

const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Sea seed="s6" f={f}>
      <WaveWash f={f} />
      <Title f={f} at={6} y={66} text="RAKSASA PEMBURU CUMI" size={58} color={GREEN} />
      <div style={{transform: `translateY(${Math.sin(f / 24) * 10}px)`}}>
        <SpermWhaleAsset x={350} y={400} w={380} eyeClosed={1} sway={Math.sin(f / 30) * 1.5} />
      </div>
      <Zzz f={f} x={770} y={520} />
      <Chip f={f} at={70} x={540} y={1370} text="DIDUGA TIDUR TEGAK · ±13 MENIT/SESI" bg={AMBER} size={38} />
      <KejapAt x={-130} y={1430} w={380} mood="senang" from={2326} />
      <div style={{position: 'absolute', left: 120, top: 1662, width: W - 240, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, 120, 150, 0, 1), lineHeight: 1.5,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Miller dkk. 2008 (Current Biology) · University of St Andrews
      </div>
    </Sea>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 42, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 121, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 590, file: 'sfx/pop.wav', vol: 0.95},
  {at: 727, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 860, file: 'sfx/tick.wav', vol: 0.8},
  {at: 1269, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1400, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1824, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1980, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2326, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2400, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2616, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2624, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
