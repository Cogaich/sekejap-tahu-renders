import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, PlatypusAsset, ShrimpAsset, EggAsset, SeagrassAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const RIV1 = '#07332F', RIV2 = '#0B4A42', RIV3 = '#12705F';
const SAGE_L = '#A8C8B4';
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
({f, at, y, text, color = CREAM, size = 40}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1),
    textShadow: color === CREAM ? '0 2px 12px rgba(0,0,0,0.8)' : 'none'}}>{text}</div>
);

const Sub: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = SAGE_L, size = 30}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 600, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1)}}>{text}</div>
);

const Bubbles: React.FC<{f: number; n?: number}> = ({f, n = 24}) => (
  <React.Fragment>
    {Array.from({length: n}).map((_, i) => {
      const rx = random(`pbx${i}`), rs = random(`pbs${i}`), rp = random(`pbp${i}`);
      const s = 4 + rs * 10;
      const rise = ((f * 0.9 + rp * 900) % 900) / 900;
      return (
        <div key={i} style={{position: 'absolute', left: 40 + rx * 1000, top: 1600 - rise * 1500,
          width: s, height: s, borderRadius: '50%', border: '2px solid rgba(191,242,220,0.7)',
          background: 'rgba(191,242,220,0.18)', opacity: 0.25 + 0.55 * (1 - rise)}} />
      );
    })}
  </React.Fragment>
);

const RiverBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${RIV3} 0%, ${RIV2} 45%, ${RIV1} 100%)`}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 700,
      background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(168,230,200,0.4) 0%, rgba(168,230,200,0) 70%)'}} />
    <Bubbles f={f} />
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK ----------
// "Mamalia ini bertelur, menyusui, dan jantannya berbisa."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: RIV1}}>
      <RiverBg f={f} />
      <Title f={f} at={6} y={110} text="MAMALIA INI BERTELUR," size={46} />
      <Title f={f} at={26} y={175} text="MENYUSUI, JANTANNYA BERBISA" size={42} />
      <div style={{opacity: lin(f, 8, 22, 0, 1), transform: `translateY(${Math.sin(f / 22) * 12}px)`}}>
        <PlatypusAsset x={190} y={430} w={700} paddle={f / 6} />
      </div>
      <SeagrassAsset x={50} y={1120} w={210} sway={Math.sin(f / 40) * 0.03} />
      <SeagrassAsset x={840} y={1150} w={190} sway={Math.sin(f / 40 + 2) * 0.03} />
      <Chip f={f} at={62} x={540} y={1020} text="BERTELUR TAPI MENYUSUI?!" bg={AMBER} size={46} />
      <div style={{opacity: lin(f, 95, 110, 0, 1)}}>
        <KejapAt x={850} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: BERBURU TANPA MELIHAT (aksi) ----------
// absStart 127, P2 mulai f 27.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = Math.sin(f / 18) * 46;
  const closed = lin(f, 60, 110, 0, 1);
  return (
    <AbsoluteFill style={{background: RIV1}}>
      <RiverBg f={f} />
      <Title f={f} at={27} y={100} text="BERBURU TANPA MELIHAT" size={44} />
      <Sub f={f} at={70} y={175} text="MATA · TELINGA · LUBANG HIDUNG TERTUTUP" size={30} />
      {/* gelombang medan listrik dari mangsa ke paruh */}
      {[0, 1, 2].map((i) => {
        const p = ((f - 200 + i * 26) % 78) / 78;
        return (
          <div key={i} style={{position: 'absolute', left: 250 - p * 130, top: 760 - p * 60,
            width: 60 + p * 150, height: 60 + p * 150, borderRadius: '50%',
            border: '5px solid rgba(255,214,90,0.85)', opacity: lin(f, 200, 225, 0, 1) * (1 - p) * 0.9,
            transform: 'translate(-50%,-50%)'}} />
        );
      })}
      <div style={{transform: `translate(${sweep}px, ${Math.sin(f / 26) * 16}px)`}}>
        <PlatypusAsset x={270} y={430} w={680} eyeClosed={closed} paddle={f / 5} />
      </div>
      <div style={{opacity: lin(f, 180, 205, 0, 1), transform: `translateY(${Math.sin(f / 14) * 10}px)`}}>
        <ShrimpAsset x={110} y={800} w={210} wiggle={f / 7} />
      </div>
      <Chip f={f} at={250} x={540} y={1020} text="±40.000 SENSOR LISTRIK" bg={AMBER} size={46} />
      <Sub f={f} at={290} y={1130} text="MERASAKAN MEDAN LISTRIK OTOT MANGSANYA" color={CREAM} size={30} />
      <div style={{opacity: lin(f, 470, 490, 0, 1)}}>
        <Chip f={f} at={470} x={540} y={1240} text="UDANG SUSAH SEMBUNYI" bg={CREAM} size={36} />
      </div>
      <div style={{opacity: lin(f, 500, 515, 0, 1)}}>
        <KejapAt x={-30} y={1660} w={230} mood="mikir" from={127} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: BERTELUR + MENYUSUI TANPA PUTING ----------
// absStart 773, P3 mulai f 27.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={27} y={100} text="PADAHAL DIA MAMALIA" color={GREEN} size={44} />
      {/* liang bawah tanah */}
      <div style={{position: 'absolute', left: 90, top: 300, width: 900, height: 520, borderRadius: '46% 46% 40px 40px',
        background: '#8A6A4A', opacity: lin(f, 40, 60, 0, 1)}} />
      <div style={{position: 'absolute', left: 150, top: 370, width: 780, height: 410, borderRadius: '46% 46% 32px 32px',
        background: '#7A5A38', opacity: lin(f, 40, 60, 0, 1)}} />
      <div style={{opacity: lin(f, 70, 90, 0, 1)}}>
        <PlatypusAsset x={300} y={470} w={560} paddle={0} />
      </div>
      <div style={{opacity: lin(f, 110, 130, 0, 1)}}>
        <EggAsset x={330} y={700} w={86} />
        <EggAsset x={430} y={715} w={86} />
        <EggAsset x={530} y={700} w={86} />
      </div>
      <Chip f={f} at={130} x={540} y={880} text="BERTELUR 1–3 BUTIR" bg={AMBER} size={42} />
      <Sub f={f} at={170} y={985} text="DIERAMI ±2 MINGGU DI LIANG BAWAH TANAH" color={SAGE} size={29} />
      {/* susu merembes dari pori */}
      <div style={{opacity: lin(f, 330, 355, 0, 1)}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{position: 'absolute', left: 470 + i * 42, top: 1090 + Math.sin(f / 10 + i) * 6,
            width: 26, height: 26, borderRadius: '50%', background: '#FFFFFF', border: '3px solid #D9C9A8'}} />
        ))}
      </div>
      <Chip f={f} at={350} x={540} y={1170} text="MENYUSUI TANPA PUTING" bg={CREAM} size={40} />
      <Sub f={f} at={400} y={1275} text="SUSU MEREMBES DARI PORI-PORI KULIT" color={GREEN} size={30} />
      <div style={{opacity: lin(f, 450, 465, 0, 1)}}>
        <KejapAt x={850} y={1560} w={230} mood="takjub" from={773} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: JANTAN DEWASA BERBISA ----------
// absStart 1347, P4 mulai f 29.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const lunge = lin(f, 220, 260, 0, 1) * (1 - lin(f, 330, 380, 0, 1));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={29} y={100} text="JANTAN DEWASANYA BERBISA" color={GREEN} size={44} />
      <div style={{transform: `translateX(${lunge * 90}px)`}}>
        <PlatypusAsset x={90} y={360} w={620} spur={lin(f, 90, 130, 0, 1)} paddle={f / 7} />
      </div>
      <div style={{opacity: lin(f, 200, 225, 0, 1), transform: `translateX(${-lunge * 40}px)`}}>
        <PlatypusAsset x={560} y={835} w={470} flip paddle={f / 8} />
      </div>
      <Chip f={f} at={130} x={540} y={760} text="TAJI DI KAKI BELAKANG" bg={AMBER} size={38} />
      <Sub f={f} at={260} y={1140} text="BUKAN BUAT BERBURU — LAWAN SESAMA JANTAN" color={GREEN} size={29} />
      <Chip f={f} at={430} x={540} y={1240} text="NGGAK MEMATIKAN BUAT MANUSIA" bg={CREAM} size={36} />
      <Chip f={f} at={520} x={540} y={1350} text="TAPI NGGAK MEMPAN MORFIN" bg={AMBER} size={38} />
      <div style={{opacity: lin(f, 540, 555, 0, 1)}}>
        <KejapAt x={-30} y={1660} w={230} mood="skeptis" from={1347} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: TANPA GIGI/PERUT + UV ----------
// absStart 2005, P5 mulai f 26. Kalimat UV mulai ~f 300.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const glow = lin(f, 330, 400, 0, 1);
  return (
    <AbsoluteFill style={{background: '#101820'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 900,
        background: `radial-gradient(ellipse 75% 60% at 50% 0%, rgba(120,90,220,${0.15 + glow * 0.4}) 0%, rgba(120,90,220,0) 70%)`}} />
      <Title f={f} at={26} y={100} text="DAN ITU BELUM SEMUA" size={44} />
      <div style={{transform: `translateY(${Math.sin(f / 24) * 12}px)`}}>
        <PlatypusAsset x={200} y={400} w={680} glow={glow} paddle={f / 7} />
      </div>
      <div style={{opacity: 1 - lin(f, 320, 350, 0, 1)}}>
        <Chip f={f} at={80} x={300} y={880} text="TANPA GIGI" bg={CREAM} size={36} />
        <Chip f={f} at={120} x={740} y={880} text="TANPA PERUT" bg={CREAM} size={36} />
        <Chip f={f} at={180} x={540} y={1000} text="1 DARI 5 MAMALIA BERTELUR" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 350, 375, 0, 1)}}>
        <Chip f={f} at={350} x={540} y={920} text="KENA UV: BERPENDAR BIRU-HIJAU" bg={AMBER} size={40} />
        <Sub f={f} at={400} y={1030} text="BARU KETAHUAN 2020 — BUAT APA? BELUM TAHU" color={CREAM} size={29} />
      </div>
      <div style={{opacity: lin(f, 440, 455, 0, 1)}}>
        <KejapAt x={850} y={1560} w={230} mood="takjub" from={2005} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA + SUMBER ----------
// absStart 2555, P6 mulai f 29, CTA ~f 230.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: RIV1}}>
      <RiverBg f={f} />
      <Chip f={f} at={35} x={540} y={110} text="BERTELUR · MENYUSUI TANPA PUTING" bg={AMBER} size={36} />
      <Chip f={f} at={75} x={540} y={215} text="BERBURU PAKAI LISTRIK" bg={CREAM} size={38} />
      <Chip f={f} at={115} x={540} y={320} text="JANTANNYA BERBISA" bg={CREAM} size={38} />
      <div style={{transform: `translateY(${Math.sin(f / 22) * 10}px)`}}>
        <PlatypusAsset x={240} y={460} w={600} paddle={f / 7} />
      </div>
      <Chip f={f} at={235} x={540} y={920} text="BAGIAN PALING ANEHNYA YANG MANA?" bg={AMBER} size={38} />
      <Title f={f} at={260} y={1030} text="KOMEN DI BAWAH" size={36} />
      <div style={{position: 'absolute', left: 60, top: 1180, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 20, color: SAGE_L, opacity: lin(f, 268, 283, 0, 1), lineHeight: 1.5}}>
        Sumber: Anich dkk. 2020, Mammalia · Zhou dkk. 2021, Nature · Warren dkk. 2008, Nature · Australian Geographic · UWA Platypus Electroreception Fact Sheet
      </div>
      <KejapAt x={320} y={1400} w={440} mood={f >= 225 ? 'senang' : 'default'} from={2555} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 62, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 127, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 377, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 597, file: 'sfx/pop.wav', vol: 0.95},
  {at: 773, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 903, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1123, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1347, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1477, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1777, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1867, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2005, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2185, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2355, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2555, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2590, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2670, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2790, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2870, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2878, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2883, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: RIV1}}>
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
