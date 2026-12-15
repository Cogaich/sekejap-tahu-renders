import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, MeganeuraAsset, ArthropleuraAsset, BeetleAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const LEAF = '#3E7A4E', LEAF2 = '#2E5C3B', RED = '#D94F3D', GOLD = '#FFC93C', TEAL = '#2E8C83';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.25)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 56}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

// hutan purba terang: beige + pohon pakis raksasa siluet + tanah
const FernTree: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = LEAF2}) => (
  <svg width={300 * s} height={560 * s} viewBox="0 0 300 560" style={{position: 'absolute', left: x, top: y}}>
    <path d="M142 560 C146 430 148 320 150 210 L162 210 C164 320 166 440 170 560 Z" fill="#6E5741" />
    <g fill="none" stroke={c} strokeWidth={17} strokeLinecap="round">
      <path d="M156 215 C90 150 40 140 8 165" /><path d="M156 205 C110 120 65 95 25 100" />
      <path d="M156 198 C150 110 130 65 100 38" /><path d="M158 198 C175 108 205 62 238 40" />
      <path d="M158 208 C215 128 258 105 292 112" /><path d="M158 218 C228 158 272 150 298 172" />
    </g>
    <g fill={c} opacity={0.85}>
      <ellipse cx={40} cy={150} rx={42} ry={17} transform="rotate(-24 40 150)" />
      <ellipse cx={262} cy={140} rx={44} ry={17} transform="rotate(22 262 140)" />
      <ellipse cx={150} cy={70} rx={20} ry={44} />
    </g>
  </svg>
);

const ForestBg: React.FC<{seed: string; children: React.ReactNode; warm?: number}> = ({seed, children, warm = 0}) => (
  <AbsoluteFill style={{background: warm > 0.5 ? '#F7D9A8' : BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={880} cy={230} r={120} fill={warm > 0.5 ? '#F2B25C' : '#F6DC9E'} />
      <ellipse cx={540} cy={1980} rx={760} ry={330} fill="#E8C98F" />
      <ellipse cx={540} cy={2060} rx={760} ry={300} fill="#DDBB7E" />
    </svg>
    <FernTree x={-70} y={980} s={1.15} c="#7FA383" />
    <FernTree x={860} y={940} s={1.25} c="#7FA383" />
    <FernTree x={-40} y={1230} s={1.35} />
    <FernTree x={830} y={1200} s={1.45} />
    {Array.from({length: 26}).map((_, i) => {
      const sx = random(`${seed}x${i}`) * 1000 + 40;
      const sy = random(`${seed}y${i}`) * 1100 + 80;
      return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: 12, height: 12, borderRadius: '50%',
        background: TEAL, opacity: 0.16 + (i % 4) * 0.07, fontFamily: 'Pop', fontWeight: 900, fontSize: 0}} />;
    })}
    {children}
  </AbsoluteFill>
);

const O2Bubbles: React.FC<{f: number; count: number; seed: string}> = ({f, count, seed}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const sx = 90 + random(`${seed}bx${i}`) * 900;
      const base = 1250 - random(`${seed}by${i}`) * 750;
      const rise = ((f * (0.7 + (i % 3) * 0.35) + i * 47) % 260);
      const r = 17 + (i % 3) * 7;
      return (
        <div key={i} style={{position: 'absolute', left: sx, top: base - rise, width: r * 2, height: r * 2,
          borderRadius: '50%', background: 'rgba(127,196,201,0.5)', border: '3px solid rgba(46,140,131,0.65)',
          color: '#1F5A52', fontFamily: 'Pop', fontWeight: 900, fontSize: r * 0.72,
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>O₂</div>
      );
    })}
  </>
);

