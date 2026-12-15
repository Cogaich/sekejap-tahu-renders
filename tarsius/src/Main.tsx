import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, TarsierAsset, BrainAsset, FlyAsset, KomodoAsset, SnakeAsset, MoonAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const NIGHT = '#12241C', NIGHT2 = '#1E3A2A', RED = '#D94F3D', GOLD = '#FFC93C', LEAF = '#3E7A4E';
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

const Fireflies: React.FC<{seed: string; count?: number}> = ({seed, count = 42}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const sx = random(`${seed}x${i}`) * 1020 + 30;
      const sy = random(`${seed}y${i}`) * 1750 + 60;
      const r = 3 + (i % 3) * 2;
      return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: r * 2, height: r * 2,
        borderRadius: '50%', background: GOLD, opacity: 0.25 + (i % 5) * 0.12}} />;
    })}
  </>
);

// hutan malam: gradasi hijau gelap + siluet pohon + kunang-kunang (tanpa blur)
const ForestBg: React.FC<{seed: string; children: React.ReactNode}> = ({seed, children}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${NIGHT2} 0%, ${NIGHT} 75%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <g fill="#0C1A13">
        <rect x={-30} y={0} width={95} height={H} /><rect x={1015} y={0} width={95} height={H} />
        <ellipse cx={20} cy={180} rx={190} ry={150} /><ellipse cx={1060} cy={300} rx={200} ry={165} />
        <ellipse cx={40} cy={1750} rx={230} ry={170} /><ellipse cx={1040} cy={1680} rx={220} ry={160} />
      </g>
      <g fill="#16301F" opacity={0.8}>
        <ellipse cx={180} cy={90} rx={170} ry={105} /><ellipse cx={900} cy={70} rx={180} ry={110} />
      </g>
    </svg>
    <Fireflies seed={seed} />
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

const Branch: React.FC<{x: number; y: number; w: number; flip?: boolean}> = ({x, y, w, flip = false}) => (
  <svg width={w} height={w * 0.32} viewBox="0 0 600 190" style={{position: 'absolute', left: x, top: y,
    transform: flip ? 'scaleX(-1)' : undefined}}>
    <path d="M0 150 C160 118 380 108 600 128 L600 162 C380 146 160 156 0 182 Z" fill="#5D4832" />
    <path d="M120 132 C180 92 250 72 330 66" fill="none" stroke="#5D4832" strokeWidth={17} strokeLinecap="round" />
    <g fill={LEAF}>
      <ellipse cx={150} cy={70} rx={78} ry={42} transform="rotate(-18 150 70)" />
      <ellipse cx={300} cy={48} rx={92} ry={46} transform="rotate(8 300 48)" />
      <ellipse cx={470} cy={76} rx={84} ry={44} transform="rotate(-10 470 76)" />
    </g>
    <g fill="#2E5C3B">
      <ellipse cx={225} cy={92} rx={64} ry={34} transform="rotate(14 225 92)" />
      <ellipse cx={395} cy={96} rx={68} ry={36} transform="rotate(-14 395 96)" />
    </g>
  </svg>
);

// ---------- SCENE 1: HOOK (203f) ----------
// "Satu bola mata tarsius bisa enam belas milimeter, dengan volume kira-kira sama dengan otaknya."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s1">
      <Title f={f} at={-10} y={92} text="SATU BOLA MATA TARSIUS" size={62} />
      <Branch x={90} y={1010} w={900} />
      <div style={{transform: `translateY(${Math.sin(f / 13) * 9}px)`}}>
        <TarsierAsset x={215} y={300} w={650} />
      </div>
      <div style={{opacity: lin(f, 42, 60, 0, 1)}}>
        <Chip f={f} at={42} x={540} y={1150} text="BISA 16 MILIMETER" bg={AMBER} size={46} />
      </div>
      <div style={{opacity: lin(f, 108, 126, 0, 1)}}>
        <BrainAsset x={95} y={1255} w={215} />
        <Chip f={f} at={122} x={685} y={1330} text="VOLUME KIRA-KIRA SAMA DENGAN OTAKNYA" size={30} />
      </div>
      <KejapAt x={700} y={1470} w={360} mood="takjub" from={0} />
    </ForestBg>
  );
};

