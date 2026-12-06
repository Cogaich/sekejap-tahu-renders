import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, OctopusAsset, HeartAsset, JarAsset, BrainAsset, RockAsset, BeakAsset, CoralAsset, TankAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const DEEP1 = '#06283D', DEEP2 = '#0A3A56', DEEP3 = '#0F4C6E';
const SAGE_L = '#A8BFA9';
const SAND = '#E8D5A8';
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
({f, at, y, text, color = CREAM, size = 34}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1),
    textShadow: color === CREAM ? '0 2px 12px rgba(0,0,0,0.8)' : 'none'}}>{text}</div>
);

const Bubbles: React.FC<{f: number; n?: number}> = ({f, n = 26}) => (
  <React.Fragment>
    {Array.from({length: n}).map((_, i) => {
      const rx = random(`bx${i}`), ry = random(`by${i}`), rs = random(`bs${i}`), rp = random(`bp${i}`);
      const s = 4 + rs * 10;
      const rise = ((f * 0.9 + rp * 900) % 900) / 900;
      return (
        <div key={i} style={{position: 'absolute', left: 40 + rx * 1000, top: 1600 - rise * 1500,
          width: s, height: s, borderRadius: '50%', border: '2px solid rgba(191,227,242,0.7)',
          background: 'rgba(191,227,242,0.18)', opacity: 0.25 + 0.55 * (1 - rise)}} />
      );
    })}
  </React.Fragment>
);

const SeaBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${DEEP3} 0%, ${DEEP2} 45%, ${DEEP1} 100%)`}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 700,
      background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(127,196,232,0.45) 0%, rgba(127,196,232,0) 70%)'}} />
    <Bubbles f={f} />
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK — tantangan cari gurita ----------
// Lisan (V2): "Cari gurita di karang ini — kamu nggak akan nemu."
// Catatan produksi (Goldfish K5): S1 HARUS menampilkan gurita tersamar dulu,
// baru reveal — supaya tantangan tidak terasa kosong.
// Visual: karang + gurita camo=1 (tersamar) f 0-55 -> reveal camo 1->0 f 55-85
// ("karang ini" selesai ~f 55) -> chip KETEMU! f 90 -> Kejap takjub f 100.
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const camo = 1 - lin(f, 55, 85, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={10} y={100} text="CARI GURITA DI KARANG INI" color={CREAM} size={40} />
      {/* karang */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <RockAsset x={60} y={1150} w={420} />
        <RockAsset x={620} y={1200} w={380} color="#5A5148" />
        <CoralAsset x={80} y={900} w={260} color="#E87A90" />
        <CoralAsset x={760} y={880} w={240} color="#E88A5A" flip />
        <CoralAsset x={420} y={980} w={200} color="#7FB069" />
      </div>
      {/* gurita tersamar di tengah karang */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <OctopusAsset x={240} y={480} w={600} camo={camo} armWave={Math.sin(f / 30) * 0.5 + 0.5} />
      </div>
      <Chip f={f} at={90} x={540} y={1180} text="KETEMU!" bg={AMBER} color={GREEN} size={52} />
      <div style={{position: 'absolute', left: 0, top: 1300, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 95, 110, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        KAMU NGGAK AKAN NEMU
      </div>
      <div style={{opacity: lin(f, 100, 115, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: MENGHILANG DI KARANG — S2 wajib aksi ----------
// Narasi lokal (absStart 128): P2 mulai f 18. S1 "Gurita lagi santai di
// karang." f 18-61 -> S2 "Dua ratus milidetik kemudian — dia mulai hilang."
// f 73-163 -> S3 "Kulitnya berubah warna, pola, bahkan teksturnya: dari
// halus jadi bergerigi kayak karang." f 174-316 -> S4 "Rahasianya jutaan
// kantung pigmen di kulit yang dikendalikan langsung oleh saraf." f 324-423
// -> S5 "Padahal gurita sendiri buta warna: matanya cuma melihat hitam
// putih." f 451-556.
// Visual: gurita di karang, camo 0->1 saat "mulai hilang" (f 73-163),
// chip WARNA/POLA/TEKSTUR (f 174+), titik pigmen (f 324+), panel mata
// hitam-putih (f 451+).
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const camo = lin(f, 73, 163, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={18} y={100} text="DIA MULAI HILANG" color={GREEN} size={40} />
      {/* karang bawah (hanya koral — batu dihapus: menabrak teks pigmen) */}
      <CoralAsset x={60} y={940} w={240} color="#E87A90" />
      <CoralAsset x={800} y={920} w={220} color="#7FB069" flip />
      {/* gurita menghilang */}
      <div style={{opacity: lin(f, 18, 33, 0, 1)}}>
        <OctopusAsset x={270} y={330} w={540} camo={camo} armWave={Math.sin(f / 28) * 0.5 + 0.5} />
      </div>
      {/* chip 200 ms */}
      <Chip f={f} at={80} x={540} y={1010} text="DALAM 200 MILIDETIK" bg={AMBER} color={GREEN} size={40} />
      {/* tiga perubahan */}
      <Chip f={f} at={190} x={270} y={1140} text="WARNA" bg={CREAM} color={GREEN} size={36} />
      <Chip f={f} at={230} x={540} y={1140} text="POLA" bg={CREAM} color={GREEN} size={36} />
      <Chip f={f} at={270} x={810} y={1140} text="TEKSTUR" bg={CREAM} color={GREEN} size={36} />
      {/* kantung pigmen */}
      <div style={{position: 'absolute', left: 0, top: 1260, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 324, 339, 0, 1)}}>
        JUTAAN KANTUNG PIGMEN DI KULIT
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 340, 355, 0, 1)}}>
        DIKENDALIKAN LANGSUNG OLEH SARAF
      </div>
      {/* panel buta warna */}
      <div style={{position: 'absolute', left: 80, top: 1440, width: 920, opacity: lin(f, 451, 466, 0, 1)}}>
        <div style={{background: GREEN, borderRadius: 24, padding: '24px 30px', textAlign: 'center',
          boxShadow: '0 8px 22px rgba(0,0,0,0.18)'}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: CREAM}}>
            PADAHAL MATANYA CUMA LIHAT HITAM PUTIH
          </span>
        </div>
      </div>
      <div style={{opacity: lin(f, 480, 495, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={128} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: TIGA JANTUNG, DARAH BIRU ----------
// Narasi lokal (absStart 676): P3 mulai f 27. S1 "Di dalamnya lebih aneh."
// f 27-67 -> S2 "Gurita punya tiga jantung: dua memompa darah ke insang,
// satu ke seluruh tubuh." f 81-210 -> S3 "Darahnya biru, karena oksigennya
// diangkut tembaga." f 227-296 -> S4 "Darah kita diangkut besi." f 307-336
// -> S5 "Dan saat gurita menyembur kabur, jantung utamanya berhenti
// berdetak — makanya dia lebih suka merangkak." f 354-517.
// Visual: 3 jantung berdetak (f 81+), darah biru vs besi (f 227+),
// jantung utama berhenti (f 354+) + gurita menyembur.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const beat = (ph: number) => Math.max(0, Math.sin((f + ph) * 0.28));
  const stop = 1 - lin(f, 354, 380, 0, 1);
  const jet = lin(f, 354, 420, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={27} y={100} text="DI DALAMNYA LEBIH ANEH" color={CREAM} size={40} />
      {/* tiga jantung — yang utama berdetak, lalu diam (abu-abu) saat menyembur */}
      <div style={{opacity: lin(f, 81, 96, 0, 1)}}>
        <HeartAsset x={170} y={260} s={170} beat={beat(0)} />
        <HeartAsset x={455} y={260} s={170} beat={beat(10)} />
        <div style={{opacity: stop}}>
          <HeartAsset x={740} y={240} s={210} color="#E03131" beat={beat(20)} />
        </div>
        <div style={{opacity: 1 - stop}}>
          <HeartAsset x={740} y={240} s={210} color="#8A94A0" beat={0} />
        </div>
      </div>
      <Chip f={f} at={120} x={255} y={480} text="2 KE INSANG" bg={CREAM} color={GREEN} size={30} />
      <Chip f={f} at={150} x={540} y={480} text="1 KE TUBUH" bg={AMBER} color={GREEN} size={30} />
      <Chip f={f} at={180} x={845} y={480} text="JANTUNG UTAMA" bg={CREAM} color={GREEN} size={30} />
      {/* darah biru vs besi */}
      <div style={{position: 'absolute', left: 80, top: 620, width: 440, height: 260, opacity: lin(f, 227, 242, 0, 1)}}>
        <div style={{background: '#1E5AA8', borderRadius: 24, padding: '26px', height: 260, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.25)', textAlign: 'center'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: CREAM}}>DARAH BIRU</div>
          <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 28, color: '#BFE3F2', marginTop: 12}}>OKSIGEN DIANGKUT</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: CREAM, marginTop: 6}}>TEMBAGA</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 560, top: 620, width: 440, height: 260, opacity: lin(f, 307, 322, 0, 1)}}>
        <div style={{background: '#5B2E2E', borderRadius: 24, padding: '26px', height: 260, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.25)', textAlign: 'center'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: CREAM}}>DARAH KITA</div>
          <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 28, color: '#E8C8C8', marginTop: 12}}>OKSIGEN DIANGKUT</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: CREAM, marginTop: 6}}>BESI</div>
        </div>
      </div>
      {/* jantung berhenti + menyembur */}
      <div style={{position: 'absolute', left: 0, top: 960, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 38, color: CREAM, opacity: lin(f, 360, 375, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        SAAT MENYEMBUR KABUR,
      </div>
      <div style={{position: 'absolute', left: 0, top: 1020, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 38, color: CREAM, opacity: lin(f, 375, 390, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        JANTUNG UTAMA BERHENTI
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: jet}}>
        <div style={{position: 'absolute', left: 340 + jet * 40, top: 1120, transform: `translateX(${-jet * 120}px)`}}>
          <OctopusAsset x={0} y={0} w={400} armWave={0.8} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 1560, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 34, color: SAGE_L}}>
          MAKANYA LEBIH SUKA MERANGKAK
        </div>
      </div>
      <div style={{opacity: lin(f, 470, 485, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="takjub" from={676} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: "SEMBILAN OTAK" ----------
// Narasi lokal (absStart 1192): P4 mulai f 23. S1 "Katanya gurita punya
// sembilan otak — itu singkatan, bukan sembilan otak utuh." f 23-167 ->
// S2 "Otak pusatnya satu, tapi tiap lengan punya gugus saraf sendiri."
// f 171-278 -> S3 "Dari sekitar lima ratus juta neuronnya, dua pertiga ada
// di lengan." f 295-401 -> S4 "Lengannya bisa merasakan dan mengecap
// sendiri, tanpa nunggu perintah kepala." f 412-521.
// Visual: "9 OTAK?!" dicoret jadi "SINGKATAN!" (f 23+), otak pusat + 8
// simpul saraf di lengan (f 171+), bar neuron 2/3 (f 295+), lengan mengecap
// (f 412+).
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const cross = lin(f, 90, 110, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={23} y={100} text="KATANYA 9 OTAK?" color={GREEN} size={44} />
      <div style={{position: 'absolute', left: 0, top: 190, width: W, textAlign: 'center', opacity: lin(f, 90, 105, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: '#C1552F',
          textDecoration: cross > 0.5 ? 'line-through' : 'none'}}>9 OTAK</span>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: GREEN}}> → SINGKATAN!</span>
      </div>
      {/* otak pusat + simpul lengan */}
      <div style={{opacity: lin(f, 171, 186, 0, 1)}}>
        <BrainAsset x={390} y={330} w={300} />
        <div style={{position: 'absolute', left: 0, top: 300, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 30, color: GREEN}}>
          OTAK PUSAT: CUMA 1
        </div>
      </div>
      <div style={{opacity: lin(f, 200, 215, 0, 1)}}>
        <OctopusAsset x={290} y={560} w={500} armWave={0.4} />
        <div style={{position: 'absolute', left: 0, top: 1120, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 30, color: GREEN}}>
          TIAP LENGAN PUNYA GUGUS SARAF SENDIRI
        </div>
      </div>
      {/* bar neuron */}
      <div style={{position: 'absolute', left: 80, top: 1240, width: 920, opacity: lin(f, 295, 310, 0, 1)}}>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN}}>
          ±500 JUTA NEURON
        </div>
        <div style={{marginTop: 16, height: 46, borderRadius: 23, background: '#E3D3AC', overflow: 'hidden', display: 'flex'}}>
          <div style={{width: `${66 * lin(f, 310, 370, 0, 1, (t) => t)}%`, background: AMBER, height: '100%'}} />
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 12}}>
          2/3-NYA ADA DI LENGAN
        </div>
      </div>
      {/* mengecap sendiri */}
      <div style={{position: 'absolute', left: 0, top: 1520, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 412, 427, 0, 1)}}>
        LENGAN BISA MENGECAP SENDIRI
      </div>
      <div style={{opacity: lin(f, 470, 485, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1192} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: PINTAR — TOPLES + INKY KABUR ----------
// Narasi lokal (absStart 1722): P5 mulai f 24. S1 "Pintarnya bukan
// main-main." f 24-65 -> S2 "Gurita membuka toples dari dalam." f 76-127
// -> S3 "Gurita bernama Inky pernah kabur dari akuarium di Selandia Baru,
// merangkak lewat selokan sampai ke laut." f 138-299 -> S4 "Padahal
// tubuhnya lunak semua, satu-satunya bagian keras adalah paruhnya."
// f 319-439 -> S5 "Tapi kepintaran gurita umum cuma bertahan satu sampai
// dua tahun: habis berkembang biak, gurita mati." f 459-591.
// Visual: toples + lengan buka tutup (f 76+), akuarium + jalur kabur
// Inky (f 138+), tubuh lunak + paruh (f 319+), kartu 1-2 tahun (f 459+).
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const jarO = 1 - lin(f, 138, 156, 0, 1);
  const escO = lin(f, 150, 168, 0, 1) * (1 - lin(f, 300, 318, 0, 1));
  const softO = lin(f, 312, 330, 0, 1) * (1 - lin(f, 445, 463, 0, 1));
  const escX = lin(f, 170, 290, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={24} y={100} text="PINTARNYA BUKAN MAIN-MAIN" color={CREAM} size={40} />
      {/* toples */}
      <div style={{opacity: jarO}}>
        <div style={{opacity: lin(f, 24, 39, 0, 1)}}>
          <JarAsset x={340} y={330} w={400} open={lin(f, 76, 127, 0, 1, (t) => t)} />
        </div>
        <Chip f={f} at={90} x={540} y={950} text="BUKA TOPLES DARI DALAM" bg={AMBER} color={GREEN} size={38} />
      </div>
      {/* Inky kabur */}
      <div style={{opacity: escO}}>
        <TankAsset x={90} y={300} w={380} />
        <div style={{position: 'absolute', left: 90, top: 700, width: 380, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 28, color: CREAM}}>AKUARIUM</div>
        {/* jalur kabur: garis putus-putus */}
        <svg width={W} height={300} viewBox="0 0 1080 300" style={{position: 'absolute', left: 0, top: 420}}>
          <path d="M470 120 C600 60 700 180 830 120 L990 120" fill="none" stroke={AMBER} strokeWidth={8}
            strokeDasharray="22 16" strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 470 + escX * 480, top: 400 + Math.sin(escX * 9) * 18,
          transform: `translateX(-50%)`}}>
          <OctopusAsset x={0} y={0} w={170} armWave={0.7} />
        </div>
        <Chip f={f} at={170} x={540} y={800} text="INKY — KABUR LEWAT SELOKAN" bg={AMBER} color={GREEN} size={36} />
        <div style={{position: 'absolute', left: 0, top: 900, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 600, fontSize: 28, color: SAGE_L}}>
          DARI AKUARIUM SELANDIA BARU, SAMPAI KE LAUT
        </div>
      </div>
      {/* tubuh lunak + paruh */}
      <div style={{opacity: softO}}>
        <div style={{transform: `scaleY(${1 + 0.06 * Math.sin(f / 9)})`, transformOrigin: 'center', position: 'absolute', left: 0, top: 0, width: W, height: H}}>
          <OctopusAsset x={290} y={330} w={500} armWave={0.3} />
        </div>
        <Chip f={f} at={340} x={540} y={950} text="TUBUHNYA LUNAK SEMUA" bg={CREAM} color={GREEN} size={38} />
        <div style={{position: 'absolute', left: 0, top: 1060, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 32, color: CREAM}}>
          SATU-SATUNYA YANG KERAS:
        </div>
        <BeakAsset x={465} y={1140} w={150} />
        <div style={{position: 'absolute', left: 0, top: 1260, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 40, color: AMBER}}>
          PARUHNYA
        </div>
      </div>
      {/* kartu umur */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: lin(f, 465, 480, 0, 1)}}>
        <div style={{position: 'absolute', left: 0, top: 620, width: W, textAlign: 'center'}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 130, color: AMBER}}>1–2 TAHUN</span>
        </div>
        <div style={{position: 'absolute', left: 0, top: 830, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 34, color: CREAM}}>
          HABIS BERKEMBANG BIAK,
        </div>
        <div style={{position: 'absolute', left: 0, top: 900, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 34, color: CREAM}}>
          GURITA MATI
        </div>
      </div>
      <div style={{opacity: lin(f, 520, 535, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1722} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2305): P6 mulai f 15. S1 "Jadi hewan tanpa tulang
// ini punya tiga jantung, darah biru, dan lengan yang pintar sendiri."
// f 15-174 -> S2 CTA "Pernah lihat gurita berubah warna?" f 178-276.
// Visual: bookend 3 jantung + darah biru + lengan pintar + kartu CTA +
// Sumber (resep Paus V6).
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 262, 277, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={21} x={540} y={120} text="3 JANTUNG" bg={AMBER} color={GREEN} size={52} />
      <Chip f={f} at={60} x={540} y={230} text="DARAH BIRU" bg={CREAM} color={GREEN} size={40} />
      <Chip f={f} at={100} x={540} y={340} text="LENGAN PINTAR SENDIRI" bg={CREAM} color={GREEN} size={36} />
      <div style={{opacity: lin(f, 40, 55, 0, 1)}}>
        <OctopusAsset x={290} y={470} w={500} armWave={Math.sin(f / 30) * 0.5 + 0.5} />
      </div>
      <Chip f={f} at={178} x={540} y={1080} text="PERNAH LIHAT GURITA BERUBAH WARNA?" bg={AMBER} color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 1190, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 200, 215, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        KOMEN DI BAWAH
      </div>
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1430, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 20, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Wells dkk. 1987, J. Exp. Biol. · Young 1963, Proc. Zool. Soc. London · Gutnick dkk. 2020, Current Biology · Hanlon 2007, Current Biology · Boyle &amp; Rodhouse 2005 · Natural History Museum London
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 170 ? 'senang' : 'default'} from={2305} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 55, file: 'sfx/pop.wav', vol: 0.95},
  {at: 90, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 128, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 146, file: 'sfx/pop.wav', vol: 0.95},
  {at: 220, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 320, file: 'sfx/pop.wav', vol: 0.95},
  {at: 450, file: 'sfx/pop.wav', vol: 0.95},
  {at: 580, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 676, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 703, file: 'sfx/pop.wav', vol: 0.95},
  {at: 800, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 900, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1030, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1130, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1192, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1215, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1300, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1400, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1550, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1722, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1746, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1900, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2050, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2200, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2305, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2326, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2400, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2500, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2582, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2590, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2595, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: DEEP1}}>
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