// ---------- S1 HOOK (276f, abs 0) ----------
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const pct = Math.round(lin(f, 25, 130, 21, 35));
  return (
    <ForestBg seed="s1">
      <Title f={f} at={-10} y={80} text="OKSIGEN UDARA NAIK" size={64} />
      <div style={{transform: `translate(${Math.sin(f / 16) * 26}px, ${Math.sin(f / 11) * 16}px)`}}>
        <MeganeuraAsset x={110} y={330} w={860} flap={Math.sin(f / 3.2) * 13} />
      </div>
      <O2Bubbles f={f} count={9} seed="s1" />
      {/* gauge 21 -> 35 */}
      <div style={{position: 'absolute', left: 190, top: 950, width: 700, height: 64, borderRadius: 999,
        background: CREAM, boxShadow: '0 10px 26px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <div style={{width: `${lin(f, 25, 130, 21, 35) / 40 * 100}%`, height: '100%', background: TEAL, borderRadius: 999}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1032, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 76, color: GREEN}}>{pct}%</div>
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <Chip f={f} at={150} x={540} y={1160} text="SERANGGA RAKSASA BELUM TENTU KEMBALI" bg={AMBER} size={37} />
      </div>
      <KejapAt x={330} y={1330} w={420} mood="takjub" from={0} />
    </ForestBg>
  );
};

// ---------- S2 MODEL + RAKSASA (650f, abs 264) ----------
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s2">
      <Title f={f} at={5} y={78} text="±300 JUTA TAHUN LALU" size={60} />
      <div style={{opacity: lin(f, 20, 38, 0, 1)}}>
        <Chip f={f} at={20} x={540} y={178} text="PERKIRAAN MODEL GEOKIMIA: 30–35%" size={35} />
      </div>
      {/* Meganeura terbang melintas */}
      <div style={{transform: `translate(${lin(f, 250, 470, -260, 60)}px, ${Math.sin(f / 12) * 18}px)`,
        opacity: lin(f, 250, 285, 0, 1)}}>
        <MeganeuraAsset x={120} y={300} w={840} flap={Math.sin(f / 3.2) * 13} />
      </div>
      <div style={{opacity: lin(f, 400, 418, 0, 1)}}>
        <Chip f={f} at={400} x={540} y={830} text="MEGANEURA · BENTANG SAYAP ±70 CM" bg={AMBER} size={38} />
      </div>
      {/* Arthropleura merayap di tanah */}
      <div style={{transform: `translateX(${lin(f, 480, 640, 420, 30)}px)`, opacity: lin(f, 480, 510, 0, 1)}}>
        <ArthropleuraAsset x={60} y={1010} w={920} walk={f / 4} />
      </div>
      <div style={{opacity: lin(f, 545, 563, 0, 1)}}>
        <Chip f={f} at={545} x={540} y={1355} text="ARTHROPLEURA ±2,6 M — HIDUP LEBIH AWAL" size={36} />
      </div>
      <KejapAt x={70} y={1420} w={360} mood="takjub" from={264} />
    </ForestBg>
  );
};

// ---------- S3 TRAKEA (471f, abs 902) ----------
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const flow = (f % 90) / 90;
  return (
    <ForestBg seed="s3">
      <Title f={f} at={5} y={78} text="DUGAAN LAMANYA" size={62} />
      <div style={{transform: `translateY(${Math.sin(f / 14) * 10}px) scale(${spr(f, 30, 12, 150)})`, transformOrigin: '50% 40%'}}>
        <BeetleAsset x={290} y={260} w={500} />
      </div>
      {/* tabung trakea bercabang di atas kumbang */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lin(f, 120, 150, 0, 1)}}>
        <g fill="none" stroke={TEAL} strokeWidth={15} strokeLinecap="round">
          <path d="M540 250 L540 420" />
          <path d="M540 330 C450 380 400 440 385 520" />
          <path d="M540 330 C630 380 680 440 695 520" />
          <path d="M540 400 C480 460 460 520 462 600" />
          <path d="M540 400 C600 460 620 520 618 600" />
        </g>
        {[0, 1, 2].map((i) => {
          const p = (flow + i / 3) % 1;
          return <circle key={i} cx={540} cy={250 + p * 170} r={17} fill="#7FC4C9" stroke={TEAL} strokeWidth={4} />;
        })}
      </svg>
      <div style={{opacity: lin(f, 130, 148, 0, 1)}}>
        <Chip f={f} at={130} x={540} y={800} text="UDARA LEWAT TABUNG TRAKEA" bg={AMBER} size={40} />
      </div>
      {/* dua kumbang banding ukuran trakea */}
      <div style={{opacity: lin(f, 300, 330, 0, 1)}}>
        <BeetleAsset x={120} y={1010} w={300} />
        <BeetleAsset x={560} y={940} w={430} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <g fill="none" stroke={TEAL} strokeLinecap="round">
            <path d="M270 1010 L270 1090 M270 1050 C235 1080 225 1110 228 1145 M270 1050 C305 1080 315 1110 312 1145" strokeWidth={8} />
            <path d="M775 940 L775 1080 M775 1005 C705 1050 685 1110 690 1175 M775 1005 C845 1050 865 1110 860 1175 M775 1045 C735 1090 725 1140 730 1195 M775 1045 C815 1090 825 1140 820 1195" strokeWidth={13} />
          </g>
        </svg>
      </div>
      <div style={{opacity: lin(f, 380, 398, 0, 1)}}>
        <Chip f={f} at={380} x={540} y={1400} text="KUMBANG BESAR: PORSI TRAKEA LEBIH BESAR" size={35} />
      </div>
      <KejapAt x={650} y={1480} w={350} mood="mikir" from={902} />
    </ForestBg>
  );
};

