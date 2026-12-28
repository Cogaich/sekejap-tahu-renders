import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, HornedLizardAsset, KitFoxAsset, RoadrunnerAsset, TrapJawAntAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const RED = '#B03A2E', TEAL = '#2E8C83', SAND = '#E8C88F', SAND_D = '#C9A15E', ROCK = '#A97E50';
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

// gurun terang: langit beige, matahari, mesa, kaktus, pasir
const Desert: React.FC<{f: number; groundY?: number}> = ({f, groundY = 1380}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="ds" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FDEBC0" />
        <stop offset="0.55" stopColor="#F6DCA6" />
        <stop offset="1" stopColor="#EBC98E" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#ds)" />
    <circle cx={902} cy={238} r={96} fill="#F7C948" opacity={0.95} />
    <circle cx={902} cy={238} r={128} fill="#F7C948" opacity={0.28} />
    <path d={`M-40 ${groundY - 330} L240 ${groundY - 330} L300 ${groundY - 210} L-40 ${groundY - 210} Z`} fill="#D9A05E" opacity={0.8} />
    <path d={`M700 ${groundY - 400} L1080 ${groundY - 400} L1080 ${groundY - 220} L770 ${groundY - 220} Z`} fill="#CE9250" opacity={0.75} />
    <path d={`M700 ${groundY - 400} L1080 ${groundY - 400} L1080 ${groundY - 356} L716 ${groundY - 356} Z`} fill="#E0AC68" opacity={0.9} />
    {/* kaktus saguaro */}
    <g fill="#5E9263">
      <rect x={92} y={groundY - 430} width={56} height={430} rx={28} />
      <rect x={36} y={groundY - 330} width={40} height={150} rx={20} />
      <rect x={36} y={groundY - 220} width={84} height={40} rx={20} />
      <rect x={164} y={groundY - 370} width={40} height={170} rx={20} />
      <rect x={124} y={groundY - 240} width={80} height={40} rx={20} />
    </g>
    <g fill="#4E7D55" opacity={0.9}>
      <rect x={972} y={groundY - 300} width={44} height={300} rx={22} />
      <rect x={922} y={groundY - 210} width={34} height={110} rx={17} />
      <rect x={922} y={groundY - 138} width={72} height={34} rx={17} />
    </g>
    <path d={`M0 ${groundY} C260 ${groundY - 40} 560 ${groundY + 26} 820 ${groundY - 22} C950 ${groundY - 42} 1030 ${groundY - 12} 1080 ${groundY} L1080 1920 L0 1920 Z`} fill={SAND} />
    <path d={`M0 ${groundY + 170} C320 ${groundY + 120} 720 ${groundY + 196} 1080 ${groundY + 140} L1080 1920 L0 1920 Z`} fill={SAND_D} opacity={0.8} />
    {[[220, 110], [560, 190], [860, 120], [380, 320], [760, 330]].map(([x, dy], i) => (
      <ellipse key={i} cx={x} cy={groundY + dy} rx={92} ry={30} fill={ROCK} opacity={0.85} />
    ))}
    {[180, 480, 900].map((x, i) => (
      <path key={i} d={`M${x} ${groundY + 70} C${x - 26 + Math.sin(f / 16 + i) * 10} ${groundY - 30} ${x + 4} ${groundY - 90} ${x - 14 + Math.sin(f / 13 + i) * 14} ${groundY - 150} M${x + 26} ${groundY + 74} C${x + 44} ${groundY - 10} ${x + 62} ${groundY - 60} ${x + 54 + Math.sin(f / 15 + i) * 12} ${groundY - 118}`}
        fill="none" stroke="#A98A4E" strokeWidth={11} strokeLinecap="round" opacity={0.9} />
    ))}
  </svg>
);

