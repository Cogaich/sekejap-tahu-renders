import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, MosquitoAsset, GlobeAsset, PigeonAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const RED = '#C0392B', TEAL = '#1E4A42', TEAL2 = '#12332C';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.28)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 46}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

const Person: React.FC<{x: number; y: number; s: number; shirt: string; sick?: boolean}> = ({x, y, s, shirt, sick}) => (
  <svg width={s} height={s * 1.5} viewBox="0 0 200 300" style={{position: 'absolute', left: x, top: y}}>
    <circle cx={100} cy={52} r={44} fill="#E8B98A" />
    <path d="M56 44 A44 44 0 0 1 144 44 L144 30 A44 40 0 0 0 56 30 Z" fill="#3A2E24" />
    {sick
      ? <g stroke={GREEN} strokeWidth={7} strokeLinecap="round"><path d="M72 52 L92 66 M92 52 L72 66" /><path d="M112 52 L132 66 M132 52 L112 66" /></g>
      : <g fill={GREEN}><circle cx={82} cy={54} r={6} /><circle cx={120} cy={54} r={6} /></g>}
    <path d={sick ? 'M78 88 Q100 76 122 88' : 'M78 80 Q100 96 122 80'} stroke={GREEN} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M100 104 L100 210" stroke={shirt} strokeWidth={58} strokeLinecap="round" />
    <path d="M74 130 L34 196 M126 130 L166 196" stroke={shirt} strokeWidth={26} strokeLinecap="round" />
    <path d="M86 214 L72 292 M114 214 L130 292" stroke="#33424E" strokeWidth={28} strokeLinecap="round" />
  </svg>
);

const Flower: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg width={s} height={s * 1.4} viewBox="0 0 200 280" style={{position: 'absolute', left: x, top: y}}>
    <path d="M100 280 C96 210 104 160 100 118" stroke="#3F6B3A" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M100 220 C64 210 44 186 42 156 C74 162 96 184 100 220 Z" fill="#4E8A5E" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse key={a} cx={100} cy={52} rx={27} ry={48} fill="#E8836B"
        transform={`rotate(${a} 100 92)`} />
    ))}
    <circle cx={100} cy={92} r={27} fill="#FFC93C" />
  </svg>
);

// ---------- SCENE 1: HOOK ----------
// "Nyamuk yang menularkan penyakit ke manusia ternyata minoritas kecil."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${TEAL} 0%, ${TEAL2} 100%)`}}>
      {Array.from({length: 34}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`lx${i}`) * 1020 + 30,
          top: random(`ly${i}`) * 1500 + 60, width: 5, height: 5, borderRadius: '50%',
          background: '#FFF6DE', opacity: 0.25 + 0.4 * Math.abs(Math.sin(f / 22 + i))}} />
      ))}
      <Title f={f} at={-15} y={92} text="NYAMUK PENULAR PENYAKIT" color={CREAM} size={50} />
      <Chip f={f} at={-20} x={540} y={178} text="KURANG DARI 10% SPESIES" bg={AMBER} size={46} />
      <div style={{transform: `translateY(${Math.sin(f / 9) * 16}px)`}}>
        <MosquitoAsset x={270} y={330} w={560} flap={f * 1.4} danger />
      </div>
      {/* 10 titik: 1 merah = minoritas */}
      <div style={{position: 'absolute', left: 0, top: 830, width: W, display: 'flex', justifyContent: 'center', gap: 26,
        opacity: lin(f, 52, 70, 0, 1)}}>
        {Array.from({length: 10}).map((_, i) => (
          <div key={i} style={{width: 46, height: 46, borderRadius: '50%',
            background: i === 0 ? RED : 'rgba(255,246,222,0.85)',
            transform: `scale(${spr(f, 52 + i * 4, 9, 200)})`}} />
        ))}
      </div>
      <Title f={f} at={70} y={920} text="TERNYATA MINORITAS KECIL" color={CREAM} size={42} />
      <KejapAt x={305} y={1040} w={470} mood="takjub" from={0} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: RANTAI PENULARAN PUTUS (aksi) ----------
