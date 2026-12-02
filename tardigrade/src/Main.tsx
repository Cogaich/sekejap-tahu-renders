import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, TardigradeAsset, TunAsset, FotonM3Asset, WaterDropAsset, MossAsset, IceBlockAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const NAVY1 = '#0A1428', NAVY2 = '#16233D', NAVY3 = '#22345A';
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

// Langit luar angkasa — tema pembuka mengikuti topik (Amendment 2).
const Stars: React.FC<{f: number; n?: number}> = ({f, n = 70}) => (
  <React.Fragment>
    {Array.from({length: n}).map((_, i) => {
      const rx = random(`sx${i}`), ry = random(`sy${i}`), rs = random(`ss${i}`), rp = random(`sp${i}`);
      const s = 2 + rs * 3.5;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(f * 0.04 + rp * 6.28));
      return (
        <div key={i} style={{position: 'absolute', left: 30 + rx * 1020, top: 60 + ry * 1500,
          width: s, height: s, borderRadius: '50%', background: '#FFFFFF', opacity: tw * (0.35 + rs * 0.6)}} />
      );
    })}
  </React.Fragment>
);

const SpaceBg: React.FC<{f: number; push?: number}> = ({f, push = 0.03}) => {
  const sc = 1 + (push * f) / 500;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${NAVY1} 0%, ${NAVY2} 55%, ${NAVY3} 100%)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${sc})`, transformOrigin: '50% 46%'}}>
        <Stars f={f} />
      </div>
      {/* Bumi — busur biru di bawah */}
      <div style={{position: 'absolute', left: -240, bottom: -420, width: 1560, height: 700, borderRadius: '50%',
        background: 'radial-gradient(ellipse 60% 55% at 50% 0%, #2E6DA4 0%, #1B4A73 55%, #123252 100%)', opacity: 0.95}} />
      <div style={{position: 'absolute', left: -240, bottom: -420, width: 1560, height: 700, borderRadius: '50%',
        background: 'radial-gradient(ellipse 60% 22% at 50% 0%, rgba(127,196,232,0.75) 0%, rgba(127,196,232,0) 70%)'}} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 34}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: W, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1),
    textShadow: color === CREAM ? '0 2px 12px rgba(0,0,0,0.8)' : 'none'}}>{text}</div>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V1): S1 "Sepuluh hari di luar angkasa, tanpa udara, tanpa
// pelindung." f 0-72 -> S2 "Tiga ekor pulang hidup-hidup." f 72-140.
// Visual: luar angkasa + kapsul FOTON-M3 + tardigrade melayang + Bumi di
// bawah. Teks layar: "10 HARI DI LUAR ANGKASA" (angka/bukti, bukan duplikat
// lisan) lalu "3 EKOR PULANG HIDUP-HIDUP".
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const floatY = Math.sin(f * 0.05) * 14;
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <SpaceBg f={f} />
      <Chip f={f} at={0} x={540} y={120} text="10 HARI DI LUAR ANGKASA" bg={AMBER} color={GREEN} size={52} />
      <div style={{transform: `translateY(${floatY}px)`, opacity: lin(f, 10, 25, 0, 1)}}>
        <FotonM3Asset x={230} y={330} w={620} />
      </div>
      <div style={{transform: `translateY(${-floatY * 0.7}px)`, opacity: lin(f, 35, 50, 0, 1)}}>
        <TardigradeAsset x={190} y={760} w={700} walk={f / 60} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 72, 87, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        TANPA UDARA, TANPA PELINDUNG
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', opacity: lin(f, 110, 125, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: GREEN, background: AMBER,
          padding: '14px 34px', borderRadius: 999}}>3 EKOR PULANG HIDUP-HIDUP</span>
      </div>
      <div style={{opacity: lin(f, 90, 105, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: AKSI — LUMUT BASAH -> AIR HILANG -> TUN ----------
// Narasi lokal (absStart 138): P2 mulai f 21. S1 "Namanya tardigrade, alias
// beruang air." f 21-71 -> S2 "Badannya cuma setengah milimeter, berkaki
// delapan, dan hidup di lumut basah — dari pegunungan sampai laut dalam."
// f 71-373 -> S3 "Begitu airnya hilang, dia mengerut jadi bola kecil yang
// disebut tun." f 373-559.
// Visual: lumut + tardigrade jalan (kaki bergerak) -> tetes air menghilang
// -> tardigrade mengecil & memudar, tun membesar (morph, bukan potong).
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const morph = lin(f, 400, 470, 0, 1);
  const dropO = lin(f, 360, 400, 1, 0);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H,
        background: `linear-gradient(180deg, ${BEIGE} 0%, #F6DC9E 100%)`}} />
      <MossAsset x={40} y={1480} w={1000} />
      <Title f={f} at={21} y={120} text="NAMANYA TARDIGRADE" color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 210, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: SAGE, opacity: lin(f, 40, 55, 0, 1)}}>
        ALIAS BERUANG AIR
      </div>
      {/* tardigrade jalan di atas lumut — mengecil saat morph */}
      <div style={{opacity: 1 - morph, transform: `scale(${1 - morph * 0.45})`, transformOrigin: '540px 700px'}}>
        <TardigradeAsset x={140} y={560} w={800} walk={f / 45} />
      </div>
      {/* tetes air — menghilang saat "airnya hilang" */}
      <div style={{opacity: dropO}}>
        <WaterDropAsset x={120} y={380} w={110} />
        <WaterDropAsset x={860} y={420} w={90} />
        <WaterDropAsset x={760} y={300} w={70} />
      </div>
      {/* tun — membesar dari titik morph */}
      <div style={{opacity: morph, transform: `scale(${0.55 + morph * 0.45})`, transformOrigin: '540px 750px'}}>
        <TunAsset x={330} y={540} w={420} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1080, width: W, textAlign: 'center', opacity: lin(f, 373, 388, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>AIRNYA HILANG…</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1210, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 460, 475, 0, 1)}}>
        MENGERUT JADI BOLA KECIL: TUN
      </div>
      <Chip f={f} at={71} x={300} y={1380} text="0,5 MM" bg={AMBER} color={GREEN} size={44} />
      <Chip f={f} at={120} x={780} y={1380} text="8 KAKI" bg={CREAM} color={GREEN} size={44} />
      <div style={{opacity: lin(f, 500, 515, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={138} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: TUN — REKOR KETAHANAN (data flat, beige) ----------
// Narasi lokal (absStart 694): P3 mulai f 21. S1 "Di dalam tun itu, dia
// membuang sembilan puluh tujuh persen air dan mematikan metabolismenya
// sampai nyaris nol." f 21-237 -> S2 "Dalam keadaan itu dia bisa selamat
// dari beku minus dua ratus tujuh puluh dua derajat, panas seratus lima
// puluh derajat, dan radiasi seribu kali dosis mematikan buat manusia."
// f 237-555.
// Visual (data flat): tun besar + kartu 97% & ~0 + 3 kartu rekor, stagger
// mengikuti angka yang diucapkan; catatan kecil "paparan singkat" (pagar 3).
const RecordCard: React.FC<{f: number; at: number; y: number; big: string; label: string; color?: string}> =
({f, at, y, big, label, color = GREEN}) => (
  <div style={{position: 'absolute', left: 80, top: y, width: 920, opacity: lin(f, at, at + 15, 0, 1),
    transform: `translateY(${(1 - spr(f, at, 10, 190)) * 30}px)`}}>
    <div style={{background: CREAM, borderRadius: 24, padding: '22px 30px', display: 'flex',
      justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 8px 22px rgba(0,0,0,0.12)'}}>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color}}>{big}</span>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: SAGE, textAlign: 'right', lineHeight: 1.25, whiteSpace: 'pre-line'}}>{label}</span>
    </div>
  </div>
);

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={21} y={110} text="DI DALAM TUN" color={GREEN} size={40} />
      <div style={{opacity: lin(f, 21, 36, 0, 1)}}>
        <TunAsset x={390} y={230} w={300} />
      </div>
      <Chip f={f} at={60} x={280} y={600} text="97% AIR HILANG" bg={AMBER} color={GREEN} size={40} />
      <Chip f={f} at={110} x={800} y={600} text="METABOLISME ~0" bg={CREAM} color={GREEN} size={40} />
      <RecordCard f={f} at={237} y={760} big="−272°C" label={'BEKU\nNYARIS NOL ABSOLUT'} />
      <RecordCard f={f} at={330} y={960} big="+150°C" label={'PANAS\nDI ATAS TITIK DIDIH'} color="#C1552F" />
      <RecordCard f={f} at={420} y={1160} big="1000×" label={'RADIASI\nDOSIS MEMATIKAN MANUSIA'} color="#7A4E2A" />
      <div style={{position: 'absolute', left: 0, top: 1400, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 480, 495, 0, 1)}}>
        REKOR INI PAPARAN SINGKAT — DALAM KEADAAN TUN
      </div>
      <div style={{opacity: lin(f, 510, 525, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={694} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: FOTON-M3 2007 — VAKUM, 68%, 3 EKOR ----------
// Narasi lokal (absStart 1247): P4 mulai f 23. S1 "Tahun dua ribu tujuh,
// ilmuwan Eropa menaruh tardigrade kering di luar kapsul FOTON-M3 selama
// sepuluh hari." f 23-230 -> S2 "Vakum saja tidak membunuh mereka."
// f 230-299 -> S3 "Yang kena ultraviolet sebagian, enam puluh delapan persen
// bangun dalam tiga puluh menit begitu diberi air lagi — walau banyak yang
// akhirnya mati juga." f 299-549 -> S4 "Yang kena ultraviolet penuh, cuma
// tiga ekor yang selamat." f 549-664.
// Visual (space navy): kapsul + 3 baris kelompok; 68% count-up; tetes air
// di beat "diberi air lagi"; 3 ekor = tiga tun kecil.
const GroupRow: React.FC<{f: number; at: number; y: number; name: string; result: string; color: string; sub?: string}> =
({f, at, y, name, result, color, sub}) => (
  <div style={{position: 'absolute', left: 80, top: y, width: 920, opacity: lin(f, at, at + 15, 0, 1)}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: CREAM}}>{name}</span>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color}}>{result}</span>
    </div>
    {sub && <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE_L, marginTop: 6, textAlign: 'right'}}>{sub}</div>}
    <div style={{height: 6, background: 'rgba(255,255,255,0.15)', borderRadius: 3, marginTop: 12}} />
  </div>
);

const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const pct = Math.round(68 * lin(f, 340, 430, 0, 1, (t) => t));
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <SpaceBg f={f} />
      <Chip f={f} at={0} x={540} y={120} text="2007 · FOTON-M3" bg={AMBER} color={GREEN} size={52} />
      <div style={{opacity: lin(f, 23, 38, 0, 1)}}>
        <FotonM3Asset x={290} y={250} w={500} />
      </div>
      <GroupRow f={f} at={230} y={620} name="VAKUM SAJA" result="SELAMAT ✓" color="#7FC4A8" />
      <GroupRow f={f} at={299} y={800} name="UV SEBAGIAN" result={`${pct}%`} color={AMBER} sub="BANGUN DALAM 30 MENIT" />
      {/* tetes air di beat "begitu diberi air lagi" */}
      <div style={{opacity: lin(f, 400, 415, 0, 1), transform: `translateY(${lin(f, 400, 460, 0, 20)}px)`}}>
        <WaterDropAsset x={470} y={900} w={120} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 26, color: SAGE_L, opacity: lin(f, 470, 485, 0, 1)}}>
        WALAU BANYAK YANG AKHIRNYA MATI JUGA
      </div>
      <GroupRow f={f} at={549} y={1230} name="UV PENUH" result="3 EKOR" color="#E07B4C" />
      <div style={{position: 'absolute', left: 390, top: 1400, opacity: lin(f, 560, 575, 0, 1)}}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{display: 'inline-block', width: 80, height: 80, borderRadius: '50%', background: '#7A4E2A',
            border: '4px solid #5E3A1E', margin: '0 12px', transform: `scale(${spr(f, 560 + i * 18, 10, 190)})`}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 1560, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: CREAM, opacity: lin(f, 600, 615, 0, 1)}}>
        DARI RIBUAN YANG TERPAPAR
      </div>
      <div style={{opacity: lin(f, 620, 635, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="takjub" from={1247} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: 30 TAHUN BEKU — PULIH BERTAHAP ----------
// Narasi lokal (absStart 1917): P5 mulai f 30. S1 "Bahkan waktu pun tidak
// mengalahkannya." f 30-88 -> S2 "Tahun dua ribu enam belas, tardigrade
// Antartika yang beku minus dua puluh derajat selama tiga puluh tahun
// dibangunkan lagi — lalu bertelur sembilan belas butir, empat belas menetas
// sehat." f 88-434.
// Visual (beige, timeline): balok es mencair -> 3 tahap pulih BERTAHAP
// (pagar 8: JANGAN langsung bertelur begitu bangun) -> 19 telur, 14 menetas.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const melt = 1 - lin(f, 150, 280, 0, 0.45);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={30} y={110} text="BAHKAN WAKTU PUN KALAH" color={GREEN} size={40} />
      {/* timeline 1983 -> 2016 */}
      <div style={{position: 'absolute', left: 80, top: 230, width: 920, opacity: lin(f, 30, 45, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>
          <span>1983</span><span style={{color: AMBER}}>→</span><span>2016</span>
        </div>
        <div style={{height: 10, background: '#E8D9B0', borderRadius: 5, marginTop: 10}}>
          <div style={{width: 920 * lin(f, 30, 120, 0, 1, (t) => t), height: 10, background: AMBER, borderRadius: 5}} />
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: SAGE, marginTop: 12}}>
          BEKU −20°C · 30 TAHUN
        </div>
      </div>
      <div style={{opacity: lin(f, 88, 103, 0, 1)}}>
        <IceBlockAsset x={330} y={480} w={420} melt={melt} />
      </div>
      {/* 3 tahap pulih — bertahap, bukan seketika */}
      <div style={{position: 'absolute', left: 0, top: 1020, width: W, textAlign: 'center'}}>
        <span style={{display: 'inline-block', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, background: CREAM,
          padding: '12px 24px', borderRadius: 999, margin: '0 8px', opacity: lin(f, 150, 165, 0, 1)}}>HARI 1: BERGERAK</span>
        <span style={{display: 'inline-block', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, background: CREAM,
          padding: '12px 24px', borderRadius: 999, margin: '0 8px', opacity: lin(f, 220, 235, 0, 1)}}>HARI 9: MERANGKAK</span>
        <span style={{display: 'inline-block', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, background: CREAM,
          padding: '12px 24px', borderRadius: 999, margin: '0 8px', opacity: lin(f, 290, 305, 0, 1)}}>HARI 13: MAKAN</span>
      </div>
      {/* telur: 19 butir muncul, 14 di antaranya menetas (kuning) */}
      <div style={{position: 'absolute', left: 90, top: 1200, width: 900, textAlign: 'center', opacity: lin(f, 330, 345, 0, 1)}}>
        {Array.from({length: 19}).map((_, i) => {
          const hatched = i < 14;
          return (
            <span key={i} style={{display: 'inline-block', width: 64, height: 82, borderRadius: '50%',
              background: hatched ? '#F2C94C' : '#FFF6DE', border: '4px solid #D9C48A', margin: '0 6px',
              transform: `scale(${spr(f, 330 + i * 4, 10, 190)})`,
              boxShadow: hatched ? '0 0 18px rgba(242,201,76,0.7)' : 'none'}} />
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, top: 1420, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 380, 395, 0, 1)}}>
        19 TELUR · 14 MENETAS SEHAT
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1917} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2354): P6 mulai f 27. S1 "Tiga ekor itu pulang
// hidup-hidup karena satu jurus: menunggu." f 27-141 -> S2 CTA "Kalau kamu
// dikasih satu kekuatan tardigrade: kebal panas, kebal beku, atau tidur
// puluhan tahun tanpa air — kamu pilih yang mana?" f 141-394.
// (VO TIDAK memuat sign-off "Aku Kejap..." — naskah terkunci memang tanpa
// sign-off; Kejap tetap tampil visual, tanpa timing sign-off.)
// Visual: tardigrade + tun + 3 kartu pilihan kekuatan + chip CTA + Sumber.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 300, 315, 0, 1);
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <SpaceBg f={f} />
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 27, 42, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        SATU JURUS: MENUNGGU
      </div>
      <div style={{opacity: lin(f, 40, 55, 0, 1)}}>
        <TardigradeAsset x={120} y={280} w={640} walk={f / 60} />
      </div>
      <div style={{opacity: lin(f, 90, 105, 0, 1)}}>
        <TunAsset x={830} y={640} w={180} />
      </div>
      {/* 3 pilihan kekuatan — muncul mengikuti CTA */}
      <div style={{position: 'absolute', left: 80, top: 860, width: 920}}>
        {[
          {t: 'KEBAL PANAS', at: 150},
          {t: 'KEBAL BEKU', at: 210},
          {t: 'TIDUR PULUHAN TAHUN', at: 270},
        ].map((c) => (
          <div key={c.t} style={{background: CREAM, borderRadius: 24, padding: '20px 30px', marginBottom: 18,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            opacity: lin(f, c.at, c.at + 15, 0, 1), transform: `translateY(${(1 - spr(f, c.at, 10, 190)) * 30}px)`,
            boxShadow: '0 8px 22px rgba(0,0,0,0.35)'}}>
            <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN}}>{c.t}</span>
            <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER}}>?</span>
          </div>
        ))}
      </div>
      <Chip f={f} at={320} x={540} y={1330} text="KAMU PILIH YANG MANA?" bg={AMBER} color={GREEN} size={52} />
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1480, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Jönsson et al., Current Biology (2008) · Tsujimoto et al., Cryobiology (2016) · ESA / Wikipedia
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 300 ? 'senang' : 'default'} from={2354} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 72, file: 'sfx/pop.wav', vol: 0.95},
  {at: 110, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 138, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 209, file: 'sfx/pop.wav', vol: 0.95},
  {at: 400, file: 'sfx/pop.wav', vol: 0.95},
  {at: 470, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 638, file: 'sfx/pop.wav', vol: 0.95},
  {at: 694, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 750, file: 'sfx/pop.wav', vol: 0.95},
  {at: 800, file: 'sfx/pop.wav', vol: 0.95},
  {at: 930, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1020, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1110, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1170, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1247, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1280, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1470, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1560, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1650, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1780, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1850, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1917, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1970, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2070, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2140, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2210, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2260, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2354, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2400, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2500, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2560, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2620, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2690, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2749, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: NAVY1}}>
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