// penggaris 1,5 meter di bawah semburan
const Ruler15: React.FC<{x: number; y: number; w: number; p: number}> = ({x, y, w, p}) => (
  <svg width={w + 80} height={150} viewBox={`0 0 ${w + 80} 150`} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={10} y={58} width={w * p} height={34} rx={10} fill={CREAM} stroke={GREEN} strokeWidth={6} />
    {[0, 0.5, 1.0, 1.5].map((v) => {
      const xx = 10 + (v / 1.5) * w;
      return (
        <g key={v} opacity={p >= v / 1.5 - 0.02 ? 1 : 0.25}>
          <line x1={xx} y1={44} x2={xx} y2={106} stroke={v === 1.5 ? RED : GREEN} strokeWidth={v === 1.5 ? 10 : 6} strokeLinecap="round" />
          <text x={xx} y={142} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={v === 1.5 ? 44 : 32}
            fill={v === 1.5 ? RED : GREEN}>{v === 1.5 ? '1,5 m' : String(v).replace('.', ',')}</text>
        </g>
      );
    })}
  </svg>
);

// S1 hook: kadal + semburan merah + penggaris 1,5 m (frame 0 objek)
const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const ruler = lin(f, D * 0.04, D * 0.30, 0, 1);
  const spray = 0.45 + 0.55 * Math.abs(Math.sin(f / 10));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Desert f={f} groundY={1420} />
      <Title f={f} at={-10} y={56} text="DARAH DARI MATA?!" size={104} />
      <Chip f={f} at={D * 0.16} x={540} y={336} text="LAPORAN TERJAUH" bg={RED} color={CREAM} size={44} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 24) * 10}px, 0)`}}>
        <HornedLizardAsset x={30} y={600} w={640} spray={spray} legPhase={f / 9} />
      </div>
      <Ruler15 x={520} y={806} w={470} p={ruler} />
      <Chip f={f} at={D * 0.44} x={420} y={1106} text="ALIRAN DARAH TERARAH" bg={AMBER} size={46} />
      <Chip f={f} at={D * 0.70} x={450} y={1238} text="DARI SUDUT MATA KADAL BERTANDUK" size={38} />
      <KejapAt x={792} y={1500} w={290} mood="takjub" from={cues.absStarts[0]} />
    </AbsoluteFill>
  );
};

// S2 kamu rubah kit: menyerang, kena semburan, geleng kepala, belajar menghindar
const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const approach = lin(f, D * 0.04, D * 0.34, 0, 1);
  const sprayOn = lin(f, D * 0.46, D * 0.56, 0, 1);
  const retreat = lin(f, D * 0.78, D * 0.98, 0, 1);
  const shake = sprayOn > 0 && retreat < 1 ? Math.sin(f * 1.9) * 13 * sprayOn * (1 - retreat) : 0;
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Desert f={f} groundY={1400} />
      <Title f={f} at={8} y={56} text="KAMU RUBAH KIT YANG MENYERANG" size={56} />
      <Chip f={f} at={D * 0.14} x={450} y={236} text="KADAL BERTANDUK TEXAS" bg={TEAL} color={CREAM} size={42} />
      {/* rubah mendekat dari kanan, mundur setelah kena */}
      <KitFoxAsset x={560 - approach * 150 + retreat * 210} y={640} w={600} headShake={shake} legPhase={f / 6} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 26) * 8}px, 0)`}}>
        <HornedLizardAsset x={16} y={880} w={540} spray={sprayOn * (0.5 + 0.5 * Math.abs(Math.sin(f / 9)))} legPhase={f / 11} />
      </div>
      <Chip f={f} at={D * 0.28} x={420} y={1246} text="KAMUFLASE + DURI TIDAK CUKUP" size={38} />
      <Chip f={f} at={D * 0.58} x={450} y={1378} text="SEMBURAN MERAH — KEPALA MENGGELENG" bg={RED} color={CREAM} size={36} />
      <Chip f={f} at={D * 0.84} x={430} y={1510} text="LALU KAMU BELAJAR MENGHINDARINYA" bg={AMBER} size={38} />
      <KejapAt x={806} y={1560} w={272} mood="takjub" from={cues.absStarts[1]} />
    </AbsoluteFill>
  );
};