// ---------- SCENE 2: KENALAN + UKURAN (693f, absStart 191) ----------
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s2">
      <Title f={f} at={8} y={84} text="PRIMATA KECIL, AKTIF MALAM HARI" size={52} />
      <div style={{opacity: lin(f, 30, 48, 0, 1)}}>
        <MoonAsset x={820} y={180} d={170} />
      </div>
      <Branch x={60} y={880} w={960} />
      <div style={{transform: `translateY(${Math.sin(f / 14) * 8}px)`}}>
        <TarsierAsset x={300} y={330} w={520} />
      </div>
      <div style={{opacity: lin(f, 70, 88, 0, 1)}}>
        <Chip f={f} at={70} x={540} y={1010} text="PULAU-PULAU ASIA TENGGARA · SULAWESI" size={34} />
      </div>
      <div style={{opacity: lin(f, 195, 213, 0, 1)}}>
        <Chip f={f} at={195} x={540} y={1120} text="±13 JENIS" bg={AMBER} size={42} />
      </div>
      {/* penggaris badan 9-16 cm (data flat) */}
      <div style={{position: 'absolute', left: 120, top: 1270, width: 840, opacity: lin(f, 320, 338, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: CREAM}}>
          TARSIUS FILIPINA: KEPALA–BADAN 9–16 CM
        </div>
        <div style={{marginTop: 14, height: 46, borderRadius: 999, background: 'rgba(255,246,222,0.16)'}}>
          <div style={{height: '100%', borderRadius: 999, background: GOLD, width: `${lin(f, 340, 470, 0, 62)}%`}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8,
          fontFamily: 'Pop', fontWeight: 600, fontSize: 30, color: '#C9D8CE'}}>
          <span>0</span><span>9</span><span>16</span><span>25 cm</span>
        </div>
      </div>
      <div style={{opacity: lin(f, 520, 538, 0, 1)}}>
        <Chip f={f} at={520} x={540} y={1555} text="MATA TERBESAR DIBANDING UKURAN TUBUH MAMALIA" bg={RED} color={CREAM} size={31} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="mikir" from={191} />
    </ForestBg>
  );
};

// ---------- SCENE 3: KEPALA BERPUTAR 180° (434f, absStart 872) ----------
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const turn = lin(f, 140, 300, 0, 172) - lin(f, 360, 420, 0, 172);
  return (
    <ForestBg seed="s3">
      <Title f={f} at={8} y={84} text="MATANYA TIDAK BISA MELIRIK" size={56} />
      <Branch x={90} y={1020} w={900} />
      <TarsierAsset x={240} y={360} w={600} headTurn={turn} />
      <div style={{opacity: lin(f, 55, 73, 0, 1)}}>
        <Chip f={f} at={55} x={540} y={1150} text="BOLA MATA TERLALU BESAR UNTUK BERGERAK" size={33} />
      </div>
      {/* busur putaran */}
      <svg width={760} height={300} viewBox="0 0 760 300" style={{position: 'absolute', left: 160, top: 1240,
        opacity: lin(f, 150, 168, 0, 1)}}>
        <path d="M60 260 A330 330 0 0 1 700 260" fill="none" stroke={GOLD} strokeWidth={11}
          strokeLinecap="round" strokeDasharray="4 26" />
        <path d="M700 260 l-44 -6 l26 38 Z" fill={GOLD} />
        <path d="M60 260 l44 -6 l-26 38 Z" fill={GOLD} />
      </svg>
      <div style={{opacity: lin(f, 245, 263, 0, 1)}}>
        <Chip f={f} at={245} x={540} y={1420} text="KEPALA BERPUTAR 180°" bg={AMBER} size={48} />
      </div>
      <div style={{opacity: lin(f, 320, 338, 0, 1)}}>
        <Chip f={f} at={320} x={540} y={1545} text="WAJAH MENGHADAP KE BELAKANG · MIRIP BURUNG HANTU" size={30} />
      </div>
      <KejapAt x={800} y={1640} w={255} mood="takjub" from={872} />
    </ForestBg>
  );
};

// ---------- SCENE 4: KAKI + LOMPAT ±6 M TANGKOKO (447f, absStart 1294) ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const leap = lin(f, 215, 385, 0, 1);
  const lx = 60 + leap * 560;
  const ly = 620 - Math.sin(leap * Math.PI) * 330;
  return (
    <ForestBg seed="s4">
      <Title f={f} at={8} y={84} text="KAKI BELAKANGNYA TIDAK BIASA" size={54} />
      <div style={{opacity: lin(f, 48, 66, 0, 1)}}>
        <Chip f={f} at={48} x={540} y={180} text="TULANG PERGELANGAN KAKI MEMANJANG" size={36} />
      </div>
      <Branch x={-60} y={1030} w={620} />
      <Branch x={530} y={1030} w={620} flip />
      {/* lintasan lompat */}
      <svg width={W} height={620} viewBox="0 0 1080 620" style={{position: 'absolute', left: 0, top: 430,
        opacity: lin(f, 215, 235, 0, 1)}}>
        <path d="M210 560 Q540 60 870 560" fill="none" stroke={GOLD} strokeWidth={9}
          strokeLinecap="round" strokeDasharray="3 30" />
      </svg>
      <div style={{transform: `rotate(${lin(f, 215, 385, -14, 16)}deg)`, transformOrigin: '50% 50%'}}>
        <TarsierAsset x={lx} y={ly} w={400} />
      </div>
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <Chip f={f} at={150} x={540} y={1260} text="MELOMPAT DARI POHON KE POHON" size={38} />
      </div>
      <div style={{opacity: lin(f, 330, 348, 0, 1)}}>
        <Chip f={f} at={330} x={540} y={1375} text="DI TANGKOKO: BISA ±6 METER" bg={AMBER} size={46} />
      </div>
      <div style={{opacity: lin(f, 385, 403, 0, 1)}}>
        <Chip f={f} at={385} x={540} y={1495} text="SULAWESI" size={34} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="takjub" from={1294} />
    </ForestBg>
  );
};