// ---------- S4 DIGUGAT (596f, abs 1361) ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s4">
      <Title f={f} at={5} y={78} text="TETAPI CERITA ITU DIGUGAT" size={58} />
      <div style={{opacity: lin(f, 45, 63, 0, 1)}}>
        <Chip f={f} at={45} x={540} y={178} text="STUDI NATURE 2026 · 44 SPESIES" bg={RED} color={CREAM} size={38} />
      </div>
      {/* otot terbang + trakeola 1% */}
      <div style={{position: 'absolute', left: 240, top: 330, width: 600, height: 430, borderRadius: 48,
        background: '#E58B7A', boxShadow: '0 14px 34px rgba(31,42,36,0.25)', transform: `scale(${spr(f, 90, 12, 150)})`}}>
        <svg width={600} height={430} viewBox="0 0 600 430">
          <g fill="none" stroke="#C96A57" strokeWidth={10} opacity={0.8}>
            <path d="M30 90 C200 60 400 60 570 95" /><path d="M30 180 C200 150 400 150 570 185" />
            <path d="M30 270 C200 240 400 240 570 275" /><path d="M30 355 C200 328 400 328 570 358" />
          </g>
          <g fill="none" stroke={TEAL} strokeWidth={7} strokeLinecap="round" opacity={lin(f, 200, 240, 0, 1)}>
            <path d="M300 30 L300 150 M300 90 C240 120 215 160 212 210 M300 90 C360 120 385 160 388 210" />
          </g>
        </svg>
        <div style={{position: 'absolute', left: 0, top: 300, width: 600, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 44, color: '#5E2A20'}}>OTOT TERBANG</div>
      </div>
      <div style={{opacity: lin(f, 250, 268, 0, 1)}}>
        <Chip f={f} at={250} x={540} y={820} text="TRAKEOLA UMUMNYA ≤1% VOLUME OTOT" bg={AMBER} size={38} />
      </div>
      {/* ekstrapolasi ke raksasa purba */}
      <div style={{transform: `translateY(${Math.sin(f / 12) * 14}px)`, opacity: lin(f, 360, 395, 0, 1)}}>
        <MeganeuraAsset x={170} y={950} w={740} flap={Math.sin(f / 3.4) * 11} />
      </div>
      <div style={{opacity: lin(f, 470, 488, 0, 1)}}>
        <Chip f={f} at={470} x={540} y={1440} text="BATAS DIFUSI MUNGKIN BUKAN REM UTAMANYA" size={36} />
      </div>
      <KejapAt x={60} y={1500} w={340} mood="skeptis" from={1361} />
    </ForestBg>
  );
};