// S3 tidak merata: 8 spesies + diagram sinus mata
const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const press = lin(f, D * 0.48, D * 0.72, 0, 1);
  const burst = lin(f, D * 0.72, D * 0.88, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <WaveWash f={f} />
      <Title f={f} at={8} y={56} text="KEMAMPUANNYA TIDAK MERATA" size={60} />
      <div style={{position: 'absolute', left: 50, top: 210, width: 980, height: 300, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 30, width: 980, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 44, color: GREEN}}>SEDIKITNYA 8 SPESIES <span style={{color: TEAL}}>PHRYNOSOMA</span></div>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} style={{position: 'absolute', left: 36 + i * 116, top: 118, opacity: lin(f, D * 0.08 + i * 7, D * 0.08 + i * 7 + 14, 0, 1)}}>
            <HornedLizardAsset x={0} y={0} w={150} spray={i === 2 ? burst : 0} />
          </div>
        ))}
        <div style={{position: 'absolute', left: 0, top: 238, width: 980, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 36, color: SAGE_D}}>TERMASUK KADAL TEXAS</div>
      </div>
      {/* potongan mata: sinus + tekanan + pembuluh pecah */}
      <div style={{position: 'absolute', left: 50, top: 560, width: 980, height: 620, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={620} style={{position: 'absolute', left: 0, top: 0}}>
          <ellipse cx={430} cy={310} rx={300} ry={238} fill="#F3E2C2" />
          <ellipse cx={430} cy={310} rx={238} ry={182} fill="#F9E8D8" stroke={SAND_D} strokeWidth={9} />
          {/* sinus sekitar mata membengkak karena tekanan */}
          <ellipse cx={430} cy={310} rx={196 + press * 26} ry={146 + press * 20} fill="#E8A0A0" opacity={0.55 + press * 0.4} />
          <circle cx={430} cy={310} r={104} fill="#FFF6DE" stroke={GREEN} strokeWidth={8} />
          <circle cx={430} cy={310} r={52} fill="#6E5136" />
          <circle cx={430} cy={310} r={26} fill="#241A0E" />
          <circle cx={448} cy={292} r={10} fill="#FFF6DE" />
          {/* aliran balik dibatasi */}
          <g opacity={lin(f, D * 0.40, D * 0.52, 0, 1)}>
            <path d="M150 130 L300 216" stroke={TEAL} strokeWidth={17} strokeLinecap="round" />
            <path d="M252 128 L310 222 L224 210 Z" fill={TEAL} />
            <path d="M196 96 L262 162 M262 96 L196 162" stroke={RED} strokeWidth={15} strokeLinecap="round" />
          </g>
          {/* panah tekanan */}
          {press > 0 && [[238, 150], [620, 150], [238, 470], [620, 470]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} L${430 + (x - 430) * 0.62} ${310 + (y - 310) * 0.62}`}
              stroke={RED} strokeWidth={15} strokeLinecap="round" opacity={press} />
          ))}
          {/* pembuluh pecah + semburan keluar sudut mata */}
          {burst > 0 && (
            <g opacity={burst}>
              <path d="M660 268 C780 236 880 240 962 282" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" />
              {[[748, 244, 13], [832, 244, 16], [910, 264, 14]].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill={RED} opacity={0.92} />
              ))}
              <path d="M628 252 L668 282 L632 306" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
            </g>
          )}
          <text x={430} y={584} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={40} fill={GREEN}>SINUS SEKITAR MATA</text>
        </svg>
      </div>
      <Chip f={f} at={D * 0.42} x={500} y={1256} text="ALIRAN BALIK DARI KEPALA DIBATASI" bg={TEAL} color={CREAM} size={38} />
      <Chip f={f} at={D * 0.62} x={500} y={1388} text="TEKANAN NAIK DI SINUS SEKITAR MATA" bg={AMBER} size={38} />
      <Chip f={f} at={D * 0.82} x={500} y={1520} text="PEMBULUH PECAH — DARAH MENYEMBUR" bg={RED} color={CREAM} size={38} />
      <KejapAt x={812} y={1560} w={272} mood="mikir" from={cues.absStarts[2]} />
    </AbsoluteFill>
  );
};

// S4 data uji: anjing 70-100% rentang laporan, rubah kit 5 dari 6
const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.30, D * 0.58, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={56} text="RESPONS TERCATAT JELAS" size={64} />
      <Chip f={f} at={D * 0.08} x={540} y={196} text="MENGHADAPI ANJING DAN RUBAH KIT" bg={TEAL} color={CREAM} size={40} />
      <div style={{position: 'absolute', left: 60, top: 330, width: 960, background: CREAM, borderRadius: 44,
        padding: '40px 48px 34px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.35}}>
          UJI ANJING — KADAL TEXAS MENYEMBUR
        </div>
        <svg width={864} height={196} style={{marginTop: 34, overflow: 'visible'}}>
          <rect x={8} y={34} width={848} height={58} rx={29} fill="#EFE3C8" />
          <rect x={8 + 848 * 0.70} y={34} width={848 * 0.30 * bar} height={58} rx={29} fill={RED} />
          {[0, 25, 50, 75, 100].map((v) => {
            const x = 8 + (v / 100) * 848;
            return (
              <g key={v}>
                <line x1={x} y1={24} x2={x} y2={104} stroke={GREEN} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
                <text x={x} y={150} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={34} fill={SAGE_D}>{v}%</text>
              </g>
            );
          })}
          <text x={8 + 848 * 0.70} y={22} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={44} fill={RED}
            opacity={lin(f, D * 0.34, D * 0.44, 0, 1)}>70%</text>
          <text x={824} y={22} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={44} fill={RED}
            opacity={lin(f, D * 0.50, D * 0.60, 0, 1)}>100%</text>
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 38, color: RED, textAlign: 'center',
          opacity: lin(f, D * 0.56, D * 0.66, 0, 1)}}>
          RENTANG LAPORAN — BUKAN JANJI SETIAP PERTEMUAN
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 930, width: 960, background: CREAM, borderRadius: 44,
        padding: '40px 48px 30px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)',
        opacity: lin(f, D * 0.66, D * 0.76, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.35}}>
          RUBAH KIT MENGGELENGKAN KEPALA
        </div>
        <div style={{position: 'relative', height: 190, marginTop: 18}}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{position: 'absolute', left: i * 146, top: 34, opacity: lin(f, D * 0.70 + i * 6, D * 0.70 + i * 6 + 14, 0, 1)}}>
              <KitFoxAsset x={0} y={0} w={150} headShake={i < 5 ? Math.sin(f * 1.7 + i) * 10 : 0} />
              {i < 5 ? (
                <svg width={150} height={60} style={{position: 'absolute', left: 0, top: -44}}>
                  <path d="M24 44 C52 12 98 12 126 44" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray="22 16" />
                </svg>
              ) : (
                <div style={{position: 'absolute', left: 0, top: -52, width: 150, textAlign: 'center', fontFamily: 'Pop',
                  fontWeight: 900, fontSize: 34, color: SAGE_D}}>—</div>
              )}
            </div>
          ))}
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 54, color: RED, textAlign: 'center'}}>
          5 DARI 6 PERCOBAAN
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: SAGE_D, textAlign: 'center', marginTop: 6}}>
          SAAT KADALNYA MENYEMBUR
        </div>
      </div>
      <KejapAt x={812} y={1560} w={272} mood="mikir" from={cues.absStarts[3]} />
    </AbsoluteFill>
  );
};

// S5 senyawa di darah, diduga dari semut pemanen; roadrunner tidak memicu
const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const flow = (f * 3.2) % 180;
  const rr = lin(f, D * 0.66, D * 0.84, 0, 1);
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Title f={f} at={8} y={52} text="SENYAWANYA SUDAH BEREDAR DI DARAH" size={54} />
      {/* pembuluh darah dengan senyawa aktif mengalir */}
      <div style={{position: 'absolute', left: 50, top: 250, width: 980, height: 360, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden'}}>
        <svg width={980} height={360} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M-20 120 C240 60 520 180 1000 100 L1000 250 C520 330 240 210 -20 270 Z" fill="#C0392B" />
          <path d="M-20 150 C240 96 520 204 1000 130 L1000 220 C520 292 240 190 -20 240 Z" fill="#D35450" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const cx = ((i * 180 + flow) % 1080) - 50;
            const cy = 186 + Math.sin((cx / 980) * Math.PI * 1.6) * 34;
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r={27} fill="#F7C948" stroke={AMBER} strokeWidth={6} />
                <circle cx={cx + 62} cy={cy + 30} r={17} fill="#F2A03D" opacity={0.95} />
              </g>
            );
          })}
          <text x={490} y={66} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={42} fill={GREEN}>SENYAWA AKTIF DI DARAH</text>
          <text x={490} y={330} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={38} fill={RED}>BUKAN DITAMBAHKAN KELENJAR MATA</text>
        </svg>
      </div>
      {/* semut pemanen Pogonomyrmex */}
      <div style={{position: 'absolute', left: 60, top: 680, width: 560, height: 430, background: CREAM, borderRadius: 44,
        boxShadow: '0 18px 44px rgba(31,42,36,0.22)', overflow: 'hidden', opacity: lin(f, D * 0.34, D * 0.46, 0, 1)}}>
        <TrapJawAntAsset x={56} y={96} w={450} jaw={0.12} legPhase={f / 7} />
        <div style={{position: 'absolute', left: 0, top: 26, width: 560, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 40, color: GREEN}}>SEMUT PEMANEN</div>
        <div style={{position: 'absolute', left: 0, top: 362, width: 560, textAlign: 'center', fontFamily: 'Pop',
          fontWeight: 900, fontSize: 38, color: TEAL}}>POGONOMYRMEX</div>
      </div>
      <Chip f={f} at={D * 0.50} x={880} y={756} text="DIDUGA" bg={AMBER} size={48} />
      <Chip f={f} at={D * 0.56} x={860} y={876} text="TERKAIT" size={42} />
      <Chip f={f} at={D * 0.62} x={860} y={996} text="MAKANANNYA" size={42} />
      {/* roadrunner: semburan tidak muncul dalam pengamatan */}
      <div style={{opacity: rr, position: 'absolute', left: 0, top: 1120, width: W, height: 800, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -1120}}>
          <Desert f={f} groundY={1560} />
        </div>
      </div>
      <div style={{opacity: rr}}>
        <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${(1 - rr) * 320}px, 0)`}}>
          <RoadrunnerAsset x={520} y={1160} w={500} legPhase={f / 5} />
        </div>
        <HornedLizardAsset x={36} y={1300} w={440} spray={0} legPhase={f / 12} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M430 1408 C520 1380 600 1384 680 1418" fill="none" stroke={SAGE_D} strokeWidth={12}
            strokeLinecap="round" strokeDasharray="30 26" opacity={0.8} />
          <path d="M528 1360 L588 1420 M588 1360 L528 1420" stroke={RED} strokeWidth={17} strokeLinecap="round" />
        </svg>
      </div>
      <Chip f={f} at={D * 0.80} x={540} y={1180} text="ROADRUNNER: TIDAK MUNCUL DALAM PENGAMATAN" bg={TEAL} color={CREAM} size={32} />
      <KejapAt x={812} y={1560} w={272} mood="skeptis" from={cues.absStarts[4]} />
    </AbsoluteFill>
  );
};

