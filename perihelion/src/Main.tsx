import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, OrbitEarthAsset, SunAsset, EarthAxisAsset, IndonesiaMapAsset, RainCloudAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const BLUE = '#3E7CB1', BLUE_D = '#2A5A80', SKY = '#BFE3F2', SUN = '#FFC93C', RED = '#B03A2E', TEAL = '#2E8C83';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(42,90,128,0.30)', whiteSpace: 'nowrap'}}>{text}</div>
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

// langit terang: gradasi beige-biru, awan lembut, bukit bawah
const Sky: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#A9D8F0" />
        <stop offset="0.5" stopColor="#E3F2F7" />
        <stop offset="1" stopColor="#FEE5B2" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#skyL)" />
    {[140, 520, 860].map((x, i) => (
      <g key={i} opacity={0.85} transform={`translate(${x + Math.sin(f / 44 + i * 2) * 22} ${190 + i * 150})`}>
        <ellipse cx={0} cy={0} rx={120} ry={42} fill="#FFFFFF" />
        <ellipse cx={74} cy={-26} rx={82} ry={40} fill="#FFFFFF" />
        <ellipse cx={-80} cy={-18} rx={70} ry={34} fill="#FFFFFF" />
      </g>
    ))}
    {Array.from({length: 26}).map((_, i) => (
      <circle key={i} cx={(i * 173) % 1080} cy={90 + ((i * 211) % 900)} r={3.4 + (i % 3)} fill="#FFFFFF"
        opacity={0.35 + 0.3 * Math.abs(Math.sin(f / 26 + i))} />
    ))}
    <path d="M0 1640 C260 1560 560 1660 820 1590 C940 1560 1020 1580 1080 1604 L1080 1920 L0 1920 Z" fill="#9CC5A5" />
    <path d="M0 1760 C340 1690 760 1780 1080 1716 L1080 1920 L0 1920 Z" fill="#6FAE7E" />
  </svg>
);

const Card: React.FC<{f: number; at: number; x: number; y: number; w: number; children: React.ReactNode}> =
({f, at, x, y, w, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, background: CREAM, borderRadius: 40,
    padding: '30px 44px 26px', boxShadow: '0 18px 44px rgba(42,90,128,0.25)',
    opacity: lin(f, at, at + 18, 0, 1), transform: `translateY(${(1 - lin(f, at, at + 18, 0, 1)) * 36}px)`}}>
    {children}
  </div>
);

