import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, RaptorAsset, FilmRaptorAsset, ProtoceratopsAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE = '#4E6B5B';
const DUSK1 = '#2E1F2B', DUSK2 = '#6E3B32', DUSK3 = '#A85A3A', SAND = '#D9A05B', SAND_D = '#B57E3E', ROCK = '#6E4A2F';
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

// Langit senja gurun Gobi — tema pembuka mengikuti topik (Amendment 2)
const DuskSky: React.FC<{glow?: number}> = ({glow = 0}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${DUSK1} 0%, ${DUSK2} 55%, ${DUSK3} 82%, ${SAND} 100%)`}}>
    <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 420,
      background: `radial-gradient(ellipse 90% 100% at 50% 100%, rgba(217,160,91,${0.25 + 0.55 * glow}) 0%, rgba(217,160,91,0) 70%)`}} />
  </AbsoluteFill>
);

// Siluet bebatuan gurun di cakrawala
const DesertGround: React.FC<{y?: number; opacity?: number}> = ({y = 1560, opacity = 1}) => (
  <svg width={W} height={380} style={{position: 'absolute', bottom: 0, left: 0, opacity}}>
    <path d="M0,380 L0,240 L140,240 L140,180 L260,180 L260,240 L470,240 L470,140 L600,140 L600,240 L780,240 L780,200 L920,200 L920,240 L1080,240 L1080,380 Z" fill="#241812" />
    <path d="M60,240 Q160,150 260,240 Z" fill="#241812" />
    <path d="M820,240 Q920,140 1020,240 Z" fill="#241812" />
  </svg>
);

// ---------- SCENE 1: HOOK — three-layer S1 ----------
// Lisan (V3): "Raptor di Jurassic Park tingginya hampir dua meter dan berburu
// berkelompok." f 0-129 -> "Raptor aslinya? Tingginya setengah meter —"
// f 145-219 -> "dan kemungkinan besar berburu sendirian." f 232-290.
// Visual: raptor FILM (besar, bersisik, tegak) vs raptor ASLI (kecil, berbulu)
// berdampingan + Kejap ngintip tepi. Teks layar: "SETENGAH METER".
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const filmIn = spr(f, 0, 10, 190);
  const realIn = spr(f, 145, 10, 190);
  return (
    <AbsoluteFill style={{background: DUSK1}}>
      <DuskSky />
      {/* raptor film — besar, kiri */}
      <div style={{opacity: filmIn, transform: `scale(${filmIn})`, transformOrigin: '50% 100%'}}>
        <FilmRaptorAsset x={60} y={830} w={330} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 1330, width: 330, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: CREAM, opacity: lin(f, 60, 75, 0, 1)}}>
        FILM · 1,8 M
      </div>
      {/* raptor asli — kecil, kanan */}
      <div style={{opacity: realIn, transform: `scale(${realIn})`, transformOrigin: '50% 100%'}}>
        <RaptorAsset x={620} y={1180} w={380} />
      </div>
      <div style={{position: 'absolute', left: 620, top: 1410, width: 380, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: AMBER, opacity: lin(f, 190, 205, 0, 1)}}>
        ASLI · 0,5 M
      </div>
      <Chip f={f} at={145} x={540} y={120} text="SETENGAH METER" bg={AMBER} color={GREEN} size={56} />
      <div style={{position: 'absolute', left: 0, top: 240, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 36, color: CREAM, opacity: lin(f, 232, 247, 0, 1)}}>
        DAN KEMUNGKINAN BESAR BERBURU SENDIRIAN
      </div>
      <div style={{opacity: lin(f, 60, 75, 0, 1)}}>
        <KejapAt x={880} y={1500} w={300} mood="takjub" from={0} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: AKSI — FOSIL FIGHTING DINOSAURS ----------
// Narasi lokal (absStart 296): S1 "Tujuh puluh lima juta tahun lalu, di gurun
// Mongolia yang kering dan berbatu," f 0-78 -> S2 "Velociraptor mongoliensis
// kemungkinan besar berburu sendirian." f 82-155 -> S3 "Salah satu mangsanya,
// Protoceratops, dinosaurus bertanduk seukuran domba —" f 167-281 ->
// S4 "dan satu fosil terkenal merekam keduanya terkunci dalam pertarungan
// sampai mati." f 296-590.
// Visual: gurun + raptor mengendap, Protoceratops masuk, lalu tabrakan —
// keduanya terkunci, debu mengepul, bingkai fosil muncul.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const stalk = lin(f, 82, 155, 0, 1, (t) => t); // raptor mengendap mendekat
  const protoIn = spr(f, 167, 10, 190);
  const clash = spr(f, 296, 9, 160); // lompatan + tabrakan
  const dust = lin(f, 296, 330, 0, 1) * lin(f, 420, 500, 1, 0);
  const fossil = lin(f, 430, 460, 0, 1);
  return (
    <AbsoluteFill style={{background: DUSK1}}>
      <DuskSky glow={0.4} />
      {/* Protoceratops — kanan, masuk di f 167 */}
      <div style={{opacity: protoIn, transform: `scale(${protoIn})`, transformOrigin: '50% 100%'}}>
        <ProtoceratopsAsset x={600} y={1280} w={440} />
      </div>
      {/* Velociraptor — kiri, mengendap mendekat lalu melompat KE ATAS punggung mangsa
          (lift tinggi supaya kepala + frill Protoceratops tetap kelihatan di bawahnya) */}
      <div style={{transform: `translateX(${stalk * 120}px) translateY(${-clash * 150}px) rotate(${-clash * 12}deg)`}}>
        <RaptorAsset x={90} y={1240} w={400} step={Math.sin(f * 0.25) * 4 * (1 - clash)} />
      </div>
      {/* debu tabrakan */}
      <div style={{position: 'absolute', left: 540 - 180, top: 1240, width: 360, height: 200, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(217,160,91,0.75) 0%, rgba(217,160,91,0) 70%)',
        opacity: dust, transform: `scale(${0.6 + dust * 0.9})`}} />
      <Chip f={f} at={0} x={540} y={120} text="75 JUTA TAHUN LALU" bg={AMBER} color={GREEN} size={44} />
      <Chip f={f} at={167} x={540} y={220} text="MONGOLIA · GURUN GOBI" bg={CREAM} color={GREEN} size={32} />
      {/* bingkai fosil */}
      <div style={{position: 'absolute', left: 60, top: 1560, width: 960, textAlign: 'center', opacity: fossil}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: CREAM, background: 'rgba(36,24,18,0.75)',
          padding: '12px 28px', borderRadius: 999}}>FOSIL "FIGHTING DINOSAURS" · 1971</span>
      </div>
      <DesertGround opacity={0.9} />
      <div style={{opacity: lin(f, 500, 515, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={296} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: CAKAR SABIT — PISAU vs JANGKAR ----------
// Narasi lokal (absStart 884): S1 "Senjata utamanya bukan gigi, tapi cakar
// sabit di jari kedua kakinya." f 0-71 -> S2 "Dulu dikira pisau untuk merobek
// mangsa —" f 86-143 -> S3 "riset terbaru bilang fungsinya lebih seperti
// jangkar:" f 156-186 -> S4 "menancap dan menahan mangsa sambil dimakan
// hidup-hidup, seperti elang masa kini." f 205-447.
// Visual: close-up kaki + cakar sabit besar, "PISAU" dicoret, "JANGKAR"
// mendarat, elang mini sebagai pembanding.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const claw = spr(f, 0, 10, 190);
  const knifeX = lin(f, 86, 100, 0, 1);
  const anchor = spr(f, 156, 10, 190);
  const eagle = lin(f, 300, 330, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      {/* kaki raksasa close-up — cakar sabit */}
      <div style={{opacity: claw, transform: `scale(${claw})`, transformOrigin: '50% 100%'}}>
        <RaptorAsset x={240} y={700} w={600} />
      </div>
      <Chip f={f} at={0} x={540} y={120} text="CAKAR SABIT" bg={AMBER} color={GREEN} size={56} />
      {/* "dulu: pisau" dicoret */}
      <div style={{position: 'absolute', left: 0, top: 260, width: W, textAlign: 'center', opacity: lin(f, 86, 100, 0, 1)}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: SAGE, position: 'relative'}}>
          DULU: PISAU?
          <span style={{position: 'absolute', left: -10, top: '52%', width: 'calc(100% + 20px)', height: 8,
            background: '#C0392B', transform: `scaleX(${knifeX})`, transformOrigin: 'left center'}} />
        </span>
      </div>
      {/* jangkar */}
      <div style={{position: 'absolute', left: 0, top: 380, width: W, textAlign: 'center',
        transform: `scale(${anchor})`, opacity: anchor}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 64, color: GREEN}}>JANGKAR</span>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 30, color: SAGE, marginTop: 8}}>
          menancap · menahan mangsa
        </div>
      </div>
      {/* elang masa kini sebagai pembanding */}
      <div style={{position: 'absolute', left: 60, top: 1420, width: 960, opacity: eagle}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
          <svg width={90} height={60} viewBox="0 0 90 60">
            <path d="M5,35 Q25,10 45,30 Q65,10 85,35 Q65,30 45,45 Q25,30 5,35 Z" fill={GREEN} />
            <circle cx={45} cy={28} r={5} fill={GREEN} />
          </svg>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 32, color: GREEN}}>SEPERTI ELANG MASA KINI</span>
        </div>
      </div>
      <div style={{opacity: lin(f, 380, 395, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={884} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: JURASSIC PARK — FILM vs ASLI ----------
// Narasi lokal (absStart 1332): S1 "Lalu kenapa yang kita ingat justru
// monster bersisik setinggi manusia?" f 0-131 -> S2 "Karena Jurassic Park."
// f 141-190 -> S3 "Raptor di film itu dimodelkan dari Deinonychus —"
// f 200-296 -> S4 "sepupunya yang jauh lebih besar, hidup tiga puluh juta
// tahun lebih dulu, di Amerika Utara. Velociraptor aslinya cuma setengah
// meter di pinggul." f 316-441.
// Visual: layar bioskop + raptor film, lalu batang skala 1,8 m vs 0,5 m,
// label Deinonychus + peta mini Mongolia vs Amerika Utara.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const bars = spr(f, 296, 10, 190);
  const mapIn = lin(f, 340, 360, 0, 1);
  return (
    <AbsoluteFill style={{background: DUSK1}}>
      <DuskSky />
      {/* layar bioskop */}
      <div style={{position: 'absolute', left: 90, top: 180, width: 900, height: 560, background: '#0E1526',
        border: '10px solid #FFEFC4', borderRadius: 24, boxSizing: 'border-box', opacity: lin(f, 0, 15, 0, 1)}}>
        <div style={{position: 'absolute', left: 250, top: 60}}>
          <FilmRaptorAsset x={0} y={0} w={220} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 470, width: '100%', textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 34, color: CREAM}}>JURASSIC PARK</div>
      </div>
      <Chip f={f} at={200} x={540} y={830} text="DIMODELKAN DARI DEINONYCHUS" bg={AMBER} color={GREEN} size={34} />
      {/* batang skala */}
      <div style={{position: 'absolute', left: 60, top: 1000, width: 960, opacity: bars}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: CREAM}}>
          <span>RAPTOR FILM</span><span>1,8 M</span>
        </div>
        <div style={{width: 960 * bars, height: 44, background: '#5A6B52', borderRadius: 22, marginTop: 8}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: AMBER, marginTop: 26}}>
          <span>ASLI</span><span>0,5 M</span>
        </div>
        <div style={{width: Math.max(16, 960 * 0.28 * bars), height: 44, background: AMBER, borderRadius: 22, marginTop: 8}} />
      </div>
      {/* peta mini: Mongolia vs Amerika Utara */}
      <div style={{position: 'absolute', left: 60, top: 1420, width: 960, opacity: mapIn}}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 40}}>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: CREAM, background: 'rgba(14,21,38,0.8)',
            padding: '12px 26px', borderRadius: 999}}>ASLI: MONGOLIA</span>
          <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 30, color: SAGE_L, background: 'rgba(14,21,38,0.8)',
            padding: '12px 26px', borderRadius: 999}}>FILM: AMERIKA UTARA</span>
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 600, fontSize: 26, color: SAGE_L, marginTop: 14}}>
          Deinonychus hidup 30 juta tahun lebih dulu
        </div>
      </div>
      <div style={{opacity: lin(f, 380, 395, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="skeptis" from={1332} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: BUKTI BULU — QUILL KNOBS 2007 ----------
// Narasi lokal (absStart 1773): S1 "Bukti bulunya baru ketemu tahun dua ribu
// tujuh:" f 0-104 -> S2 "enam tonjolan kecil di tulang lengan fosil, tempat
// bulu besar menancap —" f 115-165 -> S3 "persis seperti di sayap burung
// sekarang." f 190-293 -> S4 "Bulunya bukan buat terbang, lengannya terlalu
// pendek, tapi buat menghangatkan tubuh dan memamerkan diri." f 316-481.
// Visual: tulang lengan fosil + 6 quill knob menyala satu per satu (tick),
// lalu kipas bulu sayap + sayap burung sebagai pembanding.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const wing = spr(f, 190, 10, 190);
  const notFly = lin(f, 316, 330, 0, 1);
  // 6 quill knob — menyala berurutan, satu tick tiap ~20 frame dari f 115
  const knobs = [115, 135, 155, 175, 195, 215];
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      {/* tulang lengan fosil */}
      <div style={{position: 'absolute', left: 140, top: 420, width: 800, height: 120, background: CREAM,
        borderRadius: 60, boxShadow: '0 12px 30px rgba(0,0,0,0.25)', opacity: lin(f, 0, 15, 0, 1)}} />
      <div style={{position: 'absolute', left: 140, top: 420, width: 800, height: 120, borderRadius: 60,
        border: '4px solid #D9BE96', boxSizing: 'border-box', opacity: lin(f, 0, 15, 0, 1)}} />
      {knobs.map((at, i) => {
        const on = lin(f, at, at + 12, 0, 1);
        return (
          <div key={i} style={{position: 'absolute', left: 220 + i * 118, top: 440, width: 80, height: 80,
            borderRadius: '50%', background: AMBER, opacity: on, transform: `scale(${0.4 + 0.6 * on})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: GREEN,
            boxShadow: '0 0 24px rgba(222,146,12,0.7)'}}>{i + 1}</div>
        );
      })}
      <Chip f={f} at={0} x={540} y={180} text="TAHUN 2007" bg={AMBER} color={GREEN} size={56} />
      <div style={{position: 'absolute', left: 0, top: 600, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 32, color: GREEN, opacity: lin(f, 115, 130, 0, 1)}}>
        6 QUILL KNOBS DI TULANG LENGAN
      </div>
      {/* kipas bulu sayap */}
      <div style={{position: 'absolute', left: 0, top: 800, width: W, transform: `scale(${wing})`, opacity: wing}}>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', width: 560, height: 320}}>
            <RaptorAsset x={0} y={0} w={560} />
          </div>
        </div>
        <div style={{textAlign: 'center', fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: GREEN, marginTop: 10}}>
          PERSIS SEPERTI SAYAP BURUNG
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1560, width: W, textAlign: 'center', opacity: notFly}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: SAGE, background: CREAM,
          padding: '12px 28px', borderRadius: 999}}>BUKAN BUAT TERBANG — BUAT HANGAT &amp; PAMER</span>
      </div>
      <div style={{opacity: lin(f, 400, 415, 0, 1)}}>
        <KejapAt x={-30} y={1680} w={220} mood="mikir" from={1773} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: BOOKEND + sign-off + sumber ----------