// S6 harga kumulatif 7 hari + bookend 1,5 m darah bukan cairan kelenjar + Sumber
const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: D} = useVideoConfig();
  const bar = lin(f, D * 0.26, D * 0.52, 0, 1);
  const ruler = lin(f, D * 0.62, D * 0.84, 0, 1);
  const spray = 0.4 + 0.6 * Math.abs(Math.sin(f / 9));
  return (
    <AbsoluteFill style={{background: BEIGE}}>
      <Desert f={f} groundY={1620} />
      <WaveWash f={f} />
      <Title f={f} at={6} y={52} text="HARGANNYA BISA BESAR" size={66} />
      <Chip f={f} at={D * 0.08} x={540} y={176} text="SEMBURANNYA DAPAT BERULANG" bg={AMBER} size={40} />
      <div style={{position: 'absolute', left: 60, top: 300, width: 960, background: CREAM, borderRadius: 44,
        padding: '38px 48px 30px', boxShadow: '0 18px 44px rgba(31,42,36,0.22)'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 42, color: GREEN, lineHeight: 1.35}}>
          MASSA HILANG KUMULATIF — RANGKAIAN UJI 7 HARI
        </div>
        <svg width={864} height={300} style={{marginTop: 22}}>
          <text x={0} y={52} fontFamily="Pop" fontWeight={900} fontSize={40} fill={SAGE_D}>RATA-RATA</text>
          <rect x={300} y={12} width={564} height={56} rx={28} fill="#EFE3C8" />
          <rect x={300} y={12} width={564 * (2 / 7) * bar} height={56} rx={28} fill={TEAL} />
          <text x={300 + 564 * (2 / 7) + 22} y={56} fontFamily="Pop" fontWeight={900} fontSize={48} fill={TEAL}
            opacity={lin(f, D * 0.34, D * 0.44, 0, 1)}>±2%</text>
          <text x={0} y={172} fontFamily="Pop" fontWeight={900} fontSize={40} fill={SAGE_D}>TERTINGGI</text>
          <rect x={300} y={132} width={564} height={56} rx={28} fill="#EFE3C8" />
          <rect x={300} y={132} width={564 * bar} height={56} rx={28} fill={RED} />
          <text x={300} y={248} fontFamily="Pop" fontWeight={900} fontSize={42} fill={RED}
            opacity={lin(f, D * 0.46, D * 0.56, 0, 1)}>HAMPIR 7% MASSA TUBUH</text>
        </svg>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: RED, textAlign: 'center'}}>
          KUMULATIF — BUKAN PER SEMBURAN
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${Math.sin(f / 24) * 10}px, 0)`}}>
        <HornedLizardAsset x={30} y={1000} w={600} spray={spray} legPhase={f / 10} />
      </div>
      <Ruler15 x={500} y={1196} w={480} p={ruler} />
      <Chip f={f} at={D * 0.72} x={430} y={1406} text="BUKAN CAIRAN KELENJAR KHUSUS" bg={RED} color={CREAM} size={40} />
      <Chip f={f} at={D * 0.86} x={440} y={1538} text="DARAH PEMBAWA SENYAWA AKTIF" bg={AMBER} size={40} />
      <KejapAt x={812} y={1420} w={272} mood="senang" from={cues.absStarts[5]} />
      <div style={{position: 'absolute', left: 60, top: 1706, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, D * 0.68, D * 0.82, 0, 1), lineHeight: 1.45,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Sherbrooke &amp; Middendorf 2001/2004 (Copeia) · Sherbrooke &amp; Kimball
      </div>
    </AbsoluteFill>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[0] + cues.scenes[0] * 0.24), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[1], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[1] + cues.scenes[1] * 0.52), file: 'sfx/pop-big.wav', vol: 0.95},
  {at: cues.absStarts[2], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[2] + cues.scenes[2] * 0.78), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[3], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.44), file: 'sfx/tick.wav', vol: 0.95},
  {at: Math.round(cues.absStarts[3] + cues.scenes[3] * 0.80), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[4], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[4] + cues.scenes[4] * 0.40), file: 'sfx/pop.wav', vol: 0.95},
  {at: cues.absStarts[5], file: 'sfx/whoosh.wav', vol: 0.9},
  {at: Math.round(cues.absStarts[5] + cues.scenes[5] * 0.76), file: 'sfx/ding.wav', vol: 0.95},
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
