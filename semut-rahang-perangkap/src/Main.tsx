import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, TrapJawAntAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C0392B', TEAL = '#2E8C83', LEAF = '#5E9263', LEAF_D = '#3E6B47', SOIL = '#8A6A42', SOIL_D = '#6B4E2E';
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
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 40}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 64}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15,
    textShadow: '0 3px 0 rgba(255,246,222,0.85)'}}>{text}</div>
);

const WaveWash: React.FC<{f: number}> = ({f}) => {
  const p = lin(f, 0, 34, 0, 1);
  if (p >= 1) return null;
  const y = 1920 - p * 700;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - lin(f, 24, 34, 0, 1)}}>
      <path d={`M0 ${y + 60} C180 ${y - 40} 360 ${y + 110} 540 ${y + 30} C720 ${y - 50} 900 ${y + 100} 1080 ${y + 20} L1080 1920 L0 1920 Z`}
        fill={CREAM} opacity={0.92} />
      <path d={`M0 ${y + 60} C180 ${y - 40} 360 ${y + 110} 540 ${y + 30} C720 ${y - 50} 900 ${y + 100} 1080 ${y + 20}`}
        fill="none" stroke={AMBER} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};

// latar lantai hutan terang: semak belakang, tanah, daun jatuh, ranting
const ForestFloor: React.FC<{f: number; groundY?: number}> = ({f, groundY = 1380}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="ff" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7EBC0" />
        <stop offset="0.5" stopColor="#E4E3B4" />
        <stop offset="1" stopColor="#CBD69A" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#ff)" />
    {[120, 420, 760].map((x, i) => (
      <path key={i} d={`M${x} 0 L${x + 130} 0 L${x - 150} ${groundY} L${x - 270} ${groundY} Z`} fill="#FFFFFF" opacity={0.20 + 0.05 * Math.sin(f / 24 + i)} />
    ))}
    {/* semak + batang belakang */}
    <rect x={66} y={180} width={54} height={groundY - 180} rx={26} fill="#7A5A38" opacity={0.75} />
    <rect x={946} y={120} width={66} height={groundY - 120} rx={30} fill="#6B4E2E" opacity={0.8} />
    <ellipse cx={170} cy={groundY - 120} rx={250} ry={150} fill={LEAF} opacity={0.85} />
    <ellipse cx={920} cy={groundY - 150} rx={270} ry={165} fill={LEAF_D} opacity={0.85} />
    <ellipse cx={540} cy={groundY - 60} rx={330} ry={120} fill="#7FAE7C" opacity={0.7} />
    {/* tanah */}
    <path d={`M0 ${groundY} C260 ${groundY - 46} 560 ${groundY + 30} 820 ${groundY - 26} C950 ${groundY - 48} 1030 ${groundY - 14} 1080 ${groundY} L1080 1920 L0 1920 Z`} fill={SOIL} />
    <path d={`M0 ${groundY + 150} C300 ${groundY + 104} 700 ${groundY + 180} 1080 ${groundY + 120} L1080 1920 L0 1920 Z`} fill={SOIL_D} opacity={0.75} />
    {/* daun jatuh + batu kecil */}
    {[[180, 90, 24], [820, 140, -18], [480, 210, 12], [960, 260, 30]].map(([x, dy, rot], i) => (
      <ellipse key={i} cx={x} cy={groundY + dy} rx={86} ry={30} fill={i % 2 ? '#A8B86B' : '#C9A44E'} opacity={0.9}
        transform={`rotate(${rot} ${x} ${groundY + dy})`} />
    ))}
    <ellipse cx={300} cy={groundY + 300} rx={110} ry={40} fill="#9A8A72" />
    <ellipse cx={760} cy={groundY + 360} rx={140} ry={48} fill="#87765E" />
    {/* rumput tepi */}
    {[60, 130, 980, 1040].map((x, i) => (
      <path key={i} d={`M${x} ${groundY + 60} C${x - 22 + Math.sin(f / 17 + i) * 12} ${groundY - 110} ${x + 16} ${groundY - 210} ${x - 6 + Math.sin(f / 14 + i) * 16} ${groundY - 320}`}
        fill="none" stroke={LEAF_D} strokeWidth={16} strokeLinecap="round" opacity={0.9} />
    ))}
  </svg>
);