// S1 hook: Bumi di titik perihelion + kalender 3 Jan 09.33 + chip BESOK PAGI (frame 0)
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const angle = lin(f, 0, D * 0.72, -0.85, 0);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <Title f={f} at={-10} y={44} text="PALING DEKAT 3 JAN?!" size={80} />
      <Chip f={f} at={D * 0.06} x={540} y={216} text="BESOK PAGI · MINGGU 3 JAN · 09.33 WIB" bg={AMBER} size={38} />
      <OrbitEarthAsset x={50} y={400} w={980} angle={angle} />
      <Chip f={f} at={D * 0.30} x={760} y={1006} text="PERIHELION" bg={BLUE_D} color={CREAM} size={42} />
      <Card f={f} at={D * 0.44} x={56} y={1146} w={660}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>JARAK BUMI–MATAHARI</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 82, color: AMBER, lineHeight: 1.18}}>
          147,1 <span style={{fontSize: 46}}>JUTA KM</span>
        </div>
      </Card>
      <Chip f={f} at={D * 0.66} x={430} y={1426} text="TITIK TERDEKAT TAHUN INI" bg={TEAL} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.82} x={430} y={1560} text="BUMI MELINTASI PERIHELION" size={40} />
      <KejapAt x={806} y={1460} w={272} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 larangan menatap + tidak ada tontonan istimewa + aktivitas biasa
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const slash = lin(f, D * 0.18, D * 0.34, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <Title f={f} at={8} y={52} text="JANGAN DICARI DI LANGIT" size={66} />
      <SunAsset x={330} y={250} d={420} rays={12} />
      {/* tanda larangan di atas Matahari */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={540} cy={460} r={268} fill="none" stroke={RED} strokeWidth={34}
          strokeDasharray={2 * Math.PI * 268} strokeDashoffset={(1 - slash) * 2 * Math.PI * 268}
          transform="rotate(-90 540 460)" strokeLinecap="round" />
        <line x1={540 - 190 * slash} y1={460 + 190 * slash} x2={540 + 190 * slash} y2={460 - 190 * slash}
          stroke={RED} strokeWidth={34} strokeLinecap="round" opacity={slash} />
      </svg>
      <Chip f={f} at={D * 0.30} x={540} y={806} text="JANGAN MENATAP MATAHARI LANGSUNG" bg={RED} color={CREAM} size={40} />
      <Card f={f} at={D * 0.46} x={60} y={950} w={960}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 52, color: GREEN, lineHeight: 1.28, textAlign: 'center'}}>
          TIDAK ADA PEMANDANGAN ISTIMEWA<br />
          <span style={{color: SAGE_D, fontSize: 42}}>YANG TERLIHAT JELAS DENGAN MATA TELANJANG</span>
        </div>
      </Card>
      <OrbitEarthAsset x={190} y={1210} w={700} angle={lin(f, D * 0.55, D, -0.5, 0.35)} showMarkers={false} sunD={110} />
      <Chip f={f} at={D * 0.72} x={430} y={1606} text="AKTIVITASMU BERJALAN SEPERTI BIASA" bg={TEAL} color={CREAM} size={38} />
      <KejapAt x={812} y={1460} w={272} mood="skeptis" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 aphelion 152,1 vs perihelion 147,1, selisih 5 juta = 3,4%, tercepat
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.40, D * 0.66, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <WaveWash f={f} />
      <Title f={f} at={8} y={52} text="TITIK TERJAUHNYA: APHELION" size={62} />
      <Chip f={f} at={D * 0.12} x={540} y={196} text="AWAL JULI · ±152,1 JUTA KM" bg={BLUE_D} color={CREAM} size={42} />
      <OrbitEarthAsset x={50} y={330} w={980} angle={Math.PI} />
      <Chip f={f} at={D * 0.26} x={250} y={946} text="APHELION" bg={BLUE} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.26} x={830} y={946} text="PERIHELION" bg={AMBER} size={40} />
      <Card f={f} at={D * 0.38} x={60} y={1080} w={960}>
        <svg width={872} height={286}>
          <text x={0} y={48} fontFamily="Pop" fontWeight={900} fontSize={38} fill={AMBER}>PERIHELION</text>
          <rect x={0} y={66} width={872 * (147.1 / 152.1) * bar} height={52} rx={26} fill={AMBER} />
          <text x={872 * (147.1 / 152.1) - 300} y={103} fontFamily="Pop" fontWeight={900} fontSize={40} fill={CREAM}
            opacity={lin(f, D * 0.58, D * 0.70, 0, 1)}>147,1 JUTA KM</text>
          <text x={0} y={188} fontFamily="Pop" fontWeight={900} fontSize={38} fill={BLUE}>APHELION</text>
          <rect x={0} y={206} width={872 * bar} height={52} rx={26} fill={BLUE} />
          <text x={872 - 300} y={243} fontFamily="Pop" fontWeight={900} fontSize={40} fill={CREAM}
            opacity={lin(f, D * 0.62, D * 0.74, 0, 1)}>152,1 JUTA KM</text>
        </svg>
      </Card>
      <Chip f={f} at={D * 0.72} x={500} y={1506} text="SELISIH ±5 JUTA KM = ±3,4% SAJA" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.86} x={420} y={1640} text="DI PERIHELION, BUMI PALING CEPAT" size={40} />
      <KejapAt x={812} y={1500} w={262} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 diameter sudut +3,4% sulit disadari + energi atas atmosfer +6-7%
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const grow = lin(f, D * 0.16, D * 0.44, 0, 1);
  const bar = lin(f, D * 0.58, D * 0.84, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <Title f={f} at={8} y={52} text="MATAHARI TAMPAK LEBIH BESAR?" size={60} />
      {/* dua Matahari pembanding diameter sudut */}
      <div style={{position: 'absolute', left: 96, top: 330, width: 380, textAlign: 'center'}}>
        <SunAsset x={56} y={0} d={268} rays={12} />
        <div style={{marginTop: 292, fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: BLUE_D}}>DI APHELION</div>
      </div>
      <div style={{position: 'absolute', left: 604, top: 330, width: 380, textAlign: 'center'}}>
        <SunAsset x={56 - grow * 5} y={-grow * 5} d={268 + grow * 10} rays={12} />
        <div style={{marginTop: 292, fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: AMBER}}>DI PERIHELION</div>
      </div>
      <Chip f={f} at={D * 0.34} x={540} y={786} text="DIAMETER SUDUT ±3,4% LEBIH BESAR" bg={AMBER} size={42} />
      <Chip f={f} at={D * 0.48} x={540} y={920} text="MESKI SULIT DISADARI" bg={SAGE_D} color={CREAM} size={42} />
      <Card f={f} at={D * 0.56} x={60} y={1060} w={960}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, lineHeight: 1.3}}>
          ENERGI MATAHARI DI BAGIAN ATAS ATMOSFER
        </div>
        <svg width={872} height={150} style={{marginTop: 14}}>
          <rect x={0} y={16} width={872} height={58} rx={29} fill="#EFE3C8" />
          <rect x={0} y={16} width={872 * bar} height={58} rx={29} fill={SUN} />
          <text x={872 / 2} y={128} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={44} fill={AMBER}
            opacity={lin(f, D * 0.76, D * 0.88, 0, 1)}>±6–7% LEBIH BANYAK</text>
        </svg>
      </Card>
      <Chip f={f} at={D * 0.88} x={460} y={1526} text="LEBIH DEKAT, TAPI BEDA TIPIS" bg={TEAL} color={CREAM} size={42} />
      <KejapAt x={812} y={1460} w={272} mood="mikir" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 kemiringan sumbu 23,5 + Monsun Asia + BMKG tidak gelombang panas
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <Title f={f} at={8} y={52} text="MUSIM BUKAN SOAL JARAK" size={68} />
      <SunAsset x={56} y={210} d={250} rays={12} />
      {/* sinar datang miring ke Bumi */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lin(f, D * 0.14, D * 0.30, 0, 1)}}>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={330} y1={270 + i * 120} x2={620} y2={420 + i * 120}
            stroke={AMBER} strokeWidth={13} strokeLinecap="round" strokeDasharray="36 26" strokeDashoffset={-f * 5} />
        ))}
      </svg>
      <EarthAxisAsset x={560} y={300} d={460} tilt={23.5} wobble={Math.sin(f / 40) * 1.6} />
      <Chip f={f} at={D * 0.22} x={500} y={830} text="KEMIRINGAN SUMBU ±23,5°" bg={BLUE_D} color={CREAM} size={44} />
      <Chip f={f} at={D * 0.36} x={500} y={964} text="+ SUDUT DATANG SINAR MATAHARI" size={40} />
      <IndonesiaMapAsset x={50} y={1100} w={570} equator />
      <RainCloudAsset x={640} y={1020} w={340} rain={lin(f, D * 0.52, D * 0.72, 0.25, 1)} />
      <Chip f={f} at={D * 0.56} x={440} y={1426} text="MONSUN ASIA · BANYAK WILAYAH INDONESIA" bg={BLUE} color={CREAM} size={33} />
      <Chip f={f} at={D * 0.70} x={460} y={1556} text="AWAL JANUARI UMUMNYA BANYAK UAP AIR" size={38} />
      <Chip f={f} at={D * 0.84} x={500} y={1686} text="BMKG: TIDAK MEMICU GELOMBANG PANAS" bg={RED} color={CREAM} size={38} />
      <KejapAt x={820} y={1300} w={250} mood="skeptis" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bookend: tanggal bergeser + paling dekat besok pagi, jarak bukan pengatur musim + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const angle = lin(f, D * 0.30, D * 0.72, -0.7, 0);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Sky f={f} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={52} text="PALING DEKAT BESOK PAGI" size={72} />
      <Chip f={f} at={D * 0.10} x={540} y={196} text="TANGGALNYA BERGESER SEDIKIT TIAP TAHUN" bg={SAGE_D} color={CREAM} size={38} />
      <OrbitEarthAsset x={50} y={320} w={980} angle={angle} />
      <Chip f={f} at={D * 0.34} x={540} y={946} text="DI SEKITAR AWAL JANUARI" size={42} />
      <Card f={f} at={D * 0.50} x={60} y={1080} w={960}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: GREEN, lineHeight: 1.3, textAlign: 'center'}}>
          147,1 JUTA KM ITU NYATA,<br />
          <span style={{color: AMBER}}>TAPI JARAK BUKAN<br />PENGATUR UTAMA MUSIM</span>
        </div>
      </Card>
      <Chip f={f} at={D * 0.76} x={460} y={1476} text="BESOK PAGI · 3 JAN · 09.33 WIB" bg={AMBER} size={42} />
      <KejapAt x={812} y={1400} w={272} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1722, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.62, D * 0.76, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: BMKG 2026 · NASA Science
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.46), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.32), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.54), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.66), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.56), file: 'sfx/ding.wav', vol: 0.95},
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
