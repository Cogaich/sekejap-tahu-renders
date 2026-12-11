import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, AsteroidAsset, RainCloudAsset, MoonAsset, GlobeAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#9DB4A6';
const NIGHT = '#0D1626', NIGHT2 = '#1B2E4A', TEAL = '#2E8C83', RED = '#C0392B';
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
({f, at, y, text, color = CREAM, size = 46}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

const Stars: React.FC<{f: number; seed: string; count?: number; dim?: number}> = ({f, seed, count = 70, dim = 1}) => (
  <>
    {Array.from({length: count}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: random(`${seed}x${i}`) * 1020 + 30,
        top: random(`${seed}y${i}`) * 1450 + 40, width: i % 7 === 0 ? 7 : 4, height: i % 7 === 0 ? 7 : 4,
        borderRadius: '50%', background: '#FFF6DE',
        opacity: dim * (0.25 + 0.55 * Math.abs(Math.sin(f / 20 + i * 1.7)))}} />
    ))}
  </>
);

// Garis meteor: kepala terang + ekor memudar, melesat diagonal turun-kiri.
const Streak: React.FC<{f: number; start: number; dur: number; x: number; y: number; len?: number; travel?: number; big?: boolean}> =
({f, start, dur, x, y, len = 240, travel = 420, big = false}) => {
  const p = lin(f, start, start + dur, 0, 1, Easing.out(Easing.quad));
  if (p <= 0 || p >= 1) return null;
  const fadeO = Math.sin(p * Math.PI);
  const head = big ? 34 : 17, trailH = big ? 13 : 7;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: travel + len, height: 0,
      transform: 'rotate(148deg)', transformOrigin: '0 0', opacity: fadeO}}>
      <div style={{transform: `translateX(${p * travel}px)`, position: 'relative', width: len, height: trailH}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 999,
          background: 'linear-gradient(90deg, rgba(255,246,222,0), rgba(255,201,60,0.9))'}} />
        <div style={{position: 'absolute', right: -head / 2, top: '50%', transform: 'translateY(-50%)',
          width: head, height: head, borderRadius: '50%', background: '#FFF6DE',
          boxShadow: '0 0 46px 16px rgba(255,201,60,0.55)'}} />
      </div>
    </div>
  );
};

const Hills: React.FC<{tone?: string}> = ({tone = '#12233A'}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M0 1560 Q300 1420 600 1520 T1080 1480 L1080 1920 L0 1920 Z" fill={tone} />
    <path d="M0 1680 Q380 1560 760 1640 T1080 1620 L1080 1920 L0 1920 Z" fill="#0A1424" />
  </svg>
);