// speedometer setengah lingkaran, jarum ke nilai 0..max
const Speedo: React.FC<{x: number; y: number; w: number; value: number; max: number; label: string}> =
({x, y, w, value, max, label}) => {
  const ang = -90 + (value / max) * 180;
  return (
    <svg width={w} height={w * 0.62} viewBox="0 0 400 248" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <path d="M30 218 A172 172 0 0 1 370 218" fill="none" stroke="#E4DCC4" strokeWidth={34} strokeLinecap="round" />
      <path d="M30 218 A172 172 0 0 1 370 218" fill="none" stroke={AMBER} strokeWidth={34} strokeLinecap="round"
        strokeDasharray={`${(value / max) * 540} 600`} />
      {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
        const a = Math.PI * (1 - p);
        return <line key={i} x1={200 + Math.cos(a) * 138} y1={218 - Math.sin(a) * 138}
          x2={200 + Math.cos(a) * 160} y2={218 - Math.sin(a) * 160} stroke={GREEN} strokeWidth={7} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${ang} 200 218)`}>
        <path d="M200 218 L192 84 L208 84 Z" fill={RED} />
      </g>
      <circle cx={200} cy={218} r={22} fill={GREEN} />
      
    </svg>
  );
};

// mangsa kecil: kumbang/serangga generik
const PreyBug: React.FC<{x: number; y: number; w: number; shake?: number}> = ({x, y, w, shake = 0}) => (
  <svg width={w} height={w * 0.72} viewBox="0 0 280 202" style={{position: 'absolute', left: x + shake, top: y, overflow: 'visible'}}>
    {[[80, -1], [130, 1], [180, -1]].map(([lx, ph], i) => (
      <path key={i} d={`M${lx} 128 L${lx - 34} 172 L${lx - 52} 198 M${lx + 10} 128 L${lx + 44} 168 L${lx + 64} 194`}
        fill="none" stroke="#3E4A3A" strokeWidth={11} strokeLinecap="round" opacity={ph > 0 ? 0.75 : 1} />
    ))}
    <ellipse cx={140} cy={96} rx={104} ry={62} fill="#4E7D5B" />
    <path d="M140 36 L140 156" stroke="#33523C" strokeWidth={9} />
    <ellipse cx={104} cy={72} rx={44} ry={22} fill="#6FA37E" opacity={0.8} transform="rotate(-16 104 72)" />
    <circle cx={238} cy={92} r={30} fill="#33523C" />
    <circle cx={248} cy={84} r={8} fill="#FFF6DE" />
    <path d="M252 66 C268 40 292 30 312 36 M258 76 C282 58 304 56 320 66" fill="none" stroke="#33523C" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

// S1 hook: semut rahang terbuka 180 di lantai hutan (frame 0 objek) + speedometer 230
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const needle = lin(f, D * 0.08, D * 0.42, 0, 230);
  const jaw = 1 - lin(f, D * 0.44, D * 0.50, 0, 1) + lin(f, D * 0.62, D * 0.78, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1420} />
      <Title f={f} at={-10} y={64} text="230 KM/JAM?!" size={128} />
      <Speedo x={300} y={238} w={480} value={needle} max={260} label="KM/JAM" />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 22) * 14}px, 0)`}}>
        <TrapJawAntAsset x={86} y={760} w={920} jaw={Math.max(0, Math.min(1, jaw))} legPhase={f / 7} />
      </div>
      {/* garis gerak di ujung rahang saat menutup */}
      {jaw < 0.6 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M806 880 A190 190 0 0 1 806 1170" fill="none" stroke={AMBER} strokeWidth={14} strokeLinecap="round"
            strokeDasharray="40 30" opacity={0.85} />
        </svg>
      )}
      <Chip f={f} at={D * 0.30} x={430} y={1330} text="UJUNG RAHANGNYA" bg={AMBER} size={50} />
      <Chip f={f} at={D * 0.66} x={420} y={1462} text="SEMUTNYA TIDAK BERLARI SECEPAT ITU" bg={RED} color={CREAM} size={38} />
      <KejapAt x={786} y={1546} w={300} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 close-up: sentuh rambut pemicu, rahang 180 menutup rata-rata 0,13 ms
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const touch = lin(f, D * 0.30, D * 0.52, 0, 1);
  const snap = lin(f, D * 0.54, D * 0.575, 0, 1);
  const reopen = lin(f, D * 0.82, D * 0.97, 0, 1);
  const jaw = Math.max(0, Math.min(1, 1 - snap + reopen));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1500} />
      <Title f={f} at={8} y={60} text="SENTUH RAMBUT PEMICUNYA" size={62} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(1.28) translate(-120px, 90px)`, transformOrigin: '50% 40%'}}>
        <TrapJawAntAsset x={40} y={520} w={1000} jaw={jaw} legPhase={f / 9} />
      </div>
      {/* ranting menyentuh rambut pemicu dari kanan atas */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M1080 ${300 - touch * 60} C980 ${520 - touch * 40} 920 ${700 - touch * 26} ${872 - touch * 10} ${838 - touch * 8}`}
          fill="none" stroke="#7A5A38" strokeWidth={26} strokeLinecap="round" />
        <ellipse cx={1020} cy={330 - touch * 56} rx={86} ry={36} fill={LEAF} transform={`rotate(-24 1020 ${330 - touch * 56})`} />
        {snap > 0 && snap < 1 && (
          <g stroke="#FFC93C" strokeWidth={12} strokeLinecap="round">
            <path d="M880 760 L930 712 M896 846 L956 846 M880 932 L930 980" />
          </g>
        )}
        {/* busur sudut 180 */}
        <path d="M700 700 A210 210 0 0 1 700 1010" fill="none" stroke={TEAL} strokeWidth={10}
          strokeDasharray="26 20" opacity={lin(f, D * 0.12, D * 0.24, 0, 1) * (1 - snap)} />
      </svg>
      <Chip f={f} at={D * 0.16} x={330} y={300} text="TERBUKA ±180°" bg={TEAL} color={CREAM} size={44} />
      <Chip f={f} at={D * 0.40} x={330} y={432} text="ODONTOMACHUS BAURI" size={40} />
      <Chip f={f} at={D * 0.60} x={540} y={1330} text="KAIT LEPAS!" bg={RED} color={CREAM} size={48} />
      <Chip f={f} at={D * 0.72} x={570} y={1462} text="MENUTUP RATA-RATA 0,13 MILIDETIK" bg={AMBER} size={40} />
      <KejapAt x={-118} y={1560} w={300} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 mekanisme latch: otot penutup besar memuat, kait menahan, energi seperti busur
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const load = lin(f, D * 0.22, D * 0.58, 0, 1);
  const jaw = 0.25 + load * 0.75;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={60} text="BUKAN OTOT SECEPAT KILAT" size={62} />
      {/* kartu diagram kepala */}
      <div style={{position: 'absolute', left: 60, top: 210, width: 960, height: 880, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={960} height={880} style={{position: 'absolute', left: 0, top: 0}}>
          {/* busur energi di belakang kepala */}
          <path d={`M250 ${640 - load * 60} C120 470 120 300 250 ${130 + load * 60}`} fill="none" stroke={AMBER}
            strokeWidth={22} strokeLinecap="round" opacity={0.35 + load * 0.65} />
          <path d={`M250 ${640 - load * 60} L${250 - load * 90} 385 L250 ${130 + load * 60}`} fill="none" stroke={RED}
            strokeWidth={9} opacity={0.35 + load * 0.65} />
          {/* otot penutup besar */}
          <ellipse cx={470} cy={385} rx={150 + load * 26} ry={190} fill="#C96F4A" />
          <ellipse cx={430} cy={320} rx={80} ry={110} fill="#E08A63" opacity={0.85} />
          {[300, 360, 420, 480].map((yy, i) => (
            <path key={i} d={`M360 ${yy} C440 ${yy - 26} 520 ${yy - 26} 590 ${yy}`} fill="none" stroke="#A5522F" strokeWidth={9} opacity={0.7} />
          ))}
          {/* kait */}
          <g transform={`translate(648 300) rotate(${-load * 8})`}>
            <path d="M0 0 L86 44 L60 96 L-16 58 Z" fill={TEAL} />
            <circle cx={22} cy={34} r={15} fill={CREAM} />
          </g>
          {/* rahang skematik dari kait */}
          <g transform={`rotate(${-jaw * 34} 660 360)`}>
            <path d="M656 344 C760 322 850 326 928 352 C856 372 758 376 662 372 Z" fill="#5F3B17" />
          </g>
          <g transform={`rotate(${jaw * 34} 660 420)`}>
            <path d="M656 436 C760 458 850 454 928 428 C856 408 758 404 662 408 Z" fill="#5F3B17" />
          </g>
          <circle cx={660} cy={390} r={30} fill={GREEN} />
        </svg>
        <div style={{position: 'absolute', left: 300, top: 640, width: 360, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 40, color: RED}}>OTOT PENUTUP BESAR</div>
        <div style={{position: 'absolute', left: 560, top: 150, width: 340, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 40, color: TEAL}}>KAIT MENAHAN</div>
        <div style={{position: 'absolute', left: 30, top: 60, width: 330, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 38, color: AMBER}}>ENERGI TERSIMPAN</div>
      </div>
      <Chip f={f} at={D * 0.30} x={540} y={1160} text="OTOT BEKERJA LEBIH DULU" bg={AMBER} size={44} />
      <Chip f={f} at={D * 0.52} x={540} y={1292} text="KUTIKULA ELASTIS + TENDON + OTOT" size={40} />
      <Chip f={f} at={D * 0.74} x={470} y={1424} text="SEPERTI BUSUR DITARIK" bg={RED} color={CREAM} size={46} />
      <KejapAt x={828} y={1480} w={300} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 mangsa menyentuh pemicu: 126-230 km/jam, gaya >300x berat belasan mg
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const approach = lin(f, D * 0.06, D * 0.34, 0, 1);
  const snap = lin(f, D * 0.40, D * 0.435, 0, 1);
  const jaw = Math.max(0, 1 - snap);
  const bar = lin(f, D * 0.52, D * 0.78, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1400} />
      <Title f={f} at={8} y={60} text="MANGSA MENYENTUH PEMICU" size={62} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 20) * 10}px, 0)`}}>
        <TrapJawAntAsset x={30} y={620} w={880} jaw={jaw} legPhase={f / 8} />
      </div>
      <PreyBug x={1080 - approach * 360} y={826} w={300} shake={snap > 0 ? Math.sin(f * 2.1) * 8 * (1 - snap) : 0} />
      {snap > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <g stroke="#FFC93C" strokeWidth={13} strokeLinecap="round" opacity={0.9}>
            <path d="M806 700 L866 640 M826 800 L896 800 M806 900 L866 960" />
          </g>
          <path d="M740 660 A210 210 0 0 1 740 960" fill="none" stroke={AMBER} strokeWidth={13}
            strokeDasharray="38 28" opacity={0.8} />
        </svg>
      )}
      <Chip f={f} at={D * 0.44} x={470} y={1180} text="ENERGI LEPAS SEKALIGUS" bg={RED} color={CREAM} size={44} />
      {/* bar rentang kecepatan ujung rahang */}
      <div style={{position: 'absolute', left: 80, top: 1310, width: 920, background: CREAM, borderRadius: 36,
        padding: '30px 42px', boxShadow: '0 16px 40px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.50, D * 0.60, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN}}>
          <span>UJUNG RAHANG</span><span style={{color: RED}}>126–230 KM/JAM</span>
        </div>
        <div style={{height: 50, borderRadius: 999, background: '#E4DCC4', marginTop: 18, position: 'relative'}}>
          <div style={{position: 'absolute', left: `${126 / 260 * 100}%`, height: '100%',
            width: `${(230 - 126) / 260 * 100 * bar}%`, borderRadius: 999, background: AMBER}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: SAGE_D, marginTop: 12}}>
          <span>0</span><span>260</span>
        </div>
      </div>
      <Chip f={f} at={D * 0.82} x={420} y={1620} text="GAYA >300× BERAT TUBUH BELASAN MG" bg={AMBER} size={38} />
      <KejapAt x={836} y={1580} w={290} mood="takjub" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 rahang ke tanah: lompat tegak 8,3 cm / pantul mendatar 39,6 cm (dua panel terpisah)
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const up = lin(f, D * 0.34, D * 0.58, 0, 1);
  const side = lin(f, D * 0.62, D * 0.90, 0, 1);
  const upY = -Math.sin(up * Math.PI) * 300;
  const sideX = side * 300, sideY = -Math.sin(side * Math.PI) * 190;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={60} text="RAHANG KE TANAH = KABUR" size={62} />
      {/* panel kiri: lompat tegak */}
      <div style={{position: 'absolute', left: 50, top: 220, width: 470, height: 980, background: '#EFF3D8', borderRadius: 40,
        boxShadow: '0 16px 40px rgba(31,42,36,0.20)', overflow: 'hidden'}}>
        <svg width={470} height={980} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M0 830 C120 800 340 856 470 824 L470 980 L0 980 Z" fill={SOIL} />
          <path d="M235 820 L235 300" stroke={TEAL} strokeWidth={9} strokeDasharray="24 20" opacity={0.75} />
          <path d="M208 336 L235 292 L262 336" fill="none" stroke={TEAL} strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={235} cy={846} rx={120} ry={20} fill={SOIL_D} opacity={0.45} />
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${upY}px) rotate(${-up * 24}deg)`, transformOrigin: '235px 700px'}}>
          <TrapJawAntAsset x={35} y={560} w={400} jaw={0.15} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 36, width: 470, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 42, color: TEAL}}>LOMPAT TEGAK</div>
        <div style={{position: 'absolute', left: 0, top: 880, width: 470, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 54, color: RED, opacity: lin(f, D * 0.46, D * 0.58, 0, 1)}}><span style={{background: CREAM, borderRadius: 999, padding: '4px 34px'}}>8,3 CM</span></div>
      </div>
      {/* panel kanan: pantul mendatar */}
      <div style={{position: 'absolute', left: 560, top: 220, width: 470, height: 980, background: '#F7EBC0', borderRadius: 40,
        boxShadow: '0 16px 40px rgba(31,42,36,0.20)', overflow: 'hidden'}}>
        <svg width={470} height={980} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M0 830 C120 800 340 856 470 824 L470 980 L0 980 Z" fill={SOIL} />
          <path d="M60 800 C170 560 330 560 430 790" fill="none" stroke={AMBER} strokeWidth={10}
            strokeDasharray="26 20" opacity={0.85} />
          <ellipse cx={90} cy={846} rx={90} ry={18} fill={SOIL_D} opacity={0.45} />
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${sideX - 150}px, ${sideY}px) rotate(${side * 38}deg)`, transformOrigin: '235px 700px'}}>
          <TrapJawAntAsset x={85} y={560} w={400} jaw={0.15} flip />
        </div>
        <div style={{position: 'absolute', left: 0, top: 36, width: 470, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 42, color: AMBER}}>PANTUL MENDATAR</div>
        <div style={{position: 'absolute', left: 0, top: 880, width: 470, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 54, color: RED, opacity: lin(f, D * 0.76, D * 0.88, 0, 1)}}><span style={{background: CREAM, borderRadius: 999, padding: '4px 34px'}}>39,6 CM</span></div>
      </div>
      <Chip f={f} at={D * 0.14} x={540} y={1270} text="HENTAKAN MEMANTULKAN SEMUTNYA" bg={AMBER} size={42} />
      <Chip f={f} at={D * 0.30} x={420} y={1402} text="DUA CARA KABUR, SATU RAHANG" size={42} />
      <KejapAt x={820} y={1460} w={300} mood="senang" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bukan rekor mutlak: semut Drakula 324 vs 230 ujung rahang + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.30, D * 0.58, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <ForestFloor f={f} groundY={1560} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={60} text="BUKAN REKOR MUTLAK" size={70} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 20) * 16}px, 0)`}}>
        <TrapJawAntAsset x={190} y={240} w={700} jaw={0.85} dracula legPhase={f / 8} />
      </div>
      <Chip f={f} at={D * 0.16} x={540} y={700} text="SEMUT DRAKULA" bg="#5E2430" color={CREAM} size={46} />
      {/* bar 324 vs 230 */}
      <div style={{position: 'absolute', left: 80, top: 820, width: 920, background: CREAM, borderRadius: 36,
        padding: '32px 42px', boxShadow: '0 16px 40px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.26, D * 0.36, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN}}>
          <span>SEMUT DRAKULA</span><span style={{color: '#5E2430'}}>324 KM/JAM</span>
        </div>
        <div style={{height: 48, borderRadius: 999, background: '#E4DCC4', margin: '14px 0 26px'}}>
          <div style={{height: '100%', width: `${100 * bar}%`, borderRadius: 999, background: '#5E2430'}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN}}>
          <span>RAHANG PERANGKAP</span><span style={{color: RED}}>230 KM/JAM</span>
        </div>
        <div style={{height: 48, borderRadius: 999, background: '#E4DCC4', marginTop: 14}}>
          <div style={{height: '100%', width: `${230 / 324 * 100 * bar}%`, borderRadius: 999, background: AMBER}} />
        </div>
      </div>
      <Chip f={f} at={D * 0.62} x={470} y={1280} text="230 = KECEPATAN UJUNG RAHANG" bg={AMBER} size={42} />
      <Chip f={f} at={D * 0.76} x={470} y={1412} text="BUKAN LARI SEMUTNYA" bg={RED} color={CREAM} size={44} />
      <KejapAt x={824} y={1400} w={300} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1706, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.66, D * 0.80, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Patek dkk. 2006 (PNAS) · Gronenberg 1995 · Larabee dkk. 2018
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.44), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.54), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.52), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.40), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.40), file: 'sfx/pop.wav', vol: 0.95},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.68), file: 'sfx/ding.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.36), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[6], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: cues.absStarts[6] + 8, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
