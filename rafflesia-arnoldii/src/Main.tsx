import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, RafflesiaAsset, RafflesiaBudAsset, TetrastigmaVineAsset, FlyAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const JUNGLE1 = '#101E16', JUNGLE2 = '#1E3327', JUNGLE3 = '#2E4A34', FLOOR = '#3A2E20', FLOOR_D = '#241812';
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

// Lantai hutan hujan Sumatra — tema pembuka mengikuti topik (Amendment 2)
const JungleBg: React.FC<{glow?: number}> = ({glow = 0}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${JUNGLE1} 0%, ${JUNGLE2} 55%, ${JUNGLE3} 78%, ${FLOOR} 100%)`}}>
    {/* cahaya menembus kanopi */}
    <div style={{position: 'absolute', left: 120, top: 0, width: 180, height: 900,
      background: 'linear-gradient(180deg, rgba(245,231,188,0.20) 0%, rgba(245,231,188,0) 100%)',
      transform: 'rotate(12deg)', transformOrigin: 'top center'}} />
    <div style={{position: 'absolute', left: 700, top: 0, width: 120, height: 700,
      background: 'linear-gradient(180deg, rgba(245,231,188,0.14) 0%, rgba(245,231,188,0) 100%)',
      transform: 'rotate(-10deg)', transformOrigin: 'top center'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 420,
      background: `radial-gradient(ellipse 90% 100% at 50% 100%, rgba(222,146,12,${0.10 + 0.35 * glow}) 0%, rgba(222,146,12,0) 70%)`}} />
    {/* siluet dedaunan di tepi atas */}
    <svg width={W} height={220} style={{position: 'absolute', top: 0, left: 0}}>
      <path d="M0,0 L1080,0 L1080,60 Q900,140 760,70 Q640,150 480,80 Q320,160 180,70 Q80,130 0,60 Z" fill="#0C1710" opacity={0.8} />
    </svg>
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V1): "Seratus sebelas sentimeter." f 0-75 -> "Segitu lebar satu bunga,
// lebih lebar dari ban mobil —" f 75-128 -> "dan dia tidak punya daun, batang,
// atau akar." f 129-265.
// Visual: Rafflesia raksasa di lantai hutan + Kejap ngintip tepi + ban mobil
// sebagai pembanding skala. Teks layar: "111 CM".
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const bloomIn = spr(f, 0, 10, 190);
  const tireIn = spr(f, 75, 10, 190);
  return (
    <AbsoluteFill style={{background: JUNGLE1}}>
      <JungleBg />
      {/* Rafflesia raksasa — tengah */}
      <div style={{opacity: bloomIn, transform: `scale(${bloomIn})`, transformOrigin: '50% 50%'}}>
        <RafflesiaAsset x={190} y={560} w={700} />
      </div>
      <Chip f={f} at={0} x={540} y={120} text="111 CM" bg={AMBER} color={GREEN} size={64} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 75, 90, 0, 1)}}>
        LEBIH LEBAR DARI BAN MOBIL
      </div>
      {/* ban mobil pembanding — kiri bawah */}
      <div style={{opacity: tireIn, transform: `scale(${tireIn})`, transformOrigin: '50% 50%'}}>
        <svg width={300} height={300} style={{position: 'absolute', left: 60, top: 1380}}>
          <circle cx={150} cy={150} r={130} fill="#16221C" />
          <circle cx={150} cy={150} r={130} fill="none" stroke="#4A443E" strokeWidth={10} />
          <circle cx={150} cy={150} r={62} fill={BEIGE} />
          <circle cx={150} cy={150} r={62} fill="none" stroke="#4A443E" strokeWidth={8} />
          <circle cx={150} cy={150} r={18} fill="#4A443E" />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 60, top: 1700, width: 300, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: CREAM, opacity: lin(f, 90, 105, 0, 1)}}>
        BAN MOBIL · 65 CM
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: AMBER, opacity: lin(f, 129, 144, 0, 1)}}>
        TANPA DAUN · TANPA BATANG · TANPA AKAR
      </div>
      <div style={{opacity: lin(f, 60, 75, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: AKSI — PARASIT DI DALAM SULUR ----------
// Narasi lokal (absStart 269): S1 "Di hutan hujan Sumatra," f 0-72 ->
// S2 "Rafflesia arnoldii hidup nyaris tak terlihat." f 72-155 ->
// S3 "Dia parasit, tanpa daun, tanpa batang, tanpa akar —" f 155-187 ->
// S4 "dan seluruh hidupnya bersembunyi di dalam sulur Tetrastigma, mengisap
// air dan makanan dari inangnya." f 187-460.
// Visual: sulur Tetrastigma melintang + benang-benang parasit bercahaya di
// dalamnya + tiga organ dicoret. AKSI: benang merambat + tetes nutrisi mengalir.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const threads = lin(f, 155, 175, 0, 1);
  const drip = lin(f, 187, 460, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: FLOOR_D}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H,
        background: 'linear-gradient(180deg, #1E140C 0%, #2E2114 60%, #241812 100%)'}} />
      <Chip f={f} at={0} x={540} y={120} text="PARASIT" bg={AMBER} color={GREEN} size={56} />
      {/* sulur Tetrastigma melintang */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <TetrastigmaVineAsset x={60} y={640} w={960} />
      </div>
      {/* benang parasit di dalam sulur — titik-titik bercahaya merambat */}
      <div style={{opacity: threads}}>
        {Array.from({length: 9}).map((_, i) => {
          const px = 160 + i * 88;
          const py = 760 + Math.sin(i * 1.3) * 26;
          const on = lin(f, 155 + i * 12, 155 + i * 12 + 14, 0, 1);
          return (
            <div key={i} style={{position: 'absolute', left: px, top: py, width: 22, height: 22, borderRadius: '50%',
              background: AMBER, opacity: on, boxShadow: '0 0 18px rgba(222,146,12,0.9)'}} />
          );
        })}
        <svg width={W} height={200} style={{position: 'absolute', left: 0, top: 680}}>
          <path d="M150,90 C350,60 600,120 920,80" stroke={AMBER} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
        </svg>
      </div>
      {/* tetes nutrisi mengalir ke kuncup kecil */}
      <div style={{position: 'absolute', left: 480, top: 880, opacity: drip}}>
        <div style={{width: 26, height: 26, borderRadius: '50%', background: '#7FB069',
          transform: `translateY(${(drip * 120) % 120}px)`, boxShadow: '0 0 14px rgba(127,176,105,0.9)'}} />
      </div>
      {/* tiga organ dicoret */}
      <div style={{position: 'absolute', left: 0, top: 1140, width: W, textAlign: 'center', opacity: lin(f, 187, 202, 0, 1)}}>
        {['DAUN', 'BATANG', 'AKAR'].map((t, i) => (
          <span key={t} style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: SAGE_L, position: 'relative', margin: '0 22px'}}>
            {t}
            <span style={{position: 'absolute', left: -8, top: '52%', width: 'calc(100% + 16px)', height: 7,
              background: '#C0392B', transform: `scaleX(${lin(f, 187 + i * 14, 187 + i * 14 + 12, 0, 1)})`, transformOrigin: 'left center'}} />
          </span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 1300, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 380, 395, 0, 1)}}>
        HIDUP DI DALAM SULUR TETRASTIGMA
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={269} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: KUNCUP MEMBENGKAK → MEKAR ----------
// Narasi lokal (absStart 732): S1 "Yang muncul cuma kuncupnya:" f 0-88 ->
// S2 "membengkak pelan selama sembilan sampai sepuluh bulan sampai segede
// kubis," f 88-203 -> S3 "lalu mekar jadi lima kelopak tebal berwarna
// merah-oranye berbintik putih," f 203-355 -> S4 "dengan mangkuk besar di
// tengahnya yang hampir cukup besar buat bayi merangkak masuk." f 355-500.
// Visual: kuncup tumbuh (scale) lalu mekar jadi Rafflesia; cincin sorot di
// mangkuk saat kalimat bayi.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const grow = 0.55 + 0.45 * lin(f, 88, 203, 0, 1, (t) => t);
  const bloom = spr(f, 203, 9, 150);
  const cupRing = lin(f, 355, 375, 0, 1) * lin(f, 470, 500, 1, 0.35);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Chip f={f} at={88} x={540} y={120} text="9–10 BULAN" bg={AMBER} color={GREEN} size={56} />
      {/* kuncup membengkak — menghilang saat mekar */}
      <div style={{opacity: 1 - lin(f, 203, 225, 0, 1), transform: `scale(${grow})`, transformOrigin: '50% 100%'}}>
        <RafflesiaBudAsset x={260} y={700} w={560} />
      </div>
      {/* mekar */}
      <div style={{opacity: lin(f, 203, 225, 0, 1), transform: `scale(${bloom})`, transformOrigin: '50% 50%'}}>
        <RafflesiaAsset x={190} y={560} w={700} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 203, 218, 0, 1)}}>
        5 KELOPAK TEBAL · MERAH-ORANYE BERBINTIK PUTIH
      </div>
      {/* cincin sorot mangkuk */}
      <div style={{position: 'absolute', left: 540 - 190, top: 760, width: 380, height: 380, borderRadius: '50%',
        border: '8px solid rgba(222,146,12,0.9)', opacity: cupRing,
        transform: `scale(${0.85 + 0.15 * cupRing})`, boxShadow: '0 0 40px rgba(222,146,12,0.5)'}} />
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, textAlign: 'center', opacity: lin(f, 355, 370, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>HAMPIR MUAT BAYI MERANGKAK MASUK</span>
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="takjub" from={732} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: BAU BANGKAI + LALAT PENYERBUK ----------
// Narasi lokal (absStart 1233): S1 "Tapi jangan dekati hidungmu:" f 0-75 ->
// S2 "bunganya bau daging busuk." f 75-132 -> S3 "Senyawa belerang di dalamnya
// meniru bangkai," f 132-213 -> S4 "dan lalat bangkai yang tertipu datang
// berbondong-bondong —" f 213-313 -> S5 "tanpa sadar mereka membawa serbuk
// sari itu dari bunga jantan ke bunga betina, yang harus mekar di waktu yang
// sama dan tempat berdekatan." f 313-534.
// Visual: gelombang bau naik dari bunga + 3 lalat terbang masuk + serbuk sari
// (titik amber) berpindah bunga jantan (kecil, kanan) ke bunga betina (besar).
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const stink = lin(f, 75, 95, 0, 1);
  const flies = [313, 333, 353];
  const pollen = lin(f, 400, 534, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: JUNGLE1}}>
      <JungleBg glow={0.3} />
      {/* bunga betina — besar, kiri-tengah */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <RafflesiaAsset x={120} y={620} w={560} />
      </div>
      {/* bunga jantan — kecil, kanan */}
      <div style={{opacity: lin(f, 313, 328, 0, 1)}}>
        <RafflesiaAsset x={760} y={900} w={260} />
      </div>
      <div style={{position: 'absolute', left: 760, top: 1180, width: 260, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 26, color: SAGE_L, opacity: lin(f, 330, 345, 0, 1)}}>
        JANTAN
      </div>
      {/* gelombang bau — garis bergelombang naik */}
      <div style={{opacity: stink}}>
        {[0, 1, 2].map((i) => (
          <svg key={i} width={500} height={320} style={{position: 'absolute', left: 180 + i * 40, top: 420 - i * 30, opacity: 0.75 - i * 0.2}}>
            <path d={`M40,300 Q110,${220 - Math.sin(f * 0.08 + i) * 18} 180,240 Q250,${180 - Math.sin(f * 0.08 + i + 1) * 18} 320,200 Q400,160 460,120`}
              stroke="#A8C686" strokeWidth={7} strokeLinecap="round" fill="none" />
          </svg>
        ))}
      </div>
      <Chip f={f} at={75} x={540} y={120} text="BAU DAGING BUSUK" bg={AMBER} color={GREEN} size={48} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 213, 228, 0, 1)}}>
        SENYAWA BELERANG MENIRU BANGKAI
      </div>
      {/* lalat terbang masuk */}
      {flies.map((at, i) => {
        const p = lin(f, at, at + 90, 0, 1, (t) => t);
        const wx = 1080 - p * (1080 - (300 + i * 120));
        const wy = 300 + i * 130 + Math.sin(f * 0.3 + i * 2) * 22;
        return (
          <div key={i} style={{opacity: lin(f, at, at + 12, 0, 1)}}>
            <FlyAsset x={wx} y={wy} w={90} wing={0.5 + 0.5 * Math.sin(f * 0.9 + i)} flip />
          </div>
        );
      })}
      {/* serbuk sari berpindah jantan -> betina */}
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        {Array.from({length: 6}).map((_, i) => {
          const px = 890 - pollen * 420 + Math.sin(i * 2.1) * 30;
          const py = 1010 - pollen * 120 + Math.cos(i * 1.7) * 24;
          return (
            <div key={i} style={{position: 'absolute', left: px, top: py, width: 16, height: 16, borderRadius: '50%',
              background: AMBER, boxShadow: '0 0 12px rgba(222,146,12,0.9)'}} />
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, textAlign: 'center', opacity: lin(f, 440, 455, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: GREEN, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>LALAT TERTIPU → JADI PENYERBUK</span>
      </div>
      <div style={{opacity: lin(f, 450, 465, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="skeptis" from={1233} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: JAM MEKAR + SEJARAH 1818 ----------
// Narasi lokal (absStart 1774): S1 "Setelah menunggu hampir setahun,"
// f 0-155 -> S2 "mekarnya cuma bertahan tiga sampai tujuh hari —" f 155-214 ->
// S3 "lalu menghitam dan lumer jadi bubur." f 214-323 -> S4 "Bunga ini
// ditemukan tahun delapan belas delapan belas di Bengkulu dan dinamai dari
// Raffles dan Arnold, dan sampai hari ini tidak pernah berhasil dibudidayakan."
// f 323-491.
// Visual: garis waktu 9–10 bulan vs 3–7 hari + bunga melayu (overlay gelap
// naik) + cap "1818 · BENGKULU" + "RAFFLES + ARNOLD" + stempel.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const wiltO = lin(f, 214, 323, 0, 0.55);
  const wiltDrop = lin(f, 214, 323, 0, 26);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      {/* bunga melayu */}
      <div style={{opacity: lin(f, 0, 15, 0, 1), transform: `translateY(${wiltDrop}px) rotate(${lin(f, 214, 323, 0, 4)}deg)`, transformOrigin: '50% 50%'}}>
        <RafflesiaAsset x={290} y={380} w={500} />
      </div>
      <div style={{position: 'absolute', left: 290, top: 380, width: 500, height: 414, opacity: wiltO,
        background: 'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(36,24,18,0.55) 0%, rgba(36,24,18,0) 75%)'}} />
      {/* garis waktu */}
      <div style={{position: 'absolute', left: 60, top: 980, width: 960}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN}}>
          <span>KUNCUP</span><span>9–10 BULAN</span>
        </div>
        <div style={{width: 960 * lin(f, 30, 155, 0, 1, (t) => t), height: 40, background: SAGE, borderRadius: 20, marginTop: 8}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER, marginTop: 26}}>
          <span>MEKAR</span><span>3–7 HARI</span>
        </div>
        <div style={{width: Math.max(16, 960 * 0.06 * lin(f, 155, 214, 0, 1, (t) => t)), height: 40, background: AMBER, borderRadius: 20, marginTop: 8}} />
      </div>
      <Chip f={f} at={323} x={540} y={1300} text="1818 · BENGKULU" bg={AMBER} color={GREEN} size={44} />
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, textAlign: 'center', opacity: lin(f, 380, 395, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN}}>DINAMAI DARI RAFFLES + ARNOLD</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1560, width: W, textAlign: 'center', opacity: lin(f, 430, 445, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: '#C0392B', background: CREAM,
          padding: '12px 28px', borderRadius: 999, border: '4px solid #C0392B'}}>TAK PERNAH DIBUDIDAYAKAN</span>
      </div>
      <div style={{opacity: lin(f, 440, 455, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1774} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + sign-off + sumber ----------
// Narasi lokal (absStart 2268): S1 "Jadi bunga tunggal terbesar di dunia ini
// bukan cuma soal besar:" f 0-147 -> S2 "rekornya seratus sebelas
// sentimeter," f 147-194 -> S3 "beratnya bisa sampai sebelas kilogram,"
// f 194-266 -> S4 "tanpa daun tanpa akar, dan baunya seperti kematian."
// f 266-324 -> S5 "Kadang, yang paling aneh justru yang paling Indonesia."
// f 324-476 -> sign-off "Aku Kejap, sampai jumpa di video berikutnya!"
// f 502-565.
// Bookend: "REKOR: 111 CM" + "BERAT BISA SAMPAI 11 KG" — dua chip terpisah,
// masing-masing berlabel (rekor vs bisa sampai), TIDAK digabung jadi satu
// spesimen (pagar #1). Sumber fade-in di akhir.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 360, 375, 0, 1) * lin(f, 545, 560, 1, 0);
  return (
    <AbsoluteFill style={{background: JUNGLE1}}>
      <JungleBg glow={0.6} />
      <div style={{opacity: lin(f, 10, 25, 0, 1)}}>
        <RafflesiaAsset x={240} y={420} w={600} />
      </div>
      <Chip f={f} at={194} x={540} y={1000} text="REKOR: 111 CM" bg={AMBER} color={GREEN} size={44} />
      <Chip f={f} at={266} x={540} y={1100} text="BERAT BISA SAMPAI 11 KG" bg={CREAM} color={GREEN} size={36} />
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1260, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Guinness World Records · Wikipedia (Rafflesia) · Harvard Magazine (2017) · TaxonGuru · Royal Botanic Gardens, Kew
      </div>
      <KejapAt x={320} y={1460} w={440} mood={f >= 502 ? 'senang' : 'default'} from={2268} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 75, file: 'sfx/pop.wav', vol: 0.95},
  {at: 128, file: 'sfx/pop.wav', vol: 0.95},
  {at: 265, file: 'sfx/pop.wav', vol: 0.95},
  {at: 269, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 341, file: 'sfx/pop.wav', vol: 0.95},
  {at: 456, file: 'sfx/pop.wav', vol: 0.95},
  {at: 729, file: 'sfx/pop.wav', vol: 0.95},
  {at: 732, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 820, file: 'sfx/pop.wav', vol: 0.95},
  {at: 935, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1087, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1232, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1233, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1308, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1446, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1546, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1767, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1774, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1929, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2097, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2265, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2268, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2462, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2534, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2770, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2833, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: JUNGLE1}}>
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