// absStart 125. Kalimat lokal: 24-154 dengungan hilang, 171-295 rantai putus, 313-468 yang sakit sembuh.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const gone = lin(f, 60, 130, 1, 0);
  const broke = lin(f, 190, 225, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={18} y={92} text="KALAU SEMUA NYAMUK PUNAH BESOK" size={44} />
      <Person x={90} y={330} s={230} shirt="#C1552F" sick={f < 330} />
      <Person x={760} y={330} s={230} shirt="#2E7FA8" />
      {/* rantai: orang -> nyamuk -> orang */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={330} y1={470} x2={470 - broke * 60} y2={470} stroke={RED} strokeWidth={9}
          strokeDasharray="20 14" strokeLinecap="round" opacity={1 - broke * 0.75} />
        <line x1={640 + broke * 60} y1={470} x2={760} y2={470} stroke={RED} strokeWidth={9}
          strokeDasharray="20 14" strokeLinecap="round" opacity={1 - broke * 0.75} />
        {broke > 0 && (
          <g stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={broke}>
            <path d="M500 410 L580 530" /><path d="M580 410 L500 530" />
          </g>
        )}
      </svg>
      <div style={{opacity: gone, transform: `translateY(${Math.sin(f / 8) * 12 - broke * 30}px) scale(${1 - broke * 0.35})`,
        transformOrigin: '540px 470px'}}>
        <MosquitoAsset x={410} y={370} w={270} flap={f * 1.5} danger />
      </div>
      {/* kawanan kecil menghilang */}
      <div style={{opacity: gone * 0.85}}>
        <MosquitoAsset x={180} y={250} w={130} flap={f * 1.7} />
        <MosquitoAsset x={740} y={240} w={120} flap={f * 1.6} flip />
      </div>
      <Chip f={f} at={44} x={540} y={760} text="DENGUNGAN + GIGITAN HILANG" size={40} />
      <div style={{opacity: lin(f, 195, 215, 0, 1)}}>
        <Chip f={f} at={195} x={540} y={880} text="RANTAI PENULARAN PUTUS" bg={AMBER} size={44} />
      </div>
      <div style={{opacity: lin(f, 330, 350, 0, 1)}}>
        <Chip f={f} at={330} x={540} y={1000} text="YANG SUDAH SAKIT: SEMBUH DULU" size={38} />
      </div>
      <KejapAt x={320} y={1130} w={440} mood="senang" from={125} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: DATA SKALA ----------
// absStart 590. WHO lokal 62-281, Indonesia lokal 297-484.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const deaths = Math.round(lin(f, 90, 250, 0, 610));
  const cases = Math.round(lin(f, 130, 270, 0, 282));
  const card = (y: number, at: number): React.CSSProperties => ({
    position: 'absolute', left: 110, top: y, width: 860, background: CREAM, borderRadius: 36,
    padding: '34px 40px', textAlign: 'center', boxShadow: '0 14px 34px rgba(31,42,36,0.22)',
    transform: `scale(${spr(f, at, 11, 170)})`, fontFamily: 'Pop',
  });
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={16} y={92} text="SKALANYA BESAR" size={52} />
      <div style={card(230, 40)}>
        <div style={{fontWeight: 900, fontSize: 118, color: RED, lineHeight: 1}}>{deaths} RIBU</div>
        <div style={{fontWeight: 900, fontSize: 38, color: GREEN, marginTop: 12}}>KEMATIAN MALARIA · 2024</div>
      </div>
      <div style={card(590, 110)}>
        <div style={{fontWeight: 900, fontSize: 96, color: AMBER, lineHeight: 1}}>{cases} JUTA</div>
        <div style={{fontWeight: 900, fontSize: 36, color: GREEN, marginTop: 12}}>KASUS MALARIA · ESTIMASI WHO</div>
      </div>
      <div style={{opacity: lin(f, 305, 325, 0, 1)}}>
        <Chip f={f} at={305} x={540} y={960} text="INDONESIA: >257 RIBU KASUS DBD" bg={AMBER} size={42} />
      </div>
      <div style={{opacity: lin(f, 360, 380, 0, 1)}}>
        <Chip f={f} at={360} x={540} y={1075} text="TAHUN YANG SAMA: 2024" size={36} />
      </div>
      <KejapAt x={320} y={1200} w={440} mood="mikir" from={590} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: 3.500 SPESIES, <10% VEKTOR ----------
// absStart 1072. Twist lokal 22-58, spesies 73-261, betina 279-375, jantan 387-469.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={18} y={92} text="3.500 SPESIES NYAMUK" size={54} />
      {/* grid 100 titik, 8 merah (<10%) */}
      <div style={{position: 'absolute', left: 240, top: 240, width: 600, display: 'flex', flexWrap: 'wrap', gap: 18}}>
        {Array.from({length: 100}).map((_, i) => (
          <div key={i} style={{width: 42, height: 42, borderRadius: '50%',
            background: i < 8 ? RED : '#B9CDBF',
            transform: `scale(${spr(f, 60 + i * 1.6, 9, 210)})`}} />
        ))}
      </div>
      <div style={{opacity: lin(f, 205, 225, 0, 1)}}>
        <Chip f={f} at={205} x={540} y={900} text="<10% VEKTOR PENYAKIT MANUSIA" bg={AMBER} size={40} />
      </div>
      {/* betina vs jantan */}
      <div style={{opacity: lin(f, 285, 305, 0, 1), transform: `translateY(${Math.sin(f / 9) * 10}px)`}}>
        <MosquitoAsset x={70} y={1030} w={330} flap={f * 1.5} danger />
      </div>
      <div style={{opacity: lin(f, 390, 410, 0, 1)}}>
        <Flower x={800} y={1010} s={170} />
        <MosquitoAsset x={600} y={1000} w={300} flap={f * 1.4} flip />
      </div>
      <div style={{opacity: lin(f, 300, 320, 0, 1)}}>
        <Chip f={f} at={300} x={300} y={1300} text="BETINA: DARAH BUAT TELUR" size={31} />
      </div>
      <div style={{opacity: lin(f, 405, 425, 0, 1)}}>
        <Chip f={f} at={405} x={760} y={1300} text="JANTAN: NEKTAR" size={31} />
      </div>
      <KejapAt x={-40} y={1460} w={250} mood="skeptis" from={1072} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: EKOLOGI ----------
// absStart 1535. Makanan lokal 18-129, predator 142-354, beralih 365-535.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const empty = lin(f, 150, 260, 1, 0.12);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #DFF0E4 0%, #FEE5B2 62%)'}}>
      <Title f={f} at={16} y={92} text="DI ALAM, NYAMUK ITU MAKANAN" size={44} />
      {/* bukit tundra + burung */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M0 760 Q280 600 560 720 T1080 680 L1080 1920 L0 1920 Z" fill="#9DBE9F" />
        <path d="M0 860 Q360 740 720 830 T1080 800 L1080 1920 L0 1920 Z" fill="#7FA98A" />
        <ellipse cx={540} cy={1230} rx={470} ry={215} fill="#7FC4C9" />
        <ellipse cx={540} cy={1205} rx={420} ry={180} fill="#9AD3D8" />
      </svg>
      <div style={{transform: `translate(${Math.sin(f / 30) * 26}px, ${Math.sin(f / 11) * 12}px)`}}>
        <PigeonAsset x={640} y={330} w={300} flap={Math.sin(f / 5)} />
      </div>
      {/* ikan sederhana di kolam */}
      <svg width={300} height={170} viewBox="0 0 300 170" style={{position: 'absolute',
        left: 180 + Math.sin(f / 26) * 40, top: 1180}}>
        <path d="M30 85 C90 25 190 20 245 85 C190 150 90 145 30 85 Z" fill="#E8836B" />
        <path d="M245 85 L292 45 L292 125 Z" fill="#C65A44" />
        <circle cx={78} cy={72} r={11} fill={GREEN} />
        <path d="M120 45 C140 75 140 100 120 128" stroke="#C65A44" strokeWidth={9} fill="none" strokeLinecap="round" />
      </svg>
      {/* larva + nyamuk dewasa menghilang */}
      <div style={{opacity: empty}}>
        {Array.from({length: 16}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 200 + random(`lvx${i}`) * 680,
            top: 1120 + random(`lvy${i}`) * 190, width: 26, height: 11, borderRadius: 999,
            background: '#5A4632', transform: `rotate(${random(`lvr${i}`) * 70 - 35}deg)`}} />
        ))}
        <MosquitoAsset x={300} y={430} w={220} flap={f * 1.6} />
        <MosquitoAsset x={520} y={520} w={170} flap={f * 1.7} flip />
      </div>
      <Chip f={f} at={40} x={540} y={240} text="IKAN · BURUNG · SERANGGA LAIN" size={38} />
      <div style={{opacity: lin(f, 180, 200, 0, 1)}}>
        <Chip f={f} at={180} x={540} y={880} text="PREDATOR BISA KEKURANGAN MAKANAN" bg={AMBER} size={36} />
      </div>
      <div style={{opacity: lin(f, 380, 400, 0, 1)}}>
        <Chip f={f} at={380} x={580} y={1470} text="BANYAK BERALIH KE SERANGGA LAIN" size={38} />
      </div>
      <div style={{opacity: lin(f, 465, 485, 0, 1)}}>
        <Chip f={f} at={465} x={580} y={1585} text="DAMPAK JANGKA PANJANG: RELATIF MODERAT" bg={AMBER} size={33} />
      </div>
      <KejapAt x={-50} y={1440} w={240} mood="mikir" from={1535} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + SUMBER ----------