// Narasi lokal (absStart 2248): S1 "Jadi Velociraptor bukan monster film."
// f 0-94 -> S2 "Dia predator kecil berbulu yang lincah —" f 110-159 ->
// S3 "dan mungkin justru itu yang bikin dia menakutkan:" f 176-200 ->
// S4 "pemburu lima belas kilogram seukuran kalkun, dengan cakar sabit,"
// f 221-285 -> S5 "yang tidak pernah kamu lihat datang." f 307-374 ->
// sign-off "Aku Kejap, sampai jumpa di video berikutnya!" f 379-607.
// Bookend: "LIMA BELAS KILOGRAM · SEUKURAN KALKUN". Sumber fade-in di akhir.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const srcO = lin(f, 360, 375, 0, 1) * lin(f, 545, 560, 1, 0);
  return (
    <AbsoluteFill style={{background: DUSK1}}>
      <DuskSky glow={0.6} />
      <div style={{opacity: lin(f, 10, 25, 0, 1)}}>
        <RaptorAsset x={290} y={480} w={500} />
      </div>
      <Chip f={f} at={221} x={540} y={1000} text="LIMA BELAS KILOGRAM" bg={AMBER} color={GREEN} size={40} />
      <Chip f={f} at={250} x={540} y={1100} text="SEUKURAN KALKUN" bg={CREAM} color={GREEN} size={40} />
      {/* baris sumber — resep Paus V6, fade-in di akhir adegan konten */}
      <div style={{position: 'absolute', left: 0, top: 1260, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 24, color: SAGE_L, opacity: srcO, lineHeight: 1.5}}>
        Sumber: BBC Science Focus · ThoughtCo · Natural History Museum (London) · Turner dkk., Science (2007) · Manning dkk. (2006)
      </div>
      <KejapAt x={320} y={1460} w={440} mood={f >= 379 ? 'senang' : 'default'} from={2248} />
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 10, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 145, file: 'sfx/pop.wav', vol: 0.95},
  {at: 232, file: 'sfx/pop.wav', vol: 0.95},
  {at: 296, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 374, file: 'sfx/pop.wav', vol: 0.95},
  {at: 451, file: 'sfx/pop.wav', vol: 0.95},
  {at: 577, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 884, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 955, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1070, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1180, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1332, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1463, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1522, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1628, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1773, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1877, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1897, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1917, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1937, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1957, file: 'sfx/tick.wav', vol: 0.95},
  {at: 1977, file: 'sfx/tick.wav', vol: 0.95},
  {at: 2066, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2113, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2248, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2342, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2533, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 2627, file: 'sfx/sting-kejap.wav', vol: 0.95},
  {at: 2858, file: 'sfx/whoosh.wav', vol: 0.9},
];

export const Main: React.FC = () => {
  useFonts();
  const S = cues.scenes as number[];
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];
  return (
    <AbsoluteFill style={{background: DUSK1}}>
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
