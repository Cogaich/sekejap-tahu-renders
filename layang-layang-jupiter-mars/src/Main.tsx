import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, KiteClusterAsset} from './assets2d';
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

// Langit subuh — tema pembuka mengikuti topik (Amendment 2). Bintang-bintang
// deterministik (random bersede) + siluet bukit + semburat fajar di cakrawala.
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

const NightSky: React.FC<{f: number; push?: number}> = ({f, push = 0.03}) => {
  const sc = 1 + (push * f) / 500;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${NAVY1} 0%, ${NAVY2} 55%, ${NAVY3} 82%, #31456B 100%)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${sc})`, transformOrigin: '50% 46%'}}>
        <Stars f={f} />
      </div>
      {/* semburat fajar di cakrawala */}
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 420,
        background: 'radial-gradient(ellipse 90% 100% at 70% 100%, rgba(222,146,12,0.28) 0%, rgba(222,146,12,0) 65%)'}} />
      {/* siluet bukit */}
      <svg width={W} height={260} style={{position: 'absolute', left: 0, bottom: 0}}>
        <path d="M0,260 L0,180 Q180,110 360,160 Q540,90 720,150 Q900,100 1080,170 L1080,260 Z" fill="#060B18" opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};

// Label nama titik (teks layar datar, tanpa garis tebal)
const PointLabel: React.FC<{f: number; at: number; x: number; y: number; text: string; color?: string; size?: number}> =
({f, at, x, y, text, color = CREAM, size = 30}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    fontFamily: 'Pop', fontWeight: 900, fontSize: size, color, letterSpacing: 1, whiteSpace: 'nowrap',
    textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>{text}</div>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V3): S1 "Jam empat subuh besok, empat titik cahaya membentuk
// layang-layang." f 0-114 -> S2 "Yang paling terang — planet terbesar di
// tata surya." f 114-219.
// Visual: langit subuh + 4 titik muncul satu-satu + garis layang-layang
// tipis + Jupiter berdenyut saat "planet terbesar". Teks layar: "JAM 4 SUBUH".
// Orientasi layang-layang Indonesia (Goldfish C3): Regulus ATAS, Algieba
// BAWAH, Jupiter KIRI, Mars KANAN — dikunci di KiteClusterAsset.
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.sin(f * 0.18);
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <NightSky f={f} />
      {/* empat titik muncul satu-satu mengikuti narasi */}
      <div style={{transform: `scale(${pulse})`, transformOrigin: '243px 1010px', opacity: lin(f, 130, 145, 1, 1)}}>
        <KiteClusterAsset x={90} y={560} w={900}
          showJupiter={lin(f, 0, 15, 0, 1)} showMars={lin(f, 25, 40, 0, 1)}
          showRegulus={lin(f, 50, 65, 0, 1)} showAlgieba={lin(f, 75, 90, 0, 1)}
          lines={lin(f, 90, 130, 0, 1)} />
      </div>
      <Chip f={f} at={0} x={540} y={120} text="JAM 4 SUBUH" bg={AMBER} color={GREEN} size={64} />
      <PointLabel f={f} at={140} x={243} y={1090} text="JUPITER" color="#F3E2BC" size={34} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 140, 155, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        PLANET TERBESAR DI TATA SURYA
      </div>
      <div style={{opacity: lin(f, 60, 75, 0, 1)}}>
        <KejapAt x={860} y={1560} w={280} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: AKSI — DONGAK KE TIMUR LAUT + UKURAN SEKEPAL TANGAN ----------