// ---------- SCENE 5: MENU + ULTRASONIK TANGKOKO (695f, absStart 1729) ----------
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <BeigeBg>
      <Title f={f} at={8} y={84} text="MENUNYA SELURUHNYA HEWAN HIDUP" color={GREEN} size={52} />
      <div style={{opacity: lin(f, 60, 78, 0, 1)}}>
        <Chip f={f} at={60} x={540} y={185} text="SATU-SATUNYA KELOMPOK PRIMATA" bg={AMBER} size={38} />
      </div>
      <Branch x={240} y={760} w={700} />
      <div style={{transform: `translateY(${Math.sin(f / 14) * 8}px)`}}>
        <TarsierAsset x={390} y={300} w={430} />
      </div>
      <div style={{opacity: lin(f, 245, 263, 0, 1)}}>
        <FlyAsset x={120} y={430} w={190} wing={f / 3} />
        <Chip f={f} at={258} x={215} y={620} text="SERANGGA" size={34} />
      </div>
      <div style={{opacity: lin(f, 315, 333, 0, 1)}}>
        <KomodoAsset x={95} y={905} w={330} tongue={0} />
        <Chip f={f} at={315} x={540} y={950} text="KADAL" size={36} />
      </div>
      <div style={{opacity: lin(f, 385, 403, 0, 1)}}>
        <SnakeAsset x={700} y={400} w={330} pose="coil" tongue={lin(f, 420, 450, 0, 1)} />
        <Chip f={f} at={398} x={860} y={700} text="ULAR" size={34} />
      </div>
      {/* gelombang ultrasonik */}
      <div style={{opacity: lin(f, 470, 490, 0, 1)}}>
        <svg width={560} height={300} viewBox="0 0 560 300" style={{position: 'absolute', left: 80, top: 1060}}>
          {[0, 1, 2, 3].map((i) => {
            const on = lin(f, 480 + i * 26, 505 + i * 26, 0, 1);
            return <path key={i} d={`M40 150 Q${110 + i * 105} ${40 - i * 6} ${175 + i * 105} 150 Q${110 + i * 105} ${260 + i * 6} 40 150`}
              fill="none" stroke={AMBER} strokeWidth={10} strokeLinecap="round" opacity={on * (1 - i * 0.18)} />;
          })}
        </svg>
        <Chip f={f} at={500} x={540} y={1400} text="PANGGILAN ULTRASONIK DI TANGKOKO" bg={AMBER} size={37} />
      </div>
      <div style={{opacity: lin(f, 565, 583, 0, 1)}}>
        <Chip f={f} at={565} x={540} y={1515} text="TAK TERDENGAR MANUSIA · FUNGSINYA BELUM JELAS" size={31} />
      </div>
      <KejapAt x={800} y={1640} w={255} mood="skeptis" from={1729} />
    </BeigeBg>
  );
};

// ---------- SCENE 6: PENUTUP + SUMBER (336f, absStart 2412) ----------
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s6">
      <Title f={f} at={8} y={88} text="PAKET PEMBURU MALAM" size={62} />
      <Branch x={90} y={880} w={900} />
      <div style={{transform: `translateY(${Math.sin(f / 13) * 8}px)`}}>
        <TarsierAsset x={320} y={250} w={460} headTurn={lin(f, 90, 190, 0, 120) - lin(f, 230, 300, 0, 120)} />
      </div>
      <div style={{opacity: lin(f, 95, 113, 0, 1)}}>
        <Chip f={f} at={95} x={275} y={1010} text="MATA RAKSASA" bg={AMBER} size={36} />
      </div>
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <Chip f={f} at={150} x={790} y={1010} text="KEPALA BERPUTAR JAUH" size={34} />
      </div>
      <div style={{opacity: lin(f, 200, 218, 0, 1)}}>
        <Chip f={f} at={200} x={275} y={1125} text="LOMPAT JAUH" size={36} />
      </div>
      <div style={{opacity: lin(f, 245, 263, 0, 1)}}>
        <Chip f={f} at={245} x={790} y={1125} text="MENU SELURUHNYA HEWAN" bg={RED} color={CREAM} size={33} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 1260, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 32, color: '#C9D8CE', opacity: lin(f, 210, 232, 0, 1), lineHeight: 1.5}}>
        Sumber: New Scientist · Encyclopaedia Britannica · Gursky 2015 (Folia Primatologica)
      </div>
      <KejapAt x={335} y={1400} w={410} mood="senang" from={2412} />
    </ForestBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 42, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 122, file: 'sfx/pop.wav', vol: 0.95},
  {at: 191, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 386, file: 'sfx/pop.wav', vol: 0.95},
  {at: 711, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 872, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1117, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1294, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1624, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1729, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1987, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2229, file: 'sfx/tick.wav', vol: 0.9},
  {at: 2412, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2657, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2736, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2744, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