// absStart 2075. Aman lokal 30-137, palu godam 151-334, target 351-445.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const aim = lin(f, 350, 390, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={24} y={92} text="LEBIH AMAN BUAT MANUSIA" size={50} />
      <div style={{opacity: 0.55, transform: `translateY(${Math.sin(f / 10) * 10}px)`}}>
        <MosquitoAsset x={40} y={330} w={300} flap={f * 1.4} />
      </div>
      <div style={{opacity: 0.55, transform: `translateY(${Math.cos(f / 10) * 10}px)`}}>
        <MosquitoAsset x={740} y={330} w={300} flap={f * 1.5} flip />
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 9) * 12}px)`}}>
        <MosquitoAsset x={370} y={300} w={350} flap={f * 1.6} danger />
      </div>
      {/* reticle target hanya di nyamuk penular */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: aim}}>
        <circle cx={545} cy={450} r={165 - aim * 25} fill="none" stroke={RED} strokeWidth={10} />
        <g stroke={RED} strokeWidth={10} strokeLinecap="round">
          <path d="M545 240 L545 300" /><path d="M545 600 L545 660" />
          <path d="M335 450 L395 450" /><path d="M695 450 L755 450" />
        </g>
      </svg>
      <div style={{opacity: lin(f, 170, 190, 0, 1) * (1 - aim * 0.85)}}>
        <Chip f={f} at={170} x={540} y={730} text="3.500 SPESIES = PALU GODAM" bg={AMBER} size={42} />
      </div>
      <div style={{opacity: aim}}>
        <Chip f={f} at={365} x={540} y={730} text="TARGET: PENULAR PENYAKITNYA SAJA" bg={AMBER} size={40} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 855, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 300, 322, 0, 1), lineHeight: 1.5}}>
        Sumber: WHO World Malaria Report 2025 · WHO Dengue 2024 ·<br />CDC · Britannica · Nature
      </div>
      <KejapAt x={320} y={1010} w={440} mood={f >= 360 ? 'senang' : 'default'} from={2075} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 52, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 125, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 169, file: 'sfx/pop.wav', vol: 0.95},
  {at: 320, file: 'sfx/ding.wav', vol: 0.95},
  {at: 590, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 700, file: 'sfx/pop.wav', vol: 0.95},
  {at: 840, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 895, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1072, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1277, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1372, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1535, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1575, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1715, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2000, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2075, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2245, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2440, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2529, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2521, file: 'sfx/whoosh.wav', vol: 0.9},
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
