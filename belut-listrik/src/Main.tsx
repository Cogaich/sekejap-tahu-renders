import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, ElectricEelAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#C0392B', TEAL = '#2E8C83', SEA = '#2A7B96', WATER = '#BFE6EC', DEEP = '#1D5E73', SAND = '#E8D9B0';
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

// latar air jernih dataran tinggi: gradasi terang, sinar miring, dasar pasir + batu + tanaman
const ClearWater: React.FC<{f: number; bedY?: number}> = ({f, bedY = 1560}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#DFF3F2" />
        <stop offset="0.55" stopColor={WATER} />
        <stop offset="1" stopColor="#8FC9D8" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#cw)" />
    {[140, 420, 720].map((x, i) => (
      <path key={i} d={`M${x} 0 L${x + 150} 0 L${x - 190} ${bedY} L${x - 330} ${bedY} Z`} fill="#FFFFFF" opacity={0.16 + 0.05 * Math.sin(f / 22 + i)} />
    ))}
    {/* gelembung naik */}
    {[[180, 0.9], [880, 1.3], [640, 0.7], [320, 1.1]].map(([x, sp], i) => {
      const yy = bedY - ((f * sp * 2.2 + i * 380) % (bedY - 240));
      return <circle key={i} cx={x + Math.sin(f / 14 + i * 2) * 14} cy={yy} r={13 + i * 4} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.65} />;
    })}
    {/* dasar pasir + batu */}
    <path d={`M0 ${bedY} C260 ${bedY - 60} 520 ${bedY + 30} 780 ${bedY - 34} C920 ${bedY - 60} 1020 ${bedY - 20} 1080 ${bedY} L1080 1920 L0 1920 Z`} fill={SAND} />
    <ellipse cx={190} cy={bedY + 92} rx={150} ry={56} fill="#B7A67F" />
    <ellipse cx={880} cy={bedY + 120} rx={185} ry={66} fill="#A8946C" />
    <ellipse cx={540} cy={bedY + 168} rx={130} ry={46} fill="#C2B08A" />
    {/* tanaman air */}
    {[90, 150, 940, 1005].map((x, i) => (
      <path key={i} d={`M${x} ${bedY + 130} C${x - 34 + Math.sin(f / 18 + i) * 16} ${bedY - 60} ${x + 30} ${bedY - 190} ${x - 8 + Math.sin(f / 15 + i) * 20} ${bedY - 330}`}
        fill="none" stroke="#3E7D52" strokeWidth={17} strokeLinecap="round" opacity={0.85} />
    ))}
  </svg>
);

// ikan mangsa kecil generik
const PreyFish: React.FC<{x: number; y: number; w: number; flip?: boolean; shake?: number; stiff?: number}> =
({x, y, w, flip = false, shake = 0, stiff = 0}) => (
  <svg width={w} height={w * 0.52} viewBox="0 0 300 156" style={{position: 'absolute', left: x, top: y, overflow: 'visible',
    transform: `translateX(${shake}px) rotate(${stiff * -16}deg)`}}>
    <g transform={flip ? 'translate(300 0) scale(-1 1)' : undefined}>
      <path d="M238 78 L296 26 L284 78 L296 130 Z" fill="#7FA8B8" />
      <path d="M18 78 C70 26 170 14 238 52 C262 66 262 90 238 104 C170 142 70 130 18 78 Z" fill="#A8C8D4" />
      <path d="M60 44 C110 24 180 28 224 54 C160 44 100 46 60 44 Z" fill="#C4DCE6" />
      <circle cx={62} cy={68} r={11} fill="#1E2A30" />
      <circle cx={66} cy={64} r={4} fill="#FFFFFF" />
      <path d="M112 40 C100 66 100 92 112 116" fill="none" stroke="#7FA8B8" strokeWidth={8} strokeLinecap="round" />
      <path d="M150 104 C172 122 198 122 212 106 C196 92 166 92 150 104 Z" fill="#7FA8B8" />
    </g>
  </svg>
);