const NightBg: React.FC<{f: number; seed: string; dim?: number; children: React.ReactNode}> = ({f, seed, dim = 1, children}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${NIGHT} 0%, ${NIGHT2} 100%)`}}>
    <Stars f={f} seed={seed} dim={dim} />
    {children}
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK (169f) ----------
// "Seratus lima puluh meteor per jam, tapi yang bakal kamu lihat jauh lebih sedikit."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const count = 150;
  const many = lin(f, 88, 120, 1, 0.18);
  return (
    <NightBg f={f} seed="s1">
      <div style={{opacity: many}}>
        <Streak f={f} start={2} dur={42} x={880} y={180} big />
        <Streak f={f} start={16} dur={38} x={760} y={330} />
        <Streak f={f} start={30} dur={40} x={960} y={430} />
        <Streak f={f} start={44} dur={36} x={700} y={540} />
        <Streak f={f} start={58} dur={38} x={900} y={620} />
      </div>
      <Streak f={f} start={104} dur={46} x={840} y={560} big />
      <div style={{position: 'absolute', left: 40, top: 150, width: W - 80, textAlign: 'center',
        fontFamily: 'Pop', fontWeight: 900, fontSize: 230, color: '#FFC93C', lineHeight: 1,
        textShadow: '0 12px 44px rgba(222,146,12,0.45)', transform: `scale(${spr(f, -6, 10, 190)})`}}>{count}</div>
      <Title f={f} at={-10} y={410} text="METEOR PER JAM" size={64} />
      <div style={{opacity: lin(f, 92, 110, 0, 1)}}>
        <Chip f={f} at={92} x={540} y={540} text="YANG KAMU LIHAT: JAUH LEBIH SEDIKIT" bg={AMBER} size={40} />
      </div>
      <Hills />
      <KejapAt x={305} y={960} w={470} mood="takjub" from={0} />
    </NightBg>
  );
};

// ---------- SCENE 2: PUNCAK + DUA MALAM (555f, absStart 157) ----------
// Lokal: puncak 27-178, dua malam 192-311, aktivitas 335-539.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const nightCard = (x: number, at: number, label: string, sub: string) => (
    <div style={{position: 'absolute', left: x, top: 400, width: 420, background: CREAM, borderRadius: 36,
      padding: '30px 20px 34px', textAlign: 'center', fontFamily: 'Pop',
      boxShadow: '0 14px 34px rgba(0,0,0,0.35)', transform: `scale(${spr(f, at, 11, 170)})`}}>
      <div style={{fontWeight: 900, fontSize: 46, color: GREEN, lineHeight: 1.1}}>{label}</div>
      <div style={{fontWeight: 900, fontSize: 34, color: AMBER, marginTop: 8}}>{sub}</div>
    </div>
  );
  return (
    <NightBg f={f} seed="s2">
      <Streak f={f} start={210} dur={44} x={900} y={240} />
      <Streak f={f} start={300} dur={44} x={780} y={700} big />
      <Streak f={f} start={430} dur={42} x={920} y={820} />
      <Title f={f} at={20} y={92} text="PUNCAK GEMINID" size={58} />
      <div style={{opacity: lin(f, 70, 88, 0, 1)}}>
        <Chip f={f} at={70} x={540} y={190} text="SENIN 14 DES · 21.00 WIB" bg={AMBER} size={44} />
      </div>
      <div style={{opacity: lin(f, 195, 212, 0, 1)}}>{nightCard(90, 195, 'MINGGU', 'MALAM 1')}</div>
      <div style={{opacity: lin(f, 255, 272, 0, 1)}}>{nightCard(570, 255, 'SENIN', 'MALAM 2 · PUNCAK')}</div>
      <div style={{opacity: lin(f, 350, 368, 0, 1)}}>
        <Chip f={f} at={350} x={540} y={660} text="AKTIVITAS BAGUS SEBELUM TENGAH MALAM" size={36} />
      </div>
      <div style={{opacity: lin(f, 465, 483, 0, 1)}}>
        <Chip f={f} at={465} x={540} y={775} text="TITIK ASAL TERTINGGI ±02.00 DINI HARI" bg={AMBER} size={36} />
      </div>
      <Hills />
      <KejapAt x={320} y={940} w={440} mood="senang" from={157} />
    </NightBg>
  );
};

// ---------- SCENE 3: DATA 150 vs 40-50 vs KOTA (567f, absStart 700) ----------
// Lokal: ideal 29-143, realistis 169-362, kota 385-553.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const bar = (y: number, at: number, label: string, value: string, frac: number, color: string) => (
    <div style={{position: 'absolute', left: 110, top: y, width: 860, opacity: lin(f, at, at + 16, 0, 1)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        fontFamily: 'Pop', fontWeight: 900, color: CREAM}}>
        <span style={{fontSize: 36}}>{label}</span>
        <span style={{fontSize: 58, color}}>{value}</span>
      </div>
      <div style={{marginTop: 12, height: 52, borderRadius: 999, background: 'rgba(255,246,222,0.16)'}}>
        <div style={{height: '100%', borderRadius: 999, background: color,
          width: `${lin(f, at + 10, at + 95, 0, frac * 100)}%`}} />
      </div>
    </div>
  );
  const ideal = Math.round(lin(f, 40, 130, 0, 150));
  return (
    <NightBg f={f} seed="s3">
      <Title f={f} at={16} y={92} text="150 ITU PERKIRAAN IDEAL" size={50} />
      {bar(250, 35, 'LANGIT SANGAT GELAP', `${ideal}/JAM`, 1, '#FFC93C')}
      {bar(470, 185, 'REALISTIS DEKAT PUNCAK', '40–50/JAM', 0.3, TEAL)}
      <div style={{opacity: lin(f, 255, 272, 0, 1)}}>
        <Chip f={f} at={255} x={540} y={640} text="PERKIRAAN NASA" size={34} />
      </div>
      {bar(780, 400, 'TENGAH KOTA', 'JAUH LEBIH SEDIKIT', 0.06, '#8FA3B8')}
      <div style={{opacity: lin(f, 470, 488, 0, 1)}}>
        <Chip f={f} at={470} x={540} y={990} text="LAMPU MENENGGELAMKAN YANG REDUP" bg={AMBER} size={36} />
      </div>
      <Hills />
      <KejapAt x={320} y={1080} w={440} mood="mikir" from={700} />
    </NightBg>
  );
};

// ---------- SCENE 4: ASTEROID PHAETHON (523f, absStart 1255) ----------
// Lokal: bukan komet 26-167, jalur serpihan 184-262, terbakar 279-503.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const earthP = lin(f, 190, 300, 0, 1);
  const ex = 130 + earthP * 700;
  const ey = 760 - Math.sin(earthP * Math.PI) * 130;
  return (
    <NightBg f={f} seed="s4">
      <Title f={f} at={16} y={92} text="BUKAN DARI KOMET" size={56} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={540} cy={720} rx={470} ry={190} fill="none" stroke="rgba(255,246,222,0.35)"
          strokeWidth={4} strokeDasharray="16 14" />
        {Array.from({length: 26}).map((_, i) => {
          const a = (i / 26) * Math.PI * 2 + 0.4;
          return <circle key={i} cx={540 + Math.cos(a) * 470} cy={720 + Math.sin(a) * 190}
            r={5 + (i % 3) * 2.4} fill="#C9B88F" opacity={lin(f, 190, 230, 0, 0.9)} />;
        })}
      </svg>
      <div style={{transform: `translateY(${Math.sin(f / 16) * 12}px)`}}>
        <AsteroidAsset x={290} y={250} w={500} rot={Math.sin(f / 40) * 4} debris />
      </div>
      <div style={{opacity: lin(f, 95, 112, 0, 1)}}>
        <Chip f={f} at={95} x={410} y={700} text="ASTEROID PHAETHON" bg={AMBER} size={44} />
      </div>
      <div style={{opacity: lin(f, 190, 208, 0, 1)}}>
        <GlobeAsset x={ex - 75} y={ey - 75} w={150} />
      </div>
      <div style={{opacity: lin(f, 225, 242, 0, 1)}}>
        <Chip f={f} at={225} x={540} y={960} text="BUMI MELEWATI JALUR SERPIHANNYA" size={38} />
      </div>
      <Streak f={f} start={330} dur={52} x={920} y={1010} big len={320} travel={560} />
      <Streak f={f} start={400} dur={48} x={860} y={1120} />
      <div style={{opacity: lin(f, 345, 362, 0, 1)}}>
        <Chip f={f} at={345} x={540} y={1085} text="35 KM/DETIK" bg={AMBER} size={46} />
      </div>
      <div style={{opacity: lin(f, 440, 458, 0, 1)}}>
        <Chip f={f} at={440} x={580} y={1210} text="TERBAKAR JADI BINTANG JATUH" size={38} />
      </div>
      <KejapAt x={-50} y={1380} w={260} mood={f >= 330 ? 'takjub' : 'skeptis'} from={1255} />
    </NightBg>
  );
};

// ---------- SCENE 5: CARA NONTON (444f, absStart 1766) ----------
// Lokal: Bulan terbenam 31-102, adaptasi 115-319, tanpa teleskop 337-430.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const moonY = lin(f, 30, 150, 190, 560);
  const dark = lin(f, 60, 170, 0.45, 1);
  const gemini: [number, number][] = [[250, 300], [330, 420], [300, 560], [430, 640], [560, 560], [640, 420], [720, 300]];
  return (
    <NightBg f={f} seed="s5" dim={dark}>
      <MoonAsset x={700} y={moonY} d={240} glow opacity={lin(f, 120, 175, 1, 0.25)} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lin(f, 330, 365, 0, 0.95)}}>
        <polyline points={gemini.map(([x, y]) => `${x},${y}`).join(' ')} fill="none"
          stroke="rgba(255,246,222,0.55)" strokeWidth={4} strokeDasharray="10 10" />
        {gemini.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#FFC93C" />)}
      </svg>
      <Streak f={f} start={180} dur={46} x={900} y={300} big />
      <Streak f={f} start={300} dur={44} x={820} y={520} />
      <Title f={f} at={16} y={92} text="SESUDAH BULAN TERBENAM" size={50} />
      <div style={{opacity: lin(f, 130, 148, 0, 1)}}>
        <Chip f={f} at={130} x={430} y={760} text="CARI TEMPAT JAUH DARI LAMPU" size={38} />
      </div>
      <div style={{opacity: lin(f, 225, 243, 0, 1)}}>
        <Chip f={f} at={225} x={430} y={885} text="MATA ADAPTASI ±30 MENIT" bg={AMBER} size={40} />
      </div>
      <div style={{opacity: lin(f, 300, 318, 0, 1)}}>
        <Chip f={f} at={300} x={470} y={1010} text="PANDANG LANGIT SELUAS MUNGKIN" size={38} />
      </div>
      <div style={{opacity: lin(f, 365, 383, 0, 1)}}>
        <Chip f={f} at={365} x={540} y={1135} text="TANPA TELESKOP · JANGAN CUMA GEMINI" size={36} />
      </div>
      <Hills />
      <KejapAt x={760} y={1260} w={330} mood="senang" from={1766} />
    </NightBg>
  );
};

// ---------- SCENE 6: MUSIM HUJAN + SUMBER (401f, absStart 2198) ----------
// Lokal: musim hujan 26-114, cek langit 134-261, dua kesempatan 279-388.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const clear = lin(f, 285, 345, 0, 1);
  return (
    <NightBg f={f} seed="s6" dim={0.35 + clear * 0.65}>
      <Title f={f} at={16} y={92} text="TAPI... MUSIM HUJAN" size={56} />
      <div style={{opacity: 1 - clear * 0.82, transform: `translateX(${-clear * 190}px)`}}>
        <RainCloudAsset x={90} y={210} w={560} rain={f / 9} />
      </div>
      <div style={{opacity: 1 - clear * 0.82, transform: `translateX(${clear * 190}px)`}}>
        <RainCloudAsset x={470} y={330} w={520} rain={f / 9 + 2} />
      </div>
      <Streak f={f} start={320} dur={50} x={900} y={300} big />
      <Streak f={f} start={352} dur={46} x={800} y={470} />
      <div style={{opacity: lin(f, 60, 78, 0, 1) * (1 - clear)}}>
        <Chip f={f} at={60} x={540} y={700} text="JAWA BARAT + TENGAH" size={40} />
      </div>
      <div style={{opacity: lin(f, 160, 178, 0, 1) * (1 - clear)}}>
        <Chip f={f} at={160} x={540} y={815} text="CEK LANGIT DULU SEBELUM KELUAR" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: clear}}>
        <Chip f={f} at={300} x={540} y={745} text="MINGGU + SENIN: DUA KESEMPATAN UTAMA" bg={AMBER} size={38} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 880, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 270, 292, 0, 1), lineHeight: 1.5}}>
        Sumber: IMO 2026 Meteor Shower Calendar · NASA Science<br />“Geminids” · timeanddate Geminid 2026 · BMKG
      </div>
      <Hills />
      <KejapAt x={320} y={1030} w={440} mood={f >= 300 ? 'senang' : 'default'} from={2198} />
    </NightBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 62, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 92, file: 'sfx/pop.wav', vol: 0.95},
  {at: 157, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 227, file: 'sfx/pop.wav', vol: 0.95},
  {at: 352, file: 'sfx/pop.wav', vol: 0.95},
  {at: 622, file: 'sfx/ding.wav', vol: 0.95},
  {at: 700, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 735, file: 'sfx/tick.wav', vol: 0.95},
  {at: 885, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1100, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1255, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1350, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1480, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1600, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1766, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1896, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1991, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2131, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2198, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2258, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2358, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2498, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2587, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2595, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
