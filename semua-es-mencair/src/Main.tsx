import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, GlobeAsset, IceCapAsset, SeaIceAsset, DrownedCityAsset, WaterDropAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const DEEP1 = '#06283D', DEEP2 = '#0A3A56', DEEP3 = '#0F4C6E';
const SAGE_L = '#A8BFA9';
const WATER = '#2E7FA8', WATER_L = '#7FC4E8';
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

// ---------- Latar laut dalam — tema pembuka mengikuti topik ----------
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
    {/* cahaya dari permukaan */}
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 700,
      background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(127,196,232,0.45) 0%, rgba(127,196,232,0) 70%)'}} />
    <Bubbles f={f} />
  </AbsoluteFill>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V1): "Sekitar tujuh puluh meter. Segitu naiknya laut kalau semua es
// di Bumi mencair." f 0-191.
// Visual: Bumi + air naik menutupi globe (f 20-150). Teks layar: "GEDUNG 20
// LANTAI" (perbandingan — separuh lain dari gap, bukan duplikat lisan).
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const rise = lin(f, 20, 150, 0, 0.55);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={10} x={540} y={120} text="70 METER" bg={AMBER} color={GREEN} size={56} />
      {/* globe + air naik */}
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <GlobeAsset x={240} y={430} w={600} />
        <div style={{position: 'absolute', left: 240, top: 430, width: 600, height: 600,
          borderRadius: '50%', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 600, height: 600 * rise,
            background: 'rgba(46,127,168,0.82)', borderTop: '5px solid #7FC4E8'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 40, color: CREAM, opacity: lin(f, 30, 45, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        SETINGGI GEDUNG 20 LANTAI
      </div>
      <div style={{position: 'absolute', left: 0, top: 1330, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_L, opacity: lin(f, 60, 75, 0, 1)}}>
        KALAU SEMUA ES DI BUMI MENCAIR
      </div>
      <div style={{opacity: lin(f, 90, 105, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: INVENTARIS ES — data flat, beige ----------
// Narasi lokal (absStart 188): P2 mulai f 21. S1 "Sembilan puluh persen es
// Bumi ada di Antartika — setara lima puluh delapan meter kenaikan laut."
// f 21-209 -> S2 "Greenland tujuh meter, gletser gunung setengah meter."
// f 209-332 -> S3 "Totalnya sekitar tujuh puluh meter, dan yang dihitung
// cuma es di darat: es laut yang mengapung tidak menambah apa-apa." f 332-614.
// Visual (data flat): 3 kolom es tumbuh mengikuti angka yang diucapkan;
// demo 2 tangki: es di darat menaikkan air, es laut mengapung tidak.
const IceBar: React.FC<{f: number; at: number; x: number; h: number; label: string; value: string; valueY: number}> =
({f, at, x, h, label, value, valueY}) => {
  const g = lin(f, at, at + 60, 0, 1);
  return (
    <React.Fragment>
      <div style={{position: 'absolute', left: x - 100, top: valueY, width: 200, textAlign: 'center',
        fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color: AMBER, opacity: g}}>
        {value}
      </div>
      <div style={{position: 'absolute', left: x - 100, top: 980 - h * g, width: 200, height: Math.max(1, h * g),
        background: 'linear-gradient(180deg, #D8EEF9 0%, #7FC4E8 100%)', border: '4px solid #FFFFFF',
        borderRadius: '18px 18px 0 0', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: x - 100, top: 1000, width: 200, textAlign: 'center',
        fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: GREEN, opacity: lin(f, at, at + 15, 0, 1)}}>
        {label}
      </div>
    </React.Fragment>
  );
};

const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const landRise = lin(f, 450, 560, 0.3, 0.72);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={21} y={100} text="INVENTARIS ES BUMI" color={GREEN} size={40} />
      <Chip f={f} at={21} x={540} y={190} text="90% ES BUMI DI ANTARTIKA" bg={AMBER} color={GREEN} size={40} />
      <IceBar f={f} at={120} x={240} h={420} label="ANTARTIKA" value="58 m" valueY={500} />
      <IceBar f={f} at={230} x={540} h={52} label="GREENLAND" value="7 m" valueY={870} />
      <IceBar f={f} at={290} x={840} h={10} label="GLETSE GUNUNG" value="0,5 m" valueY={920} />
      <Chip f={f} at={360} x={540} y={1100} text="TOTAL ≈ 70 METER" bg={CREAM} color={GREEN} size={40} />
      {/* demo 2 tangki: es di darat vs es laut */}
      <div style={{opacity: lin(f, 450, 465, 0, 1)}}>
        <div style={{position: 'absolute', left: 80, top: 1260, width: 420, textAlign: 'center',
          fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN}}>ES DI DARAT</div>
        <div style={{position: 'absolute', left: 80, top: 1310, width: 420, height: 240,
          background: CREAM, border: '4px solid #D9C48A', borderRadius: 20, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 420, height: 240 * landRise,
            background: WATER, opacity: 0.85}} />
          <div style={{position: 'absolute', left: 140, bottom: 0, width: 140, height: 70, background: '#8A6D4B'}} />
          <IceCapAsset x={150} y={100} w={120} />
        </div>
        <div style={{position: 'absolute', left: 80, top: 1570, width: 420, textAlign: 'center',
          fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: '#C1552F'}}>AIR NAIK ↑</div>
        <div style={{position: 'absolute', left: 580, top: 1260, width: 420, textAlign: 'center',
          fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN}}>ES LAUT</div>
        <div style={{position: 'absolute', left: 580, top: 1310, width: 420, height: 240,
          background: CREAM, border: '4px solid #D9C48A', borderRadius: 20, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 420, height: 240 * 0.45,
            background: WATER, opacity: 0.85}} />
          <SeaIceAsset x={90} y={90} w={240} />
        </div>
        <div style={{position: 'absolute', left: 580, top: 1570, width: 420, textAlign: 'center',
          fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: SAGE}}>AIR TETAP =</div>
      </div>
      <div style={{opacity: lin(f, 500, 515, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={188} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: KOTA TENGGELAM ----------
// Narasi lokal (absStart 798): P3 mulai f 23. S1 "Tujuh puluh meter berarti
// hampir semua kota pesisir di planet ini tenggelam." f 23-157 -> S2 "Di
// Indonesia: Jakarta, Semarang, Surabaya, Makassar, Palembang — semua di
// bawah tujuh puluh meter." f 157-305 -> S3 "Pantai utara Jawa hilang dari
// peta, yang tersisa di Jawa cuma dataran tinggi: Bandung aman, tapi Jakarta
// tenggelam." f 305-520.
// Visual: skyline + air naik; 5 chip kota muncul mengikuti nama yang
// diucapkan; kartu Bandung vs Jakarta.
const CityChip: React.FC<{f: number; at: number; x: number; y: number; text: string}> =
({f, at, x, y, text}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: CREAM, color: GREEN, fontFamily: 'Pop', fontWeight: 900, fontSize: 28, letterSpacing: 1,
    padding: '12px 26px', borderRadius: 999, boxShadow: '0 8px 22px rgba(0,0,0,0.12)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const level = lin(f, 40, 300, 0.05, 0.72);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={23} y={100} text="KOTA-KOTA INI TENGGELAM" color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 170, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: SAGE, opacity: lin(f, 40, 55, 0, 1)}}>
        SEMUA DI BAWAH 70 METER
      </div>
      <div style={{opacity: lin(f, 23, 38, 0, 1)}}>
        <DrownedCityAsset x={140} y={300} w={800} level={level} />
      </div>
      <CityChip f={f} at={165} x={200} y={900} text="JAKARTA · 19 m" />
      <CityChip f={f} at={200} x={540} y={900} text="SEMARANG · 9 m" />
      <CityChip f={f} at={235} x={880} y={900} text="SURABAYA · 8 m" />
      <CityChip f={f} at={265} x={350} y={1010} text="MAKASSAR · 7 m" />
      <CityChip f={f} at={295} x={730} y={1010} text="PALEMBANG · 3 m" />
      <div style={{position: 'absolute', left: 0, top: 1150, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: GREEN, opacity: lin(f, 330, 345, 0, 1)}}>
        PANTAI UTARA JAWA HILANG DARI PETA
      </div>
      {/* kartu Bandung vs Jakarta */}
      <div style={{position: 'absolute', left: 80, top: 1360, width: 420, opacity: lin(f, 430, 445, 0, 1),
        transform: `translateY(${(1 - spr(f, 430, 10, 190)) * 30}px)`}}>
        <div style={{background: CREAM, borderRadius: 24, padding: '24px 28px', border: '4px solid #7FC4A8',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN}}>BANDUNG · 708 m</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: '#2E7D4F', marginTop: 6}}>AMAN ✓</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 580, top: 1360, width: 420, opacity: lin(f, 460, 475, 0, 1),
        transform: `translateY(${(1 - spr(f, 460, 10, 190)) * 30}px)`}}>
        <div style={{background: CREAM, borderRadius: 24, padding: '24px 28px', border: '4px solid #C1552F',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN}}>JAKARTA · 19 m</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: '#C1552F', marginTop: 6}}>TENGGELAM ✗</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: SKALA WAKTU — data flat, navy ----------
// Narasi lokal (absStart 1310): P4 mulai f 23. S1 "Tapi ini bukan besok:
// mencairkan semua es butuh ribuan tahun — model bakar-semua-bahan-bakar-
// fosil baru menghabiskan hampir seluruh Antartika dalam sepuluh ribu tahun."
// f 23-295 -> S2 "Yang sudah nyata: laut naik tiga koma enam milimeter
// setahun, dan lajunya naik dua kali lipat sejak 1993." f 295-511.
// Visual: garis waktu 2026 -> 10.000 tahun; 2 kartu data.
const RecordCard: React.FC<{f: number; at: number; y: number; big: string; label: string; color?: string}> =
({f, at, y, big, label, color = CREAM}) => (
  <div style={{position: 'absolute', left: 80, top: y, width: 920, opacity: lin(f, at, at + 15, 0, 1),
    transform: `translateY(${(1 - spr(f, at, 10, 190)) * 30}px)`}}>
    <div style={{background: 'rgba(255,246,222,0.08)', border: '2px solid rgba(255,246,222,0.25)', borderRadius: 24,
      padding: '22px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color}}>{big}</span>
      <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: SAGE_L, textAlign: 'right', lineHeight: 1.25, whiteSpace: 'pre-line'}}>{label}</span>
    </div>
  </div>
);

const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const tl = lin(f, 60, 280, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <Chip f={f} at={23} x={540} y={130} text="BUKAN BESOK" bg={AMBER} color={GREEN} size={56} />
      {/* garis waktu */}
      <div style={{position: 'absolute', left: 80, top: 480, width: 920, opacity: lin(f, 60, 75, 0, 1)}}>
        <div style={{height: 10, background: 'rgba(255,255,255,0.15)', borderRadius: 5}}>
          <div style={{width: 920 * tl, height: 10, background: AMBER, borderRadius: 5}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900,
          fontSize: 32, color: CREAM, marginTop: 16}}>
          <span>SEKARANG</span><span style={{color: AMBER}}>10.000 TAHUN</span>
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE_L, marginTop: 10,
          opacity: lin(f, 150, 165, 0, 1)}}>
          MODEL: BAKAR SEMUA BAHAN BAKAR FOSIL
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: CREAM, marginTop: 10,
          opacity: lin(f, 280, 295, 0, 1)}}>
          ANTARTIKA HAMPIR TANPA ES
        </div>
      </div>
      <RecordCard f={f} at={320} y={760} big="3,6 mm" label={'LAUT NAIK\nPER TAHUN'} />
      <RecordCard f={f} at={420} y={960} big="2×" label={'LAJUNYA\nSEJAK 1993'} color={AMBER} />
      <div style={{opacity: lin(f, 460, 475, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1310} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: 6 JUTA ORANG + SIDIK JARI GRAVITASI — data flat, beige ----------
// Narasi lokal (absStart 1818): P5 mulai f 30. S1 "Setiap sentimeter kenaikan
// laut saat ini membuat sekitar enam juta orang terpapar banjir pesisir."
// f 30-179 -> S2 "Laut tidak naik merata — di dekat es yang mencair, laut
// justru turun, karena gravitasi esnya melemah." f 179-370 -> S3 "Yang jauh
// dari esnya, termasuk Indonesia, naik lebih dari rata-rata." f 370-503.
// Visual: counter 6 juta; diagram 2 globe (dekat es turun / jauh dari es naik).
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const cnt = Math.round(6 * lin(f, 30, 120, 0, 1, (t) => t));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={30} y={100} text="SETIAP SENTIMETER" color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 210, width: W, textAlign: 'center', opacity: lin(f, 30, 45, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 96, color: AMBER}}>{cnt} JUTA</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 340, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 90, 105, 0, 1)}}>
        ORANG TERPAPAR BANJIR PESISIR
      </div>
      <div style={{position: 'absolute', left: 0, top: 400, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 110, 125, 0, 1)}}>
        PER SENTIMETER KENAIKAN LAUT
      </div>
      {/* diagram sidik jari gravitasi */}
      <div style={{position: 'absolute', left: 80, top: 500, width: 420, height: 460, opacity: lin(f, 180, 195, 0, 1)}}>
        <div style={{background: CREAM, borderRadius: 24, padding: '24px', height: 460, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)', textAlign: 'center'}}>
          <GlobeAsset x={110} y={20} w={200} />
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 52, color: WATER, marginTop: 230}}>↓ TURUN</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: GREEN, marginTop: 8}}>DEKAT ES YANG MENCAIR</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 580, top: 500, width: 420, height: 460, opacity: lin(f, 250, 265, 0, 1)}}>
        <div style={{background: CREAM, borderRadius: 24, padding: '24px', height: 460, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)', textAlign: 'center'}}>
          <GlobeAsset x={110} y={20} w={200} />
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 52, color: AMBER, marginTop: 230}}>↑ NAIK</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: GREEN, marginTop: 8}}>JAUH DARI ES</div>
        </div>
      </div>
      <Chip f={f} at={380} x={540} y={1080} text="INDONESIA" bg={AMBER} color={GREEN} size={48} />
      <div style={{position: 'absolute', left: 0, top: 1180, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: GREEN, opacity: lin(f, 400, 415, 0, 1)}}>
        NAIK LEBIH DARI RATA-RATA
      </div>
      <div style={{opacity: lin(f, 440, 455, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="takjub" from={1818} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2318): P6 mulai f 27. S1 "Jadi tujuh puluh meter itu
// bukan ramalan kiamat — ini inventaris air yang sudah ada di Bumi."
// f 27-196 -> S2 CTA "Coba cek rumah lo berapa meter di atas laut, terus
// komen di bawah." f 196-306 (dibaca cepat oleh TTS — beat dijangkar ke
// waktu ukur).
// Visual: bookend 70 METER + kartu CTA + Sumber (resep Paus V6).
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 270, 285, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={27} x={540} y={120} text="SEKITAR 70 METER" bg={AMBER} color={GREEN} size={52} />
      <div style={{position: 'absolute', left: 0, top: 230, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 40, color: CREAM, opacity: lin(f, 60, 75, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        BUKAN RAMALAN KIAMAT
      </div>
      <div style={{position: 'absolute', left: 0, top: 310, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_L, opacity: lin(f, 90, 105, 0, 1)}}>
        INI INVENTARIS AIR YANG SUDAH ADA DI BUMI
      </div>
      <div style={{opacity: lin(f, 40, 55, 0, 1)}}>
        <GlobeAsset x={330} y={480} w={420} />
      </div>
      <Chip f={f} at={196} x={540} y={1050} text="CEK RUMAH LO BERAPA METER?" bg={AMBER} color={GREEN} size={48} />
      <div style={{position: 'absolute', left: 0, top: 1160, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 220, 235, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        KOMEN DI BAWAH
      </div>
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1480, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: USGS · NSIDC · NASA · Copernicus C3S · Winkelmann et al. 2015
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 240 ? 'senang' : 'default'} from={2318} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 30, file: 'sfx/pop.wav', vol: 0.95},
  {at: 150, file: 'sfx/pop.wav', vol: 0.95},
  {at: 188, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 209, file: 'sfx/pop.wav', vol: 0.95},
  {at: 330, file: 'sfx/pop.wav', vol: 0.95},
  {at: 400, file: 'sfx/pop.wav', vol: 0.95},
  {at: 470, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 560, file: 'sfx/pop.wav', vol: 0.95},
  {at: 700, file: 'sfx/pop.wav', vol: 0.95},
  {at: 798, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 888, file: 'sfx/pop.wav', vol: 0.95},
  {at: 928, file: 'sfx/pop.wav', vol: 0.95},
  {at: 968, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1008, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1048, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1128, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1228, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1310, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1333, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1460, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1590, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1630, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1730, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1818, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1848, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1878, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1908, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1998, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2068, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2198, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2318, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2345, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2514, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2528, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2608, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2625, file: 'sfx/whoosh.wav', vol: 0.9},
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
