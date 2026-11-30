import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, AxolotlAsset, BlastemaAsset, TankAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const WATER1 = '#1F6E7E', WATER2 = '#2E8A96', NAVY1 = '#0F1E2E', NAVY2 = '#16324A';
const SAGE_L = '#A8BFA9';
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

// Latar akuarium — tema pembuka mengikuti topik (Amendment 2)
const WaterBg: React.FC = () => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${WATER2} 0%, ${WATER1} 70%, #175A68 100%)`}}>
    <div style={{position: 'absolute', left: 100, top: 0, width: 160, height: 900,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 100%)',
      transform: 'rotate(10deg)', transformOrigin: 'top center'}} />
    <div style={{position: 'absolute', left: 760, top: 0, width: 110, height: 700,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 100%)',
      transform: 'rotate(-8deg)', transformOrigin: 'top center'}} />
    {/* kerikil dasar */}
    <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 130,
      background: 'radial-gradient(ellipse 120% 100% at 50% 100%, rgba(201,177,140,0.55) 0%, rgba(201,177,140,0) 70%)'}} />
  </AbsoluteFill>
);

// Katak sederhana (siluet) untuk adegan neoteni — dicoret
const FrogAsset: React.FC<{x: number; y: number; w: number; opacity?: number}> = ({x, y, w, opacity = 1}) => {
  const h = (w * 300) / 460;
  return (
    <svg width={w} height={h} viewBox="0 0 460 300" style={{position: 'absolute', left: x, top: y, opacity}}>
      <ellipse cx={230} cy={200} rx={170} ry={80} fill="#3F9B5F" />
      <ellipse cx={230} cy={230} rx={140} ry={55} fill="#7FB069" opacity={0.8} />
      <circle cx={150} cy={120} r={42} fill="#3F9B5F" />
      <circle cx={310} cy={120} r={42} fill="#3F9B5F" />
      <circle cx={150} cy={112} r={16} fill="#1F2A24" />
      <circle cx={310} cy={112} r={16} fill="#1F2A24" />
      <circle cx={155} cy={106} r={5} fill="#FFFFFF" />
      <circle cx={315} cy={106} r={5} fill="#FFFFFF" />
      <path d="M150,240 Q230,270 310,240" stroke="#1F2A24" strokeWidth={6} strokeLinecap="round" fill="none" />
      <ellipse cx={80} cy={260} rx={46} ry={20} fill="#2E7D4F" />
      <ellipse cx={380} cy={260} rx={46} ry={20} fill="#2E7D4F" />
    </svg>
  );
};

// Axolotl pixel ala Minecraft — grid kotak
const PIXEL_MAP = [
  '....XXXX......',
  '..XXXXXXXX....',
  '.XXXXXXXXXX...',
  '.XXWXXXXXXX...',
  '..XXXXXXXXXX..',
  '...XXXXXX.....',
  '....XXXX......',
];
const PixelAxolotl: React.FC<{x: number; y: number; s: number; opacity?: number}> = ({x, y, s, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity}}>
    {PIXEL_MAP.map((row, ri) => (
      <div key={ri} style={{display: 'flex'}}>
        {row.split('').map((c, ci) => (
          <div key={ci} style={{width: s, height: s, background: c === 'X' ? '#F7A8B8' : c === 'W' ? '#1F2A24' : 'transparent'}} />
        ))}
      </div>
    ))}
    {/* insang pixel — menempel di atas kepala (grid atas) */}
    <div style={{position: 'absolute', left: 1 * s, top: -1 * s, width: s, height: 2 * s, background: '#E85D75'}} />
    <div style={{position: 'absolute', left: 3 * s, top: -1 * s, width: s, height: 2 * s, background: '#E85D75'}} />
    <div style={{position: 'absolute', left: 5 * s, top: -1 * s, width: s, height: 2 * s, background: '#E85D75'}} />
  </div>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V1): "Kakinya putus, tumbuh lagi." f 0-64 -> "Jantungnya rusak,