// S1 hook: belut pisau + percikan lokal di air jernih (frame 0 objek), chip satu spesimen + 220V
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const spark = 0.55 + 0.45 * Math.sin(f / 3.2);
  const swim = Math.sin(f / 26) * 26;
  return (
    <AbsoluteFill style={{background: WATER}}>
      <ClearWater f={f} />
      <Title f={f} at={-10} y={70} text="860 VOLT?!" size={132} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${swim}px, ${Math.sin(f / 19) * 16}px)`}}>
        <ElectricEelAsset x={62} y={560} w={956} spark={Math.max(0, spark)} wave={f / 9} />
      </div>
      {/* cincin denyut lokal di sekitar badan */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1].map((i) => {
          const p = ((f + i * 26) % 52) / 52;
          return <ellipse key={i} cx={540} cy={730} rx={300 + p * 260} ry={120 + p * 110} fill="none"
            stroke={AMBER} strokeWidth={8} opacity={(1 - p) * 0.55} />;
        })}
      </svg>
      <Chip f={f} at={D * 0.10} x={470} y={1010} text="SATU SPESIMEN TERUKUR" bg={AMBER} size={46} />
      <Chip f={f} at={D * 0.34} x={470} y={1142} text="TEGANGAN HEWAN TERTINGGI" size={42} />
      <Chip f={f} at={D * 0.56} x={400} y={1274} text="LISTRIK RUMAH: 220 VOLT" bg={TEAL} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.78} x={470} y={1406} text="PADAHAL BUKAN BELUT SEJATI" bg={RED} color={CREAM} size={42} />
      <KejapAt x={806} y={1440} w={315} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 peta sungai dataran tinggi selatan Amazon + spesies 2019 + rekor 650 -> 860
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.58, D * 0.86, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={W} height={1120} fill="#DFF3F2" />
        {/* dataran tinggi: bukit berlapis */}
        <path d="M0 620 C200 420 380 500 560 400 C740 300 920 420 1080 330 L1080 1120 L0 1120 Z" fill="#7FAE7C" />
        <path d="M0 760 C240 600 460 680 680 580 C860 500 980 580 1080 520 L1080 1120 L0 1120 Z" fill="#5E9263" />
        <path d="M0 920 C280 800 560 880 820 790 C940 750 1020 790 1080 760 L1080 1120 L0 1120 Z" fill="#47784F" />
        {/* sungai berkelok jernih turun dari dataran tinggi */}
        <path d="M150 380 C330 520 240 640 430 740 C620 840 560 960 760 1040" fill="none" stroke="#9AD4E2" strokeWidth={74} strokeLinecap="round" />
        <path d="M150 380 C330 520 240 640 430 740 C620 840 560 960 760 1040" fill="none" stroke="#D8F2F6" strokeWidth={30} strokeLinecap="round"
          strokeDasharray="46 60" strokeDashoffset={-f * 3.4} />
        {/* pin lokasi */}
        <g transform={`translate(430 740) scale(${spr(f, D * 0.18, 9, 170)})`}>
          <path d="M0 66 C-44 6 -40 -52 0 -52 C40 -52 44 6 0 66 Z" fill={RED} />
          <circle cx={0} cy={-16} r={19} fill={CREAM} />
        </g>
      </svg>
      <Title f={f} at={8} y={64} text="SUNGAI DATARAN TINGGI" size={66} />
      <Chip f={f} at={D * 0.14} x={540} y={196} text="SELATAN AMAZON · AIR JERNIH" bg={TEAL} color={CREAM} size={42} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 24) * 20}px, 0)`}}>
        <ElectricEelAsset x={300} y={880} w={620} wave={f / 9} />
      </div>
      <Chip f={f} at={D * 0.36} x={540} y={1160} text="SPESIES TERSENDIRI: 2019" bg={AMBER} size={46} />
      {/* bar rekor lama vs baru */}
      <div style={{position: 'absolute', left: 90, top: 1290, width: 900, background: CREAM, borderRadius: 36,
        padding: '32px 42px', boxShadow: '0 16px 40px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.52, D * 0.62, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: SAGE_D}}>REKOR LAMA</div>
        <div style={{height: 46, borderRadius: 999, background: '#D8E4EC', margin: '12px 0 22px'}}>
          <div style={{height: '100%', width: `${650 / 860 * 100 * bar}%`, borderRadius: 999, background: SEA}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 40, color: GREEN}}>
          <span>650 VOLT</span><span style={{color: RED}}>860 VOLT</span>
        </div>
        <div style={{height: 46, borderRadius: 999, background: '#D8E4EC', marginTop: 12}}>
          <div style={{height: '100%', width: `${100 * bar}%`, borderRadius: 999, background: AMBER}} />
        </div>
      </div>
      <KejapAt x={-118} y={1620} w={300} mood="mikir" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 tiga organ 80% + elektrosit 0,15V berderet seri 5-6 ribu, paralel menambah arus
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const organ = lin(f, D * 0.06, D * 0.20, 0, 1);
  const cells = lin(f, D * 0.44, D * 0.72, 0, 1);
  return (
    <AbsoluteFill style={{background: WATER}}>
      <ClearWater f={f} bedY={1700} />
      <Title f={f} at={8} y={60} text="3 ORGAN LISTRIK" size={76} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 26) * 18}px, ${Math.sin(f / 20) * 12}px)`}}>
        <ElectricEelAsset x={70} y={250} w={940} organ={organ} wave={f / 9} />
      </div>
      <Chip f={f} at={D * 0.16} x={540} y={640} text="±80% TUBUHNYA" bg={AMBER} size={50} />
      {/* diagram elektrosit: deret seri seperti baterai senter + deretan sejajar */}
      <div style={{position: 'absolute', left: 70, top: 770, width: 940, background: CREAM, borderRadius: 40,
        padding: '36px 44px', boxShadow: '0 18px 44px rgba(31,42,36,0.25)', opacity: lin(f, D * 0.34, D * 0.44, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: GREEN}}>ELEKTROSIT</div>
          <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: RED}}>±0,15 VOLT / SEL</div>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 36, color: SAGE_D, marginTop: 6}}>
          sel otot termodifikasi
        </div>
        {[0, 1, 2].map((row) => (
          <div key={row} style={{display: 'flex', gap: 10, marginTop: 26, alignItems: 'center'}}>
            {Array.from({length: 12}).map((_, i) => {
              const on = cells * 12 > i + row * 0.6;
              return <div key={i} style={{flex: 1, height: 58, borderRadius: 14,
                background: on ? AMBER : '#E4DCC4', border: `4px solid ${on ? '#B96F06' : '#CFC39E'}`,
                transform: `scale(${on ? 1 : 0.82})`}} />;
            })}
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: RED, width: 54, textAlign: 'center'}}>+</div>
          </div>
        ))}
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 28, fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>
          <span>BERDERET → TEGANGAN NAIK</span>
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: TEAL, marginTop: 8}}>
          SEJAJAR → ARUS BERTAMBAH
        </div>
      </div>
      <Chip f={f} at={D * 0.74} x={470} y={1606} text="5–6 RIBU SEL PER DERETAN" bg={RED} color={CREAM} size={44} />
      <KejapAt x={820} y={1560} w={300} mood="takjub" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 denyut lemah merasakan lingkungan, mangsa berkedut -> membeku, lompat dagu ke ancaman
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const pulse = lin(f, D * 0.30, D * 0.40, 0, 1);          // denyut kuat 2-3x
  const freeze = lin(f, D * 0.52, D * 0.62, 0, 1);          // mangsa membeku
  const leap = lin(f, D * 0.76, D * 0.94, 0, 1);            // lompat ke ancaman
  const shake = pulse > 0 && freeze < 1 ? Math.sin(f * 1.7) * 13 * pulse * (1 - freeze) : 0;
  const eelX = leap * 300, eelY = -Math.sin(leap * Math.PI * 0.72) * 430;
  const eelRot = -leap * 38;
  return (
    <AbsoluteFill style={{background: WATER}}>
      <ClearWater f={f} bedY={1620} />
      {/* permukaan air */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M0 470 C180 ${440 + Math.sin(f / 12) * 10} 360 500 540 468 C720 436 900 500 1080 462 L1080 0 L0 0 Z`} fill="#EFF9F4" opacity={0.92} />
        <path d="M0 470 C180 440 360 500 540 468 C720 436 900 500 1080 462" fill="none" stroke="#FFFFFF" strokeWidth={12} />
        {/* cincin denyut lemah dari belut */}
        {[0, 1, 2].map((i) => {
          const p = ((f + i * 30) % 90) / 90;
          return <ellipse key={i} cx={330 + eelX} cy={1010 + eelY} rx={130 + p * 330} ry={60 + p * 150} fill="none"
            stroke={TEAL} strokeWidth={7} opacity={(1 - p) * 0.5 * (1 - leap)} />;
        })}
        {/* kilat denyut kuat ke mangsa */}
        {pulse > 0 && freeze < 1 && (
          <path d="M560 980 L640 920 L618 990 L706 930" fill="none" stroke="#FFC93C" strokeWidth={13}
            strokeLinecap="round" opacity={0.65 + 0.35 * Math.sin(f * 1.9)} />
        )}
      </svg>
      <Title f={f} at={8} y={66} text="DENYUT LEMAH = RADAR" size={64} />
      {/* ancaman: kepala ikan besar di permukaan kanan */}
      <div style={{opacity: lin(f, D * 0.70, D * 0.80, 0, 1)}}>
        <PreyFish x={620} y={400} w={430} flip />
      </div>
      {/* mangsa tersembunyi di tanaman kanan bawah */}
      <PreyFish x={690} y={1060} w={330} flip shake={shake} stiff={freeze} />
      {freeze > 0.4 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: freeze}}>
          <g stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round">
            <path d="M850 980 L850 1060 M812 1000 L888 1040 M888 1000 L812 1040" />
          </g>
        </svg>
      )}
      <div style={{position: 'absolute', left: 0, top: 0,
        transform: `translate(${eelX + Math.sin(f / 24) * 16}px, ${eelY}px) rotate(${eelRot}deg) scaleX(${Math.cos(leap * Math.PI * 0.88)})`, transformOrigin: '420px 1010px'}}>
        <ElectricEelAsset x={40} y={880} w={760} spark={leap > 0.82 ? 1 : pulse * 0.8} wave={f / 8} />
      </div>
      <Chip f={f} at={D * 0.10} x={540} y={600} text="MERASAKAN LINGKUNGAN" bg={TEAL} color={CREAM} size={42} />
      <Chip f={f} at={D * 0.34} x={540} y={1260} text="2–3 DENYUT KUAT: MANGSA BERKEDUT" bg={AMBER} size={40} />
      <Chip f={f} at={D * 0.56} x={540} y={1392} text="RENTETAN RAPAT: MEMBEKU SESAAT" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.84} x={540} y={1524} text="DAGU KE ANCAMAN = ARUS LEBIH BANYAK" size={36} />
      <KejapAt x={-120} y={1560} w={300} mood="skeptis" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 860 vs 220 pagar arus+durasi, denyut 2ms vs aliran terus
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const grow = lin(f, D * 0.06, D * 0.30, 0, 1);
  const spikeX = 150 + ((f * 7) % 780);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={60} text="HAMPIR 4× LISTRIK RUMAH" size={66} />
      {/* bar tegangan */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={170} y={860 - 560 * grow} width={240} height={560 * grow} rx={30} fill={AMBER} />
        <rect x={640} y={860 - 560 * (220 / 860) * grow} width={240} height={560 * (220 / 860) * grow} rx={30} fill={TEAL} />
        <line x1={90} y1={860} x2={990} y2={860} stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
        {/* percikan kecil di puncak bar 860 */}
        <path d="M290 250 L262 206 L300 220 L282 172" fill="none" stroke="#FFC93C" strokeWidth={12} strokeLinecap="round"
          opacity={grow * (0.6 + 0.4 * Math.sin(f / 3))} />
      </svg>
      <div style={{position: 'absolute', left: 110, top: 196, width: 360, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 92, color: RED, opacity: grow}}>860</div>
      <div style={{position: 'absolute', left: 110, top: 886, width: 360, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 40, color: GREEN}}>BELUT LISTRIK</div>
      <div style={{position: 'absolute', left: 580, top: 560, width: 360, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 92, color: TEAL, opacity: grow}}>220</div>
      <div style={{position: 'absolute', left: 580, top: 886, width: 360, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 40, color: GREEN}}>LISTRIK RUMAH</div>
      <Chip f={f} at={D * 0.34} x={540} y={1010} text="BAHAYA = ARUS + LAMA KONTAK" bg={RED} color={CREAM} size={44} />
      {/* garis waktu denyut 2ms vs aliran terus */}
      <div style={{position: 'absolute', left: 70, top: 1140, width: 940, background: CREAM, borderRadius: 40,
        padding: '34px 44px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)', opacity: lin(f, D * 0.48, D * 0.58, 0, 1)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN}}>
          <span>DENYUT BELUT</span><span style={{color: RED}}>±2 MILIDETIK</span>
        </div>
        <svg width={852} height={110} style={{display: 'block', marginTop: 10}}>
          <line x1={10} y1={88} x2={842} y2={88} stroke="#D8CFAE" strokeWidth={8} strokeLinecap="round" />
          {[90, 300, 510, 720].map((x, i) => (
            <path key={i} d={`M${x} 88 L${x + 16} 14 L${x + 32} 88`} fill="none" stroke={AMBER} strokeWidth={13} strokeLinecap="round" />
          ))}
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 34, color: SAGE_D}}>bisa berulang ratusan kali per detik</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: GREEN, marginTop: 26}}>
          <span>LISTRIK RUMAH</span><span style={{color: TEAL}}>MENGALIR TERUS</span>
        </div>
        <svg width={852} height={70} style={{display: 'block', marginTop: 10}}>
          <path d={`M10 38 C140 2 270 74 410 38 C550 2 680 74 842 38`} fill="none" stroke={TEAL} strokeWidth={13} strokeLinecap="round" />
          <circle cx={spikeX - 80} cy={38} r={15} fill={TEAL} />
        </svg>
      </div>
      <Chip f={f} at={D * 0.86} x={430} y={1706} text="MENYAKITKAN · BISA MEMICU SPASME" bg={AMBER} size={38} />
      <KejapAt x={846} y={1640} w={280} mood="mikir" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 bookend: ribuan elektrosit -> 860 satu spesimen, bukan belut sejati + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const spark = Math.max(0, 0.55 + 0.45 * Math.sin(f / 3.4));
  return (
    <AbsoluteFill style={{background: WATER}}>
      <ClearWater f={f} bedY={1660} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={64} text="RIBUAN ELEKTROSIT" size={72} />
      <Chip f={f} at={D * 0.14} x={540} y={196} text="DALAM TIAP DERETAN, BEKERJA BERSAMA" bg={TEAL} color={CREAM} size={38} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 24) * 22}px, ${Math.sin(f / 18) * 14}px)`}}>
        <ElectricEelAsset x={62} y={430} w={956} organ={1} spark={spark} wave={f / 9} />
      </div>
      <div style={{position: 'absolute', left: 40, top: 830, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 150, color: RED, opacity: lin(f, D * 0.40, D * 0.54, 0, 1),
        transform: `scale(${0.7 + spr(f, D * 0.40, 10, 170) * 0.3})`, textShadow: '0 4px 0 rgba(255,246,222,0.9)'}}>
        860 VOLT
      </div>
      <Chip f={f} at={D * 0.56} x={470} y={1060} text="PADA SATU SPESIMEN" bg={AMBER} size={46} />
      <Chip f={f} at={D * 0.72} x={470} y={1192} text="DARI IKAN YANG BUKAN BELUT SEJATI" bg={RED} color={CREAM} size={40} />
      <KejapAt x={812} y={1300} w={310} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1706, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.68, D * 0.82, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: de Santana dkk. 2019 (Nature Communications) · Catania 2014/2016 · Smithsonian
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.10), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.58), file: 'sfx/tick.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.44), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.34), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.86), file: 'sfx/ding.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.30), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.44), file: 'sfx/ding.wav', vol: 0.95},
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
