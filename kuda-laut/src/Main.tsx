import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, SeahorseAsset, SeagrassAsset, PouchAsset, CoralAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const DEEP1 = '#06283D', DEEP2 = '#0A3A56', DEEP3 = '#0F4C6E';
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

// ---------- SCENE 1: HOOK — bapaknya yang hamil ----------
// Lisan (V3): "Gimana kalau yang hamil dan melahirkan itu bapaknya?"
// Visual: kuda laut jantan hamil (perut membuncit) di tengah, chip
// "BAPAKNYA YANG HAMIL?!" f 60, Kejap takjub f 100.
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={8} y={100} text="GIMANA KALAU YANG HAMIL" color={CREAM} size={42} />
      <Title f={f} at={8} y={160} text="DAN MELAHIRKAN ITU BAPAKNYA?" color={CREAM} size={42} />
      <div style={{opacity: lin(f, 10, 25, 0, 1)}}>
        <SeahorseAsset x={330} y={330} w={420} pregnant={1} swim={Math.sin(f / 30) * 0.5 + 0.5} />
      </div>
      <SeagrassAsset x={60} y={1150} w={220} sway={Math.sin(f / 40) * 0.03} />
      <SeagrassAsset x={820} y={1180} w={200} sway={Math.sin(f / 40 + 2) * 0.03} />
      <Chip f={f} at={60} x={540} y={1080} text="BAPAKNYA YANG HAMIL?!" bg={AMBER} color={GREEN} size={48} />
      <div style={{position: 'absolute', left: 0, top: 1220, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: SAGE_L, opacity: lin(f, 70, 85, 0, 1)}}>
        KUDA LAUT MEMANG ANEH
      </div>
      <div style={{opacity: lin(f, 100, 115, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: KELAHIRAN — S2 wajib aksi ----------
// Narasi lokal (absStart 122): P2 mulai f 25. S1 "Semua bermula saat si
// betina menitipkan telurnya ke kantung si jantan, lalu dibuahi di sana."
// f 25-187 -> S2 "Perut si jantan membuncit, tubuhnya mengejang —
// kontraksi demi kontraksi, ratusan anak menyembur keluar dari kantungnya."
// f 194-446 -> S3 "Sekali melahirkan, kuda laut perut besar bisa melepas
// sampai seribu anak." f 472-608.
// Visual: betina menitipkan telur ke kantung jantan (f 25+), perut
// membuncit + kontraksi (f 194+), ratusan anak menyembur (f 300+),
// chip SAMPAI 1000 ANAK (f 480+).
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const eggP = lin(f, 60, 180, 0, 1, (t) => t);
  const preg = lin(f, 200, 280, 0.3, 1);
  const contract = 1 + 0.05 * Math.sin(f / 4) * lin(f, 200, 446, 0, 1);
  const burst = lin(f, 300, 446, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={25} y={100} text="DARI PERUT BAPAKNYA" color={GREEN} size={40} />
      {/* betina (kiri, menghadap kanan) menitipkan telur */}
      <div style={{opacity: lin(f, 25, 40, 0, 1) * (1 - lin(f, 440, 470, 0, 1))}}>
        <SeahorseAsset x={80} y={330} w={300} flip pregnant={0} swim={0.3} />
      </div>
      {/* telur berpindah dari betina ke kantung jantan */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = Math.max(0, Math.min(1, eggP * 1.4 - i * 0.12));
        return (
          <div key={i} style={{position: 'absolute', left: 330 + p * 330, top: 560 - p * 60 + i * 26,
            width: 22, height: 22, borderRadius: '50%', background: '#FFF6DE',
            border: '3px solid #A8763E', opacity: lin(f, 60, 75, 0, 1) * (1 - lin(f, 170, 185, 0, 1))}} />
        );
      })}
      {/* jantan (kanan) — perut membuncit lalu kontraksi */}
      <div style={{opacity: lin(f, 25, 40, 0, 1), transform: `scaleY(${contract})`, transformOrigin: 'center'}}>
        <SeahorseAsset x={620} y={300} w={380} pregnant={preg} swim={0.5} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 950, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 200, 215, 0, 1)}}>
        PERUT MEMBUNCIT — KONTRAKSI DEMI KONTRAKSI
      </div>
      {/* ratusan anak menyembur */}
      {Array.from({length: 14}).map((_, i) => {
        const rx = random(`kb${i}x`), ry = random(`kb${i}y`), rs = random(`kb${i}s`);
        const at = 300 + i * 8;
        const p = spr(f, at, 9, 160);
        const dx = (rx - 0.5) * 620, dy = -(60 + ry * 240) * burst;
        return (
          <div key={i} style={{position: 'absolute', left: 760 + dx, top: 560 + dy,
            transform: `scale(${p * (0.5 + rs * 0.6)})`, opacity: p}}>
            <SeahorseAsset x={0} y={0} w={64} body={i % 3 === 0 ? '#E8B96F' : '#D9A05B'} />
          </div>
        );
      })}
      <Chip f={f} at={480} x={540} y={1080} text="SAMPAI 1000 ANAK" bg={AMBER} color={GREEN} size={52} />
      <div style={{position: 'absolute', left: 0, top: 1200, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 500, 515, 0, 1)}}>
        SEKALI MELAHIRKAN — KUDA LAUT PERUT BESAR
      </div>
      <div style={{opacity: lin(f, 480, 495, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={122} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: KANTUNG MIRIP PLASENTA ----------
// Narasi lokal (absStart 726): P3 mulai f 20. S1 "Tapi ini bukan sekadar
// kantung." f 20-80 -> S2 "Dinding kantungnya menipis, dipenuhi pembuluh
// darah — berubah jadi organ mirip plasenta." f 95-256 -> S3 "Si bapak
// memasok oksigen, membuang karbon dioksida, bahkan menyalurkan lemak dan
// kalsium ke anak-anaknya." f 276-454 -> S4 "Dia menyesuaikan kadar garam
// di kantung, supaya anaknya siap hidup di laut begitu lahir." f 476-611.
// Visual: penampang kantung + pembuluh (f 20+), chip MIRIP PLASENTA
// (f 110+), chip OKSIGEN / CO2 / LEMAK+KALSIUM (f 280+), chip GARAM (f 480+).
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={20} y={100} text="BUKAN SEKADAR KANTUNG" color={CREAM} size={40} />
      <div style={{opacity: lin(f, 20, 35, 0, 1)}}>
        <PouchAsset x={290} y={240} w={500} eggs={lin(f, 95, 160, 0, 1)} />
      </div>
      <Chip f={f} at={110} x={540} y={830} text="MIRIP PLASENTA" bg={AMBER} color={GREEN} size={48} />
      <div style={{position: 'absolute', left: 0, top: 950, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE_L, opacity: lin(f, 130, 145, 0, 1)}}>
        DINDING MENIPIS, DIPENUHI PEMBULUH DARAH
      </div>
      <Chip f={f} at={280} x={270} y={1080} text="OKSIGEN" bg={CREAM} color={GREEN} size={36} />
      <Chip f={f} at={310} x={540} y={1080} text="CO₂" bg={CREAM} color={GREEN} size={36} />
      <Chip f={f} at={340} x={810} y={1080} text="LEMAK + KALSIUM" bg={CREAM} color={GREEN} size={36} />
      <div style={{position: 'absolute', left: 0, top: 1200, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 380, 395, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        SEMUA DISALURKAN SI BAPAK
      </div>
      <Chip f={f} at={480} x={540} y={1330} text="KADAR GARAM DIATUR" bg={AMBER} color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 1450, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE_L, opacity: lin(f, 500, 515, 0, 1)}}>
        SUPAYA ANAKNYA SIAP HIDUP DI LAUT
      </div>
      <div style={{opacity: lin(f, 520, 535, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="takjub" from={726} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: 2–4 MINGGU, KURANG DARI 0,5% ----------
// Narasi lokal (absStart 1334): P4 mulai f 22. S1 "Hamilnya dua sampai
// empat minggu, tergantung spesies dan suhu air." f 22-142 -> S2 "Tapi
// dari semua anak yang lahir, kurang dari setengah persen yang selamat
// sampai dewasa — lima dari seribu." f 154-367 -> S3 "Sisanya dimakan
// predator atau terseret arus." f 386-467.
// Visual: chip 2–4 MINGGU (f 30+), bar survival 1000 -> 5 (f 160+),
// chip predator / arus (f 390+).
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const barW = 0.5 * lin(f, 190, 260, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={22} y={100} text="HAMILNYA CUMA 2–4 MINGGU" color={GREEN} size={40} />
      <Chip f={f} at={30} x={540} y={240} text="TERGANTUNG SPESIES + SUHU AIR" bg={CREAM} color={GREEN} size={32} />
      <div style={{position: 'absolute', left: 0, top: 400, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 40, color: GREEN, opacity: lin(f, 160, 175, 0, 1)}}>
        DARI 1000 ANAK YANG LAHIR…
      </div>
      {/* bar survival: 0,5% */}
      <div style={{position: 'absolute', left: 80, top: 520, width: 920, opacity: lin(f, 190, 205, 0, 1)}}>
        <div style={{height: 46, borderRadius: 23, background: '#E3D3AC', overflow: 'hidden', display: 'flex'}}>
          <div style={{width: `${barW}%`, background: AMBER, height: '100%'}} />
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 12}}>
          KURANG DARI 0,5% YANG SELAMAT
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 700, width: W, textAlign: 'center', opacity: lin(f, 230, 245, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 120, color: AMBER}}>CUMA 5</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 850, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 250, 265, 0, 1)}}>
        YANG SELAMAT SAMPAI DEWASA
      </div>
      {/* sisanya: predator + arus */}
      <Chip f={f} at={390} x={270} y={1020} text="DIMAKAN PREDATOR" bg={CREAM} color={GREEN} size={34} />
      <Chip f={f} at={420} x={810} y={1020} text="TERSERET ARUS" bg={CREAM} color={GREEN} size={34} />
      <div style={{opacity: lin(f, 386, 401, 0, 1)}}>
        <SeahorseAsset x={120} y={1150} w={150} swim={0.4} opacity={0.9} />
        <SeahorseAsset x={420} y={1250} w={120} flip swim={0.6} opacity={0.7} />
        <SeahorseAsset x={760} y={1180} w={140} swim={0.5} opacity={0.8} />
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1334} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: IKAN YANG KEBALIK-BALIK ----------
// Narasi lokal (absStart 1800): P5 mulai f 23. S1 "Kuda laut memang ikan
// yang kebalik-balik." f 23-96 -> S2 "Dia berenang tegak dan lambat —
// kuda laut kerdil cuma satu setengah meter per jam." f 106-236 -> S3
// "Matanya bergerak sendiri-sendiri kayak bunglon, ekornya mencengkeram
// rumput laut, dan dia tidak punya perut: makan tiga puluh sampai lima
// puluh kali sehari." f 254-525 -> S4 "Pasangannya pun setia satu musim:
// tiap pagi mereka menari berdua, ekor bertaut, diduga buat menyelaraskan
// siklus berbiak." f 538-696.
// Visual: kuda laut tegak (f 23+), chip 1,5 M/JAM (f 120+), chip mata /
// ekor / makan (f 260+), pasangan menari ekor bertaut (f 540+).
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const dance = Math.sin(f / 26) * 0.06;
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={23} y={100} text="IKAN YANG KEBALIK-BALIK" color={CREAM} size={40} />
      <div style={{opacity: lin(f, 23, 38, 0, 1) * (1 - lin(f, 530, 548, 0, 1))}}>
        <SeahorseAsset x={380} y={280} w={320} swim={Math.sin(f / 30) * 0.5 + 0.5} />
      </div>
      <div style={{opacity: 1 - lin(f, 530, 548, 0, 1)}}>
        <Chip f={f} at={110} x={540} y={900} text="BERENANG TEGAK" bg={CREAM} color={GREEN} size={38} />
        <Chip f={f} at={150} x={540} y={1010} text="KERDIL: 1,5 METER PER JAM" bg={AMBER} color={GREEN} size={38} />
      </div>
      <div style={{opacity: 1 - lin(f, 530, 548, 0, 1)}}>
        <Chip f={f} at={260} x={270} y={1150} text="MATA GERAK SENDIRI" bg={CREAM} color={GREEN} size={32} />
        <Chip f={f} at={300} x={810} y={1150} text="EKOR MENCENGKERAM" bg={CREAM} color={GREEN} size={32} />
        <Chip f={f} at={340} x={540} y={1270} text="MAKAN 30–50× SEHARI" bg={CREAM} color={GREEN} size={36} />
      </div>
      <div style={{opacity: lin(f, 300, 315, 0, 1) * (1 - lin(f, 530, 548, 0, 1))}}>
        <SeagrassAsset x={80} y={1400} w={200} sway={Math.sin(f / 40) * 0.03} />
        <SeagrassAsset x={820} y={1420} w={180} sway={Math.sin(f / 40 + 2) * 0.03} />
      </div>
      {/* pasangan menari, ekor bertaut */}
      <div style={{opacity: lin(f, 540, 555, 0, 1)}}>
        <div style={{transform: `rotate(${dance}rad)`, transformOrigin: '540px 1500px', position: 'absolute', left: 0, top: 0, width: W, height: H}}>
          <SeahorseAsset x={300} y={330} w={300} flip swim={0.4} />
          <SeahorseAsset x={540} y={330} w={300} swim={0.6} />
        </div>
        <Chip f={f} at={560} x={540} y={950} text="SETIA SATU MUSIM" bg={AMBER} color={GREEN} size={40} />
        <div style={{position: 'absolute', left: 0, top: 1060, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 580, 595, 0, 1),
          textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
          TIAP PAGI MENARI BERDUA
        </div>
      </div>
      <div style={{opacity: lin(f, 620, 635, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1800} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2491): P6 mulai f 19. S1 "Jadi kuda laut perut
// besar yang bapaknya hamil, melahirkan seribu anak, lalu hampir semuanya
// hilang." f 19-233 -> S2 CTA "Kamu pernah lihat kuda laut asli?"
// f 242-360.
// Visual: bookend 3 chip + kartu CTA + Sumber (resep Paus V6).
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 340, 355, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={25} x={540} y={120} text="BAPAKNYA HAMIL" bg={AMBER} color={GREEN} size={48} />
      <Chip f={f} at={65} x={540} y={230} text="1000 ANAK" bg={CREAM} color={GREEN} size={40} />
      <Chip f={f} at={105} x={540} y={340} text="HAMPIR SEMUA HILANG" bg={CREAM} color={GREEN} size={36} />
      <div style={{opacity: lin(f, 40, 55, 0, 1)}}>
        <SeahorseAsset x={340} y={470} w={400} pregnant={1} swim={Math.sin(f / 30) * 0.5 + 0.5} />
      </div>
      <Chip f={f} at={245} x={540} y={1080} text="KAMU PERNAH LIHAT KUDA LAUT ASLI?" bg={AMBER} color={GREEN} size={36} />
      <div style={{position: 'absolute', left: 0, top: 1190, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 265, 280, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        KOMEN DI BAWAH
      </div>
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1430, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 20, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Whittington dkk. 2021, Placenta · Jones &amp; Avise 2003, Current Biology · Foster &amp; Vincent 2004, J. Fish Biol. · Skalkos dkk., J. Comp. Physiol. B · OPCF Hong Kong / National Aquarium Baltimore · Guinness World Records 2009
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 235 ? 'senang' : 'default'} from={2491} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 60, file: 'sfx/pop.wav', vol: 0.95},
  {at: 100, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 122, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 202, file: 'sfx/pop.wav', vol: 0.95},
  {at: 422, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 602, file: 'sfx/pop.wav', vol: 0.95},
  {at: 726, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 826, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1006, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1076, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1206, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1334, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1364, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1494, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1724, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1800, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1910, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2060, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2130, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2340, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2491, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2516, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2556, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2596, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2736, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2851, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2859, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2864, file: 'sfx/whoosh.wav', vol: 0.9},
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