// ---------- S5 API (452f, abs 1945) ----------
const Flame: React.FC<{x: number; y: number; s: number; f: number; i: number}> = ({x, y, s, f, i}) => {
  const wob = Math.sin(f / 4 + i * 1.7) * 7;
  return (
    <svg width={150 * s} height={230 * s} viewBox="0 0 150 230" style={{position: 'absolute', left: x, top: y + wob * 0.4}}>
      <path d="M75 8 C95 60 132 92 132 150 C132 200 106 226 75 226 C44 226 18 200 18 150 C18 108 48 82 58 45 C66 66 74 76 82 82 C80 55 76 30 75 8 Z" fill="#E8730C" />
      <path d="M75 78 C92 112 110 130 110 162 C110 196 94 216 75 216 C56 216 40 196 40 162 C40 132 60 112 75 78 Z" fill={GOLD} />
    </svg>
  );
};
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s5" warm={1}>
      <Title f={f} at={5} y={78} text="DAMPAK YANG LEBIH DIDUKUNG: API" size={54} />
      {/* hutan kering terbakar kiri, hutan basah bertahan kanan */}
      <FernTree x={30} y={430} s={1.5} c="#8A7A3A" />
      <FernTree x={700} y={430} s={1.5} c={LEAF} />
      <div style={{opacity: lin(f, 70, 110, 0, 1)}}>
        <Flame x={90} y={760} s={1.25} f={f} i={0} />
        <Flame x={250} y={830} s={1.0} f={f} i={1} />
        <Flame x={170} y={920} s={0.8} f={f} i={2} />
      </div>
      {/* hujan tipis di hutan basah */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lin(f, 200, 240, 0, 1)}}>
        <g stroke="#5B93A8" strokeWidth={7} strokeLinecap="round">
          {Array.from({length: 9}).map((_, i) => {
            const rx = 720 + i * 36; const ry = 560 + ((f * 9 + i * 61) % 300);
            return <path key={i} d={`M${rx} ${ry} L${rx - 14} ${ry + 44}`} />;
          })}
        </g>
      </svg>
      <div style={{opacity: lin(f, 110, 128, 0, 1)}}>
        <Chip f={f} at={110} x={298} y={1180} text="BAHAN KERING MUDAH TERBAKAR" bg={RED} color={CREAM} size={27} />
      </div>
      <div style={{opacity: lin(f, 235, 253, 0, 1)}}>
        <Chip f={f} at={235} x={792} y={1180} text="HUTAN BASAH BERTAHAN" bg={TEAL} color={CREAM} size={29} />
      </div>
      <div style={{opacity: lin(f, 320, 338, 0, 1)}}>
        <Chip f={f} at={320} x={540} y={1330} text="KELEMBAPAN BAHAN BAKAR SANGAT MENENTUKAN" size={34} />
      </div>
      <KejapAt x={330} y={1450} w={400} mood="skeptis" from={1945} />
    </ForestBg>
  );
};

// ---------- S6 PENUTUP + SUMBER (311f, abs 2385) ----------
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ForestBg seed="s6" warm={1}>
      <Title f={f} at={5} y={78} text="BUKAN TOMBOL PEMBESAR HEWAN" size={56} />
      <div style={{transform: `translateY(${Math.sin(f / 12) * 14}px) scale(${lin(f, 90, 220, 0.72, 1)})`, transformOrigin: '50% 30%'}}>
        <MeganeuraAsset x={150} y={250} w={780} flap={Math.sin(f / 3.4) * 11} />
      </div>
      <O2Bubbles f={f} count={7} seed="s6" />
      <div style={{opacity: lin(f, 60, 78, 0, 1)}}>
        <Chip f={f} at={60} x={540} y={830} text="DUNIA YANG LEBIH MUDAH TERBAKAR" bg={RED} color={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <Chip f={f} at={150} x={540} y={960} text="SERANGGA BESAR HARUS BEREVOLUSI LAMA" size={36} />
      </div>
      <div style={{opacity: lin(f, 225, 243, 0, 1)}}>
        <Chip f={f} at={225} x={540} y={1090} text="OKSIGEN TINGGI MEMBUKA PELUANG" bg={AMBER} size={38} />
      </div>
      <div style={{position: 'absolute', left: 170, top: 1215, width: W - 340, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, 170, 195, 0, 1), lineHeight: 1.5, background: 'rgba(255,246,222,0.92)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Smithsonian Magazine · Kaiser dkk. 2007 (PNAS) · Snelling dkk. 2026 (Nature)
      </div>
      <KejapAt x={335} y={1380} w={410} mood="senang" from={2385} />
    </ForestBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 130, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 264, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 664, file: 'sfx/pop.wav', vol: 0.95},
  {at: 809, file: 'sfx/pop.wav', vol: 0.95},
  {at: 902, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1282, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1361, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1611, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1831, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1945, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2055, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2385, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2610, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2684, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2692, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
