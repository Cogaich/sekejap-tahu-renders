import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, MantisShrimpAsset, MantisEyeAsset, BubbleBurstAsset, RonggengStallAsset, CoralAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const DEEP1 = '#06283D', DEEP2 = '#0A3A56', DEEP3 = '#0F4C6E';
const SAGE_L = '#A8BFA9';
const WATER = '#2E7FA8', WATER_L = '#7FC4E8';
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
// Lisan (V2): "Matanya punya dua belas reseptor warna — manusia cuma tiga."
// f 0-103. Visual: mata mantis raksasa + pita 12 reseptor (tontonan).
// Teks layar: "12 RESEPTOR WARNA" + perbandingan manusia 3 — separuh lain
// dari gap (angka yang diucapkan, divisualkan, bukan diduplikasi kata).
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={10} x={540} y={120} text="12 RESEPTOR WARNA" bg={AMBER} color={GREEN} size={56} />
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <MantisEyeAsset x={290} y={300} w={500} />
      </div>
      {/* perbandingan manusia: 3 titik */}
      <div style={{position: 'absolute', left: 0, top: 980, width: W, textAlign: 'center', opacity: lin(f, 45, 60, 0, 1)}}>
        <div style={{display: 'inline-flex', gap: 18, alignItems: 'center', background: 'rgba(255,246,222,0.12)',
          border: '2px solid rgba(255,246,222,0.35)', borderRadius: 999, padding: '16px 34px'}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: CREAM}}>MANUSIA:</span>
          <span style={{width: 26, height: 26, borderRadius: '50%', background: '#E03131'}} />
          <span style={{width: 26, height: 26, borderRadius: '50%', background: '#8AC926'}} />
          <span style={{width: 26, height: 26, borderRadius: '50%', background: '#2B4ED8'}} />
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: CREAM}}>CUMA 3</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1140, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 30, color: SAGE_L, opacity: lin(f, 60, 75, 0, 1)}}>
        MATA UDANG MANTIS MERAK
      </div>
      <div style={{opacity: lin(f, 70, 85, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: PUKULAN — S2 wajib aksi ----------
// Narasi lokal (absStart 95): P2 mulai f 16. S1 "Namanya udang mantis merak,
// panjangnya cuma sekitar sepuluh sentimeter." f 16-189 -> S2 "Pukulannya
// melesat delapan puluh tiga kilometer per jam, dengan akselerasi sepuluh
// ribu empat ratus g dalam dua koma tujuh milidetik." f 210-486 -> S3
// "Rahasianya pegas di lengan yang dikunci, lalu dilepas." f 509-613 ->
// S4 "Gayanya sampai seribu lima ratus satu newton — ribuan kali berat
// badannya." f 624-713.
// Visual: mantis + pukulan (strike 0->1 di f 215-223), speedometer 83,
// chip 10.400 g + 2,7 ms, diagram pegas, kartu gaya 1.501 N.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const strike = Math.min(lin(f, 215, 223, 0, 1), 1 - lin(f, 250, 285, 0, 1));
  const speed = Math.round(83 * lin(f, 210, 280, 0, 1, (t) => t));
  const springK = 1 - 0.55 * lin(f, 509, 555, 0, 1) + 0.55 * lin(f, 560, 575, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={16} y={100} text="SI KECIL PEMUKUL" color={GREEN} size={40} />
      <div style={{opacity: lin(f, 16, 31, 0, 1)}}>
        <Chip f={f} at={30} x={540} y={190} text="UDANG MANTIS MERAK · ±10 CM" bg={AMBER} color={GREEN} size={36} />
      </div>
      {/* mantis + pukulan */}
      <div style={{opacity: lin(f, 16, 31, 0, 1)}}>
        <MantisShrimpAsset x={190} y={290} w={700} strike={strike} />
      </div>
      {/* speedometer */}
      <div style={{position: 'absolute', left: 0, top: 680, width: W, textAlign: 'center', opacity: lin(f, 210, 225, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 110, color: AMBER}}>{speed}</span>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 52, color: GREEN}}> KM/JAM</span>
      </div>
      <Chip f={f} at={330} x={300} y={880} text="AKSELERASI 10.400 g" bg={CREAM} color={GREEN} size={34} />
      <Chip f={f} at={410} x={790} y={880} text="DALAM 2,7 MS" bg={CREAM} color={GREEN} size={34} />
      {/* diagram pegas: dikunci lalu dilepas */}
      <div style={{position: 'absolute', left: 80, top: 1010, width: 920, opacity: lin(f, 509, 524, 0, 1)}}>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: GREEN}}>
          RAHASIANYA: PEGAS DI LENGAN
        </div>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 18, gap: 0}}>
          <div style={{width: 120, height: 70, background: '#1F6B4E', borderRadius: 14}} />
          <svg width={360} height={70} viewBox="0 0 360 70" style={{transform: `scaleX(${springK})`, transformOrigin: 'left center'}}>
            <path d="M0 35 L20 35 L40 10 L70 60 L100 10 L130 60 L160 10 L190 60 L220 10 L250 60 L280 35 L360 35"
              fill="none" stroke="#D9481C" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{width: 120, height: 70, background: '#E85D2F', borderRadius: 14}} />
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: '#C1552F', marginTop: 14,
          opacity: lin(f, 555, 570, 0, 1)}}>
          DIKUNCI — LALU DILEPAS!
        </div>
      </div>
      {/* kartu gaya */}
      <div style={{position: 'absolute', left: 80, top: 1330, width: 920, opacity: lin(f, 624, 639, 0, 1),
        transform: `translateY(${(1 - spr(f, 624, 10, 190)) * 30}px)`}}>
        <div style={{background: CREAM, borderRadius: 24, padding: '22px 30px', border: '4px solid #DE920C',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: AMBER}}>1.501 N</span>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 28, color: GREEN, textAlign: 'right', lineHeight: 1.25}}>
            RIBUAN ×{'\n'}BERAT BADAN
          </span>
        </div>
      </div>
      <div style={{opacity: lin(f, 500, 515, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={95} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: SATU PUKULAN, DUA HANTAMAN ----------
// Narasi lokal (absStart 802): P3 mulai f 18. S1 "Satu pukulan, dua
// hantaman." f 18-66 -> S2 "Pukulannya begitu cepat, air di depannya berubah
// jadi gelembung uap — begitu gelembung itu pecah, datang hantaman kedua:
// gelombang kejut, kilat cahaya, dan panas ribuan derajat di dalam
// gelembung." f 87-505 -> S3 "Bahkan kalau pukulan pertama meleset, kejutnya
// bisa bikin mangsa pingsan." f 519-621.
// Visual: gelembung tumbuh (f 87-200) lalu pecah (burst f 310-335, kata
// "pecah" ~f 324), kilat amber, chip gelombang kejut / kilat / panas.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const burst = lin(f, 310, 335, 0, 1);
  const shock = lin(f, 335, 430, 0, 1);
  const grow = 0.55 + 0.45 * lin(f, 87, 200, 0, 1, (t) => t);
  const flash = Math.max(0, lin(f, 335, 345, 0, 1) - lin(f, 345, 375, 0, 1));
  const bubbleO = lin(f, 87, 102, 0, 1) * (1 - lin(f, 470, 520, 0, 1));
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Title f={f} at={18} y={100} text="SATU PUKULAN, DUA HANTAMAN" color={CREAM} size={40} />
      <Chip f={f} at={30} x={300} y={200} text="HANTAMAN 1" bg={AMBER} color={GREEN} size={40} />
      <Chip f={f} at={60} x={790} y={200} text="HANTAMAN 2" bg={CREAM} color={GREEN} size={40} />
      {/* gelembung kavitasi */}
      <div style={{position: 'absolute', left: 290, top: 330, width: 500, height: 500,
        transform: `scale(${grow})`, transformOrigin: 'center', opacity: bubbleO}}>
        <BubbleBurstAsset x={0} y={0} w={500} burst={burst} shock={shock} />
      </div>
      {/* kilat saat pecah */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1100, opacity: flash,
        background: 'radial-gradient(ellipse 45% 35% at 50% 42%, rgba(242,194,48,0.55) 0%, rgba(242,194,48,0) 70%)'}} />
      <Chip f={f} at={350} x={540} y={1000} text="GELOMBANG KEJUT" bg={CREAM} color={GREEN} size={40} />
      <Chip f={f} at={400} x={540} y={1120} text="KILAT CAHAYA" bg={CREAM} color={GREEN} size={40} />
      <Chip f={f} at={450} x={540} y={1240} text="PANAS RIBUAN DERAJAT" bg={CREAM} color={GREEN} size={40} />
      <div style={{position: 'absolute', left: 0, top: 1380, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 530, 545, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        MELESET PUN BISA PINGSAN
      </div>
      <div style={{opacity: lin(f, 480, 495, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="takjub" from={802} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: MATA — 12 reseptor ----------
// Narasi lokal (absStart 1420): P4 mulai f 21. S1 "Matanya lebih gila lagi:
// dua belas jenis reseptor warna, manusia cuma tiga." f 21-194 -> S2
// "Matanya melihat ultraviolet dan cahaya terpolarisasi — cahaya yang buat
// kita tidak terlihat sama sekali." f 211-386 -> S3 "Dua matanya bergerak
// sendiri-sendiri, dan tiap mata bisa mengukur jarak sendiri." f 403-549.
// Visual: mata close-up + 12 reseptor; panel UV vs polarisasi; 2 mata
// bergerak berlawanan arah.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const eyeL = Math.sin(f / 22) * 26;
  const eyeR = Math.sin(f / 22 + Math.PI) * 26;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={21} y={100} text="MATANYA LEBIH GILA LAGI" color={GREEN} size={40} />
      <div style={{opacity: lin(f, 21, 36, 0, 1)}}>
        <MantisEyeAsset x={290} y={230} w={500} />
      </div>
      <Chip f={f} at={60} x={540} y={800} text="12 JENIS RESEPTOR WARNA" bg={AMBER} color={GREEN} size={40} />
      <Chip f={f} at={120} x={540} y={910} text="MANUSIA: 3" bg={CREAM} color={GREEN} size={34} />
      {/* panel UV vs polarisasi */}
      <div style={{position: 'absolute', left: 80, top: 1030, width: 420, height: 300, opacity: lin(f, 211, 226, 0, 1)}}>
        <div style={{background: '#5B2ED6', borderRadius: 24, padding: '26px', height: 300, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)', textAlign: 'center'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: CREAM}}>ULTRAVIOLET</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: '#D9C8FF', marginTop: 10}}>300 nm</div>
          <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: CREAM, marginTop: 10}}>DIA LIHAT</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 580, top: 1030, width: 420, height: 300, opacity: lin(f, 260, 275, 0, 1)}}>
        <div style={{background: '#1E3A5F', borderRadius: 24, padding: '26px', height: 300, boxSizing: 'border-box',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)', textAlign: 'center'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: CREAM}}>TERPOLARISASI</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: '#7FC4E8', marginTop: 10}}>LINEAR + SIRKULAR</div>
          <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: CREAM, marginTop: 10}}>DIA LIHAT</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1380, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN, opacity: lin(f, 320, 335, 0, 1)}}>
        BUAT KITA TAK TERLIHAT
      </div>
      {/* dua mata bergerak berlawanan arah */}
      <div style={{position: 'absolute', left: 0, top: 1480, width: W, opacity: lin(f, 403, 418, 0, 1)}}>
        <div style={{position: 'absolute', left: 340 + eyeL, top: 0, width: 90, height: 90, borderRadius: '50%',
          background: '#16221C', border: '6px solid #7FD4C1'}}>
          <div style={{position: 'absolute', left: 52, top: 18, width: 20, height: 20, borderRadius: '50%', background: CREAM}} />
        </div>
        <div style={{position: 'absolute', left: 650 + eyeR, top: 0, width: 90, height: 90, borderRadius: '50%',
          background: '#16221C', border: '6px solid #F2C230'}}>
          <div style={{position: 'absolute', left: 52, top: 18, width: 20, height: 20, borderRadius: '50%', background: CREAM}} />
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 110}}>
          TIAP MATA UKUR JARAK SENDIRI
        </div>
      </div>
      <div style={{opacity: lin(f, 460, 475, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1420} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: HABITAT + RONGGENG DI PASAR ----------
// Ikan kecil hiasan terumbu — gerak drift pelan.
const MiniFish: React.FC<{f: number; x: number; y: number; s?: number; color?: string; flip?: boolean}> =
({f, x, y, s = 1, color = '#2E7FA8', flip = false}) => {
  const drift = Math.sin(f / 28) * 14;
  return (
    <svg width={110 * s} height={55 * s} viewBox="0 0 110 55" style={{position: 'absolute', left: x + drift, top: y,
      transform: flip ? 'scaleX(-1)' : undefined, opacity: 0.85}}>
      <ellipse cx={48} cy={27} rx={34} ry={20} fill={color} />
      <path d="M80 27 L108 8 L108 46 Z" fill={color} />
      <circle cx={28} cy={22} r={5} fill="#16221C" />
    </svg>
  );
};
// Narasi lokal (absStart 1968): P5 mulai f 23. S1 "Udang ini tinggal di
// terumbu karang Indo-Pasifik, di liang bawah pasir." f 23-131 -> S2
// "Saudaranya, udang ronggeng, dimakan di Indonesia — dijual tiga puluh lima
// sampai seratus dua puluh ribu rupiah per kilo." f 147-343 -> S3 "Jadi
// kerabat salah satu pemukul tercepat di dunia hewan, di pasar kita, cuma
// lauk." f 362-512.
// Visual: terumbu + mantis di liang (f 23-147) -> lapak pasar (f 160-360)
// -> kartu "CUMA LAUK" (f 380-512).
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const reefO = 1 - lin(f, 147, 165, 0, 1);
  const stallO = lin(f, 160, 178, 0, 1) * (1 - lin(f, 360, 378, 0, 1));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={23} y={100} text="RUMAHNYA DI TERUMBU" color={GREEN} size={40} />
      {/* terumbu */}
      <div style={{opacity: reefO}}>
        <Bubbles f={f} n={14} />
        <Chip f={f} at={60} x={540} y={190} text="TERUMBU INDO-PASIFIK · 3–40 m" bg={AMBER} color={GREEN} size={34} />
        <MiniFish f={f} x={180} y={430} color="#2E7FA8" />
        <MiniFish f={f} x={680} y={540} s={0.8} color="#E88A5A" flip />
        <MiniFish f={f} x={420} y={620} s={0.7} color="#DE920C" />
        <CoralAsset x={60} y={730} w={300} color="#E87A90" />
        <CoralAsset x={730} y={770} w={260} color="#E88A5A" flip />
        <MantisShrimpAsset x={340} y={870} w={400} />
        {/* gundukan pasir — liang */}
        <div style={{position: 'absolute', left: 0, top: 1000, width: W, height: 920, background: SAND,
          borderRadius: '50% 50% 0 0 / 100% 100% 0 0'}} />
        <div style={{position: 'absolute', left: 0, top: 1650, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 90, 105, 0, 1)}}>
          TINGGAL DI LIANG BAWAH PASIR
        </div>
      </div>
      {/* lapak pasar */}
      <div style={{opacity: stallO}}>
        <Chip f={f} at={200} x={540} y={560} text="SAUDARANYA: UDANG RONGGENG" bg={AMBER} color={GREEN} size={36} />
        <RonggengStallAsset x={90} y={700} w={900} />
        <Chip f={f} at={280} x={540} y={1330} text="Rp35–120 RIBU/KG" bg={CREAM} color={GREEN} size={40} />
        <div style={{position: 'absolute', left: 0, top: 1460, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 600, fontSize: 30, color: SAGE, opacity: lin(f, 300, 315, 0, 1)}}>
          DIMAKAN DI INDONESIA
        </div>
      </div>
      {/* kartu CUMA LAUK */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: lin(f, 380, 395, 0, 1)}}>
        <div style={{position: 'absolute', left: 0, top: 620, width: W, textAlign: 'center'}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 130, color: AMBER}}>CUMA LAUK</span>
        </div>
        <div style={{position: 'absolute', left: 0, top: 830, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 36, color: GREEN}}>
          KERABAT SI PEMUKUL TERCEPAT
        </div>
        <div style={{position: 'absolute', left: 0, top: 910, width: W, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 600, fontSize: 30, color: SAGE}}>
          DI PASAR KITA
        </div>
      </div>
      <div style={{opacity: lin(f, 440, 455, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1968} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2476): P6 mulai f 21. S1 "Jadi hewan sebesar jempol
// ini mukul delapan puluh tiga kilometer per jam — dan matanya melihat warna
// yang kamu nggak bisa lihat." f 21-243 -> S2 CTA "Pernah makan udang
// ronggeng?" f 258-292.
// Visual: bookend 83 KM/JAM + 12 reseptor + kartu CTA + Sumber (resep Paus V6).
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 262, 277, 0, 1);
  return (
    <AbsoluteFill style={{background: DEEP1}}>
      <SeaBg f={f} />
      <Chip f={f} at={27} x={540} y={120} text="83 KM/JAM" bg={AMBER} color={GREEN} size={52} />
      <Chip f={f} at={60} x={540} y={230} text="12 RESEPTOR WARNA" bg={CREAM} color={GREEN} size={40} />
      <div style={{opacity: lin(f, 40, 55, 0, 1)}}>
        <MantisShrimpAsset x={190} y={380} w={700} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 800, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 150, 165, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        MELIHAT WARNA YANG KAMU
      </div>
      <div style={{position: 'absolute', left: 0, top: 860, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 165, 180, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        NGGAK BISA LIHAT
      </div>
      <Chip f={f} at={250} x={540} y={1010} text="PERNAH MAKAN UDANG RONGGENG?" bg={AMBER} color={GREEN} size={44} />
      <div style={{position: 'absolute', left: 0, top: 1120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 265, 278, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        KOMEN DI BAWAH
      </div>
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1430, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 20, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: Patek et al. 2004, Nature · Patek &amp; Caldwell 2005, J. Exp. Biol. · Thoen et al. 2014, Science · Cronin et al. 2014 · New Scientist · Jurnal KKP 2013
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 240 ? 'senang' : 'default'} from={2476} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 45, file: 'sfx/pop.wav', vol: 0.95},
  {at: 95, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 125, file: 'sfx/pop.wav', vol: 0.95},
  {at: 310, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 425, file: 'sfx/pop.wav', vol: 0.95},
  {at: 505, file: 'sfx/pop.wav', vol: 0.95},
  {at: 615, file: 'sfx/pop.wav', vol: 0.95},
  {at: 720, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 802, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 832, file: 'sfx/pop.wav', vol: 0.95},
  {at: 862, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1112, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1152, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1252, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1332, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1420, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1441, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1631, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1680, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1823, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1968, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1991, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2168, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2248, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2348, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2476, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2503, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2536, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2726, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2740, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2768, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2775, file: 'sfx/whoosh.wav', vol: 0.9},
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