// sembuh sendiri." f 64-141 -> "Otaknya luka, pulih tanpa bekas" f 141-233 ->
// "— ini bukan superhero, ini axolotl." f 233-345.
// Visual: axolotl pink di akuarium + Kejap ngintip tepi. Teks layar: "TUMBUH LAGI".
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const axIn = spr(f, 0, 10, 190);
  const sway = f * 0.02;
  return (
    <AbsoluteFill style={{background: WATER1}}>
      <WaterBg />
      <TankAsset x={60} y={380} w={960} />
      {/* axolotl pink berenang pelan di dalam tank */}
      <div style={{opacity: axIn, transform: `translateY(${Math.sin(sway) * 12}px) scale(${axIn})`, transformOrigin: '50% 50%'}}>
        <AxolotlAsset x={260} y={560} w={560} variant="pink" swim={sway} />
      </div>
      <Chip f={f} at={0} x={540} y={120} text="TUMBUH LAGI" bg={AMBER} color={GREEN} size={64} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 141, 156, 0, 1)}}>
        JANTUNG RUSAK → SEMBUH SENDIRI
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: AMBER, opacity: lin(f, 233, 248, 0, 1)}}>
        OTAK LUKA → PULIH TANPA BEKAS
      </div>
      <div style={{opacity: lin(f, 60, 75, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: AKSI — KAKI TUMBUH LAGI DI LAB ----------
// Narasi lokal (absStart 347): S1 "Di laboratorium, axolotl yang kakinya
// putus menumbuhkan kaki baru dalam lima sampai enam minggu, tanpa bekas
// luka." f 0-221 -> S2 "Bukan cuma kaki: ekor, rahang, sebagian jantung dan
// otaknya bisa pulih, berkat gumpalan sel blastema yang membangun ulang
// bagian tubuh yang hilang." f 221-712.
// Visual: meja lab + axolotl, kaki depan TUMBUH (grow 0.2 -> 1) + blastema
// bercahaya di tunggul. AKSI: kaki memanjang + sel berdenyut.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const grow = lin(f, 371, 700, 0.2, 1, (t) => t);
  const glow = 0.5 + 0.5 * Math.sin(f * 0.15);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      {/* meja lab */}
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, height: 500, background: '#1F6E7E'}} />
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, height: 14, background: '#175A68'}} />
      <Chip f={f} at={150} x={540} y={120} text="5–6 MINGGU" bg={AMBER} color={GREEN} size={56} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 221, 236, 0, 1)}}>
        TANPA BEKAS LUKA
      </div>
      {/* axolotl di meja — kaki depan tumbuh; duduk DI ATAS meja */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <AxolotlAsset x={260} y={1197} w={560} variant="pink" grow={grow} />
      </div>
      {/* blastema bercahaya di permukaan meja, tepat di bawah ujung kaki */}
      <div style={{opacity: lin(f, 371, 386, 0, 1)}}>
        <BlastemaAsset x={439} y={1400} w={120} glow={glow} />
      </div>
      <div style={{position: 'absolute', left: 580, top: 1440, fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: AMBER, opacity: lin(f, 400, 415, 0, 1)}}>
        BLASTEMA
      </div>
      {/* empat bagian yang bisa pulih */}
      <div style={{position: 'absolute', left: 0, top: 950, width: W, textAlign: 'center'}}>
        {['EKOR', 'RAHANG', 'JANTUNG', 'OTAK'].map((t, i) => (
          <span key={t} style={{display: 'inline-block', fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: GREEN,
            background: CREAM, padding: '10px 22px', borderRadius: 999, margin: '0 10px',
            transform: `scale(${spr(f, 260 + i * 40, 10, 190)})`}}>{t}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 1050, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: SAGE, opacity: lin(f, 650, 665, 0, 1)}}>
        MEMBANGUN ULANG BAGIAN TUBUH
      </div>
      <div style={{opacity: lin(f, 680, 695, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={347} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: NEOTENI — DEWASA TANPA PERNAH DEWASA ----------
// Narasi lokal (absStart 1083): S1 "Anehnya, axolotl dewasa tanpa pernah
// benar-benar dewasa: insang luar berbulu dan ekor bersiripnya tetap ada
// seumur hidup," f 0-232 -> S2 "karena hormon tiroidnya tidak cukup untuk
// memicu metamorfosis. Itulah neoteni — dewasa dalam tubuh anak-anak."
// f 232-340.
// Visual: axolotl besar + cincin sorot di insang + katak dicoret (tak pernah
// metamorfosis) + chip NEOTENI.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const ring = lin(f, 0, 20, 0, 1) * (0.7 + 0.3 * Math.sin(f * 0.12));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <AxolotlAsset x={160} y={420} w={760} variant="pink" swim={f * 0.02} />
      </div>
      {/* cincin sorot insang luar — pusat di gugus insang (x 433–573, y 438–531) */}
      <div style={{position: 'absolute', left: 400, top: 385, width: 200, height: 200, borderRadius: '50%',
        border: '8px solid rgba(222,146,12,0.9)', opacity: ring,
        transform: `scale(${0.9 + 0.1 * ring})`, boxShadow: '0 0 40px rgba(222,146,12,0.5)'}} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 20, 35, 0, 1)}}>
        INSANG LUAR BERBULU · SEUMUR HIDUP
      </div>
      {/* katak dicoret — tak pernah metamorfosis */}
      <div style={{opacity: lin(f, 120, 135, 0, 1)}}>
        <FrogAsset x={700} y={1020} w={280} />
        <div style={{position: 'absolute', left: 690, top: 1105, width: 300, height: 10, background: '#C0392B',
          transform: `rotate(-18deg) scaleX(${lin(f, 135, 150, 0, 1)})`, transformOrigin: 'center'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1260, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: '#C0392B', opacity: lin(f, 140, 155, 0, 1)}}>
        TIDAK PERNAH METAMORFOSIS
      </div>
      <Chip f={f} at={267} x={540} y={1520} text="NEOTENI" bg={AMBER} color={GREEN} size={52} />
      <div style={{position: 'absolute', left: 0, top: 1650, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: GREEN, opacity: lin(f, 300, 315, 0, 1)}}>
        DEWASA DALAM TUBUH ANAK-ANAK
      </div>
      <div style={{opacity: lin(f, 300, 315, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="takjub" from={1083} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: GENOM 32 MILIAR — MASIH DITELITI ----------
// Narasi lokal (absStart 1423): S1 "Genomnya sepuluh kali genom manusia —
// tiga puluh dua miliar pasangan basa, dipetakan dua ribu delapan belas."
// f 0-268 -> S2 "Jumlah gennya mirip kita, tapi kenapa dia bisa membangun
// ulang tubuhnya sementara kita tidak, itu yang masih diteliti." f 268-440.
// Visual: batang perbandingan 1x vs 10x + chip 32 MILIAR + kejujuran
// "MASIH DITELITI" (bukan mekanisme selesai — pagar #5).
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const barHuman = lin(f, 0, 60, 0, 1, (t) => t);
  const barAxo = lin(f, 60, 200, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H,
        background: `linear-gradient(180deg, ${NAVY1} 0%, ${NAVY2} 100%)`}} />
      {/* heliks DNA dekoratif */}
      <svg width={220} height={500} style={{position: 'absolute', right: 40, top: 220, opacity: 0.5}}>
        <path d="M60,0 Q160,60 60,120 Q-40,180 60,240 Q160,300 60,360 Q-40,420 60,480" stroke="#4FB3BF" strokeWidth={8} fill="none" />
        <path d="M160,0 Q60,60 160,120 Q260,180 160,240 Q60,300 160,360 Q260,420 160,480" stroke="#7FD4D1" strokeWidth={8} fill="none" />
        {[60, 180, 300, 420].map((y) => (
          <line key={y} x1={95} y1={y} x2={125} y2={y} stroke="#DE920C" strokeWidth={7} />
        ))}
      </svg>
      <Chip f={f} at={152} x={540} y={120} text="32 MILIAR PASANGAN BASA" bg={AMBER} color={GREEN} size={44} />
      {/* batang perbandingan */}
      <div style={{position: 'absolute', left: 80, top: 420}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: CREAM}}>MANUSIA</div>
        <div style={{width: Math.max(10, 90 * barHuman), height: 56, background: SAGE, borderRadius: 28, marginTop: 10}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: SAGE_L, marginTop: 10, opacity: barHuman}}>1×</div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 700}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: CREAM}}>AXOLOTL</div>
        <div style={{width: Math.max(10, 900 * barAxo), height: 56, background: AMBER, borderRadius: 28, marginTop: 10}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER, marginTop: 10, opacity: barAxo}}>10×</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1000, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 268, 283, 0, 1)}}>
        JUMLAH GEN MIRIP KITA
      </div>
      <div style={{position: 'absolute', left: 0, top: 1150, width: W, textAlign: 'center', opacity: lin(f, 387, 402, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN, background: AMBER,
          padding: '14px 30px', borderRadius: 999}}>KENAPA BISA? MASIH DITELITI</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE_L, opacity: lin(f, 400, 415, 0, 1)}}>
        DIPETAKAN 2018 · NOWOSHILOW DKK., NATURE
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1423} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: KEPADATAN JATUH + MINECRAFT ----------
// Narasi lokal (absStart 1866): S1 "Kepadatan axolotl liar di kanal
// Xochimilco, satu-satunya habitat aslinya, jatuh dari enam ribu ekor per
// kilometer persegi tahun sembilan belas sembilan delapan menjadi tiga puluh
// enam ekor per kilometer persegi tahun dua ribu empat belas." f 0-398 ->
// S2 "Sementara sekitar satu juta ekor hidup di penangkaran, meledak jadi
// peliharaan sejak masuk Minecraft dua ribu dua satu." f 398-607.
// Visual: batang vertikal 1998 (tinggi) vs 2014 (nyaris nol) + axolotl pixel
// Minecraft. "36" SELALU dengan satuan /KM² (pagar #1).
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const bar98 = lin(f, 0, 139, 0, 1, (t) => t);
  const bar14 = lin(f, 350, 398, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN}}>
        KEPADATAN LIAR DI XOCHIMILCO
      </div>
      {/* batang 1998 */}
      <div style={{position: 'absolute', left: 180, bottom: 700, width: 260}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN, textAlign: 'center', opacity: bar98}}>
          6.000 /KM²
        </div>
        <div style={{width: 260, height: Math.max(4, 620 * bar98), background: SAGE, borderRadius: 20, marginTop: 10}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: SAGE, textAlign: 'center', marginTop: 12}}>1998</div>
      </div>
      {/* batang 2014 — nyaris nol */}
      <div style={{position: 'absolute', left: 640, bottom: 700, width: 260}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: AMBER, textAlign: 'center', opacity: bar14}}>
          36 /KM²
        </div>
        <div style={{width: 260, height: Math.max(4, 620 * 0.006 * bar14), background: AMBER, borderRadius: 20, marginTop: 10}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: AMBER, textAlign: 'center', marginTop: 12}}>2014</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, textAlign: 'center', opacity: lin(f, 450, 465, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>±1 JUTA HIDUP DI PENANGKARAN</span>
      </div>
      {/* axolotl pixel Minecraft */}
      <div style={{opacity: lin(f, 514, 529, 0, 1)}}>
        <PixelAxolotl x={330} y={1560} s={26} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1760, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: GREEN, opacity: lin(f, 529, 544, 0, 1)}}>
        MINECRAFT · 2021
      </div>
      <div style={{opacity: lin(f, 580, 595, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1866} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2496): S1 "Jadi hewan yang bisa menumbuhkan
// sebagian otaknya sendiri justru nyaris punah di rumahnya sendiri."
// f 0-107 -> Q1 "Ada yang pernah pelihara axolotl di rumah?" f 107-165 ->
// Q2 "Warnanya apa, pink kayak di Minecraft atau yang gelap kayak aslinya?"
// f 190-386. (VO TIDAK memuat sign-off "Aku Kejap..." — lihat make_cues.py;
// Kejap tetap tampil visual, tanpa timing sign-off.)
// Visual: axolotl pink (peliharaan) vs gelap (liar) berdampingan —
// jawaban visual untuk CTA. Chip CTA + baris Sumber.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 300, 315, 0, 1);
  return (
    <AbsoluteFill style={{background: WATER1}}>
      <WaterBg />
      <TankAsset x={90} y={360} w={900} />
      {/* pink vs gelap */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <AxolotlAsset x={130} y={490} w={400} variant="pink" swim={f * 0.02} />
      </div>
      <div style={{opacity: lin(f, 15, 30, 0, 1)}}>
        <AxolotlAsset x={550} y={490} w={380} variant="dark" swim={f * 0.02 + 0.5} flip />
      </div>
      <div style={{position: 'absolute', left: 130, top: 730, width: 400, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 28, color: CREAM, opacity: lin(f, 190, 205, 0, 1)}}>
        PINK · PELIHARAAN
      </div>
      <div style={{position: 'absolute', left: 550, top: 730, width: 380, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 28, color: CREAM, opacity: lin(f, 205, 220, 0, 1)}}>
        GELAP · LIAR
      </div>
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 0, 15, 0, 1)}}>
        NYARIS PUNAH DI RUMAHNYA SENDIRI
      </div>
      <Chip f={f} at={165} x={540} y={1000} text="PERNAH PELIHARA?" bg={AMBER} color={GREEN} size={52} />
      <Chip f={f} at={250} x={540} y={1120} text="PINK ATAU GELAP?" bg={CREAM} color={GREEN} size={44} />
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1260, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Wikipedia (Axolotl) · IUCN Red List (2019) · Nowoshilow dkk., Nature (2018) · Wiley, Developmental Dynamics · Northeastern News
      </div>
      <KejapAt x={320} y={1460} w={440} mood={f >= 300 ? 'senang' : 'default'} from={2496} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 64, file: 'sfx/pop.wav', vol: 0.95},
  {at: 141, file: 'sfx/pop.wav', vol: 0.95},
  {at: 233, file: 'sfx/pop.wav', vol: 0.95},
  {at: 345, file: 'sfx/pop.wav', vol: 0.95},
  {at: 347, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 497, file: 'sfx/pop.wav', vol: 0.95},
  {at: 568, file: 'sfx/pop.wav', vol: 0.95},
  {at: 607, file: 'sfx/pop.wav', vol: 0.95},
  {at: 647, file: 'sfx/pop.wav', vol: 0.95},
  {at: 687, file: 'sfx/pop.wav', vol: 0.95},
  {at: 727, file: 'sfx/pop.wav', vol: 0.95},
  {at: 760, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 997, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1083, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1203, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1350, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1383, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1423, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1575, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1691, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1810, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1866, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2005, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2264, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2316, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2380, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2446, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2496, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2661, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2746, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2796, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2882, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: WATER1}}>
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