// Narasi lokal (absStart 221): S1 "Besok subuh, dongak ke langit timur
// laut." f 0-89 -> S2 "Empat titik cahaya tinggi di atas kepala, membentuk
// layang-layang kompak — lebih kecil dari sekepal tangan." f 89-277 ->
// S3 "Yang paling terang di satu ujung adalah Jupiter, dan di ujung satunya
// Mars yang kemerahan." f 277-440.
// Visual: layang-layang tinggi di frame + arah TIMUR LAUT + mistar 8,5° vs
// sekepal tangan + label JUPITER / MARS di ujung kiri-kanan.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const barKite = lin(f, 150, 220, 0, 1, (t) => t);
  const barFist = lin(f, 190, 250, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <NightSky f={f} />
      <KiteClusterAsset x={190} y={380} w={700} lines={1} />
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 20, 35, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        LANGIT TIMUR LAUT
      </div>
      {/* mistar: lebar layang-layang 8,5° vs sekepal tangan ~10° */}
      <div style={{position: 'absolute', left: 90, top: 1240, width: 900, opacity: barKite}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER}}>
          <span>LAYANG-LAYANG</span><span>8,5°</span>
        </div>
        <div style={{width: 900 * 0.85 * barKite, height: 34, background: AMBER, borderRadius: 17, marginTop: 8}} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 1400, width: 900, opacity: barFist}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: CREAM}}>
          <span>SEKEPAL TANGAN</span><span>~10°</span>
        </div>
        <div style={{width: 900 * barFist, height: 34, background: CREAM, borderRadius: 17, marginTop: 8, opacity: 0.85}} />
      </div>
      <PointLabel f={f} at={277} x={312} y={830} text="JUPITER" color="#F3E2BC" size={32} />
      <PointLabel f={f} at={350} x={771} y={820} text="MARS" color="#E07B4C" size={32} />
      <div style={{opacity: lin(f, 410, 425, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={221} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: PEMERAN — SIAPA PALING TERANG ----------
// Narasi lokal (absStart 662): S1 "Jupiter yang paling terang — magnitudo
// minus dua koma dua, sebelas kali lebih terang dari Mars." f 0-197 ->
// S2 "Mars cuma titik merah, tapi warnanya yang bikin dia ketahuan."
// f 197-316 -> S3 "Dua titik lainnya bintang Leo: Regulus, jantung singa,
// dan Algieba, bintang ganda keemasan." f 316-531.
// Visual (data flat, kanvas beige — ganti sudut pandang): batang terang
// Jupiter vs Mars (11:1) + titik Regulus (putih-biru) + Algieba (emas).
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const barJ = lin(f, 0, 90, 0, 1, (t) => t);
  const barM = lin(f, 90, 150, 0, 1, (t) => t);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: GREEN}}>
        SIAPA PALING TERANG?
      </div>
      {/* batang terang: Jupiter 11x Mars */}
      <div style={{position: 'absolute', left: 80, top: 300}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN}}>JUPITER · −2,2</div>
        <div style={{width: Math.max(10, 900 * barJ), height: 56, background: AMBER, borderRadius: 28, marginTop: 10}} />
      </div>
      <div style={{position: 'absolute', left: 80, top: 500}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN}}>MARS · 0,41</div>
        <div style={{width: Math.max(10, 82 * barM), height: 56, background: '#C1552F', borderRadius: 28, marginTop: 10}} />
      </div>
      <Chip f={f} at={150} x={540} y={700} text="JUPITER 11× LEBIH TERANG" bg={AMBER} color={GREEN} size={40} />
      {/* Mars: titik merah */}
      <div style={{position: 'absolute', left: 120, top: 900, opacity: lin(f, 197, 212, 0, 1)}}>
        <div style={{width: 90, height: 90, borderRadius: '50%', background: '#C1552F',
          boxShadow: '0 0 30px rgba(193,85,47,0.7)'}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 14, textAlign: 'center'}}>MARS</div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE, marginTop: 4, textAlign: 'center'}}>TITIK MERAH</div>
      </div>
      {/* Regulus: putih-biru, jantung singa */}
      <div style={{position: 'absolute', left: 430, top: 900, opacity: lin(f, 316, 331, 0, 1)}}>
        <div style={{width: 90, height: 90, borderRadius: '50%', background: '#DCE9FF',
          boxShadow: '0 0 30px rgba(185,210,255,0.8)'}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 14, textAlign: 'center'}}>REGULUS</div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE, marginTop: 4, textAlign: 'center'}}>JANTUNG SINGA</div>
      </div>
      {/* Algieba: emas, bintang ganda */}
      <div style={{position: 'absolute', left: 740, top: 900, opacity: lin(f, 420, 435, 0, 1)}}>
        <div style={{width: 90, height: 90, borderRadius: '50%', background: '#F2C94C',
          boxShadow: '0 0 30px rgba(242,201,76,0.7)'}} />
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN, marginTop: 14, textAlign: 'center'}}>ALGIEBA</div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE, marginTop: 4, textAlign: 'center'}}>BINTANG GANDA</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1230, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: GREEN, lineHeight: 1.4, opacity: lin(f, 450, 465, 0, 1)}}>
        KEEMPATNYA BINTANG LEO?<br />BUKAN — DUA PLANET, DUA BINTANG
      </div>
      <div style={{position: 'absolute', left: 0, top: 1380, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 28, color: SAGE, opacity: lin(f, 470, 485, 0, 1)}}>
        REGULUS &amp; ALGIEBA BINTANG LEO · JUPITER &amp; MARS HANYA LEWAT
      </div>
      <div style={{opacity: lin(f, 490, 505, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={662} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: WAKTU TEMPUH CAHAYA — KEBETULAN SEJAJAR ----------
// Narasi lokal (absStart 1194): S1 "Padahal jarak mereka jauh banget:
// cahaya Jupiter butuh empat puluh dua menit sampai ke mata kamu, Mars
// sepuluh menit, Regulus tujuh puluh sembilan tahun cahaya, Algieba seratus
// tiga puluh tahun." f 0-369 -> S2 "Empat benda yang jaraknya beda jutaan
// kali lipat — kebetulan sejajar." f 369-515.
// Visual (data flat, kanvas navy): 4 baris waktu tempuh, sinar berjalan
// dari tiap titik ke mata di kanan; lalu layang-layang mini + chip.
const LightRow: React.FC<{f: number; at: number; y: number; name: string; time: string; color: string; travel: number}> =
({f, at, y, name, time, color, travel}) => {
  const dot = lin(f, at, at + 90, 0, 1, (t) => t);
  return (
    <div style={{position: 'absolute', left: 80, top: y, width: 920, opacity: lin(f, at, at + 15, 0, 1)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: CREAM}}>
        <span>{name}</span><span style={{color}}>{time}</span>
      </div>
      <div style={{position: 'relative', width: 920, height: 10, background: 'rgba(255,255,255,0.18)', borderRadius: 5, marginTop: 12}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 920 * travel, height: 10, background: color, borderRadius: 5}} />
        <div style={{position: 'absolute', left: 920 * travel - 11, top: -8, width: 22, height: 22, borderRadius: '50%',
          background: color, boxShadow: `0 0 16px ${color}`}} />
        <div style={{position: 'absolute', left: 920 * dot - 9, top: -6, width: 18, height: 18, borderRadius: '50%',
          background: '#FFFFFF', boxShadow: '0 0 14px rgba(255,255,255,0.9)', opacity: dot < 1 ? 1 : 0}} />
      </div>
    </div>
  );
};

const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H,
        background: `linear-gradient(180deg, ${NAVY1} 0%, ${NAVY2} 100%)`}} />
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM}}>
        CAHAYA BUTUH WAKTU BERAPA LAMA?
      </div>
      <LightRow f={f} at={0} y={300} name="JUPITER" time="42 MENIT" color="#F3E2BC" travel={0.32} />
      <LightRow f={f} at={90} y={480} name="MARS" time="10 MENIT" color="#E07B4C" travel={0.08} />
      <LightRow f={f} at={180} y={660} name="REGULUS" time="79 TAHUN" color="#DCE9FF" travel={0.61} />
      <LightRow f={f} at={270} y={840} name="ALGIEBA" time="130 TAHUN" color="#F2C94C" travel={1.0} />
      <div style={{position: 'absolute', left: 0, top: 1060, width: W, textAlign: 'center', opacity: lin(f, 369, 384, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN, background: AMBER,
          padding: '14px 30px', borderRadius: 999}}>BEDA JUTAAN KALI LIPAT</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1200, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 420, 435, 0, 1)}}>
        TAPI KEBETULAN SEJAJAR
      </div>
      <div style={{opacity: lin(f, 440, 455, 0, 1)}}>
        <KiteClusterAsset x={390} y={1330} w={300} lines={1} />
      </div>
      <div style={{opacity: lin(f, 460, 475, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="takjub" from={1194} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: URGENSI — CUMA 2 SUBUH, MATA TELANJANG CUKUP ----------
// Narasi lokal (absStart 1715): S1 "Pola ini cuma bertahan dua subuh, dua
// dan tiga Desember — planetnya terus bergerak, layang-layangnya bubar."
// f 0-217 -> S2 "Asal langit cerah, mata telanjang sudah cukup, nggak perlu
// teleskop." f 217-346 -> S3 "Cari dulu titik paling terang, tiga lainnya
// ngumpul di sekitarnya." f 346-457.
// Visual (kanvas beige): kartu 2 DES (redup) vs 3 DES (menyala — satu-satunya
// kesempatan tersisa buat penonton Rabu siang; JANGAN menyiratkan dua
// kesempatan) + ikon mata + teleskop dicoret + Jupiter berdenyut.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.1 * Math.sin(f * 0.15);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Chip f={f} at={0} x={540} y={120} text="2–3 DESEMBER" bg={AMBER} color={GREEN} size={56} />
      {/* kartu subuh: 2 Des redup, 3 Des menyala */}
      <div style={{position: 'absolute', left: 90, top: 260, width: 400, textAlign: 'center', opacity: 0.45}}>
        <div style={{background: CREAM, borderRadius: 28, padding: '36px 0'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 64, color: GREEN}}>2</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: SAGE}}>DESEMBER</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 590, top: 260, width: 400, textAlign: 'center',
        transform: `scale(${spr(f, 60, 10, 190)})`}}>
        <div style={{background: AMBER, borderRadius: 28, padding: '36px 0', boxShadow: '0 12px 30px rgba(222,146,12,0.45)'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 64, color: GREEN}}>3</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: GREEN}}>DESEMBER</div>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 26, color: AMBER, marginTop: 14, lineHeight: 1.3}}>MASIH BISA<br />BESOK SUBUH</div>
      </div>
      {/* mata telanjang + teleskop dicoret */}
      <div style={{position: 'absolute', left: 0, top: 780, width: W, textAlign: 'center', opacity: lin(f, 217, 232, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>MATA TELANJANG CUKUP</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 900, width: W, textAlign: 'center', opacity: lin(f, 232, 247, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: SAGE}}>ASAL LANGIT CERAH</span>
      </div>
      <div style={{position: 'absolute', left: 390, top: 1020, opacity: lin(f, 247, 262, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: '#C0392B', background: CREAM,
          padding: '12px 28px', borderRadius: 999, border: '4px solid #C0392B'}}>TANPA TELESKOP</span>
      </div>
      {/* cari titik paling terang dulu */}
      <div style={{position: 'absolute', left: 490, top: 1240, transform: `scale(${pulse})`, opacity: lin(f, 346, 361, 0, 1)}}>
        <div style={{width: 100, height: 100, borderRadius: '50%', background: '#F3E2BC',
          border: '6px solid #DE920C', boxShadow: '0 0 44px rgba(222,146,12,0.85)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1400, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 361, 376, 0, 1)}}>
        CARI DULU YANG PALING TERANG
      </div>
      <div style={{position: 'absolute', left: 0, top: 1500, width: W, textAlign: 'center', opacity: lin(f, 390, 405, 0, 1)}}>
        {['#E07B4C', '#DCE9FF', '#F2C94C'].map((c, i) => (
          <span key={c} style={{display: 'inline-block', width: 34, height: 34, borderRadius: '50%', background: c, margin: '0 14px',
            transform: `scale(${spr(f, 390 + i * 20, 10, 190)})`}} />
        ))}
      </div>
      <div style={{opacity: lin(f, 420, 435, 0, 1)}}>
        <KejapAt x={860} y={1560} w={220} mood="senang" from={1715} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + CTA KOMEN + sumber ----------
// Narasi lokal (absStart 2172): S1 "Jadi besok subuh, langit ngasih
// tontonan gratis: layang-layang dari dua planet dan dua bintang, selebar
// kurang dari sekepal tangan." f 0-254 -> S2 CTA "Besok subuh, Kamu bakal
// bangun buat liat layang-layang Jupiter-Mars ini? Komen ya." f 278-404.
// (VO TIDAK memuat sign-off "Aku Kejap..." — naskah terkunci memang tanpa
// sign-off; Kejap tetap tampil visual, tanpa timing sign-off.)
// Visual: layang-layang besar di tengah + mistar sekepal tangan + chip CTA +
// baris Sumber.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 300, 315, 0, 1);
  return (
    <AbsoluteFill style={{background: NAVY1}}>
      <NightSky f={f} />
      <div style={{opacity: lin(f, 0, 15, 0, 1)}}>
        <KiteClusterAsset x={140} y={380} w={800} lines={1} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 120, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 34, color: CREAM, opacity: lin(f, 15, 30, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
        LAYANG-LAYANG DARI 2 PLANET + 2 BINTANG
      </div>
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 30, color: AMBER, opacity: lin(f, 60, 75, 0, 1)}}>
        SELEBAR KURANG DARI SEKEPAL TANGAN
      </div>
      <Chip f={f} at={278} x={540} y={1330} text="BAKAL BANGUN SUBUH?" bg={AMBER} color={GREEN} size={52} />
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 60, top: 1480, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 21, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: StarWalk (night-sky-tonight) · TheSkyLive (ephemeris Jupiter &amp; Mars, Des 2026) · Astronomy.com (Des 2026)
      </div>
      <KejapAt x={320} y={1560} w={440} mood={f >= 300 ? 'senang' : 'default'} from={2172} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 25, file: 'sfx/pop.wav', vol: 0.95},
  {at: 50, file: 'sfx/pop.wav', vol: 0.95},
  {at: 75, file: 'sfx/pop.wav', vol: 0.95},
  {at: 140, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 221, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 310, file: 'sfx/pop.wav', vol: 0.95},
  {at: 371, file: 'sfx/pop.wav', vol: 0.95},
  {at: 498, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 571, file: 'sfx/pop.wav', vol: 0.95},
  {at: 662, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 750, file: 'sfx/pop.wav', vol: 0.95},
  {at: 850, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 978, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1082, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1150, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1194, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1280, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1370, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1460, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1550, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1680, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1715, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1800, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2000, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2095, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2172, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2260, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2450, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2540, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2577, file: 'sfx/whoosh.wav', vol: 0.9},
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
