import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, NeutronStarAsset, TeaspoonAsset, SunAsset, RedSupergiantAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const SPACE = '#0A1428', SPACE2 = '#16294D', TEAL = '#2E8C83', RED = '#D94F3D', GOLD = '#FFC93C';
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
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = CREAM, size = 52}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

const Stars: React.FC<{seed: string; count?: number}> = ({seed, count = 90}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const sx = random(`${seed}x${i}`) * 1040 + 20;
      const sy = random(`${seed}y${i}`) * 1860 + 20;
      const r = 1.6 + (i % 4) * 1.1;
      return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: r * 2, height: r * 2,
        borderRadius: '50%', background: '#EAF2FF', opacity: 0.35 + (i % 5) * 0.13}} />;
    })}
  </>
);

const SpaceBg: React.FC<{seed: string; children: React.ReactNode}> = ({seed, children}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${SPACE2} 0%, ${SPACE} 72%)`}}>
    <Stars seed={seed} />
    {children}
  </AbsoluteFill>
);

const BeigeBg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={120} cy={240} r={150} fill="#F6DC9E" />
      <circle cx={990} cy={760} r={190} fill="#F6DC9E" />
      <circle cx={140} cy={1500} r={170} fill="#F6DC9E" />
    </svg>
    {children}
  </AbsoluteFill>
);

const Arrow: React.FC<{x: number; y: number; w?: number; color?: string; opacity?: number}> =
({x, y, w = 90, color = AMBER, opacity = 1}) => (
  <svg width={w} height={44} viewBox="0 0 90 44" style={{position: 'absolute', left: x, top: y, opacity}}>
    <path d="M6 22 L66 22 M48 6 L70 22 L48 38" fill="none" stroke={color} strokeWidth={9}
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CitySkyline: React.FC<{x: number; y: number; w: number; color?: string; opacity?: number}> =
({x, y, w, color = '#2C4353', opacity = 1}) => (
  <svg width={w} height={w * 0.34} viewBox="0 0 600 204" style={{position: 'absolute', left: x, top: y, opacity}}>
    <g fill={color}>
      <rect x={0} y={110} width={70} height={94} /><rect x={78} y={70} width={62} height={134} />
      <rect x={148} y={96} width={54} height={108} /><rect x={210} y={40} width={68} height={164} />
      <rect x={238} y={14} width={12} height={30} /><rect x={286} y={86} width={58} height={118} />
      <rect x={352} y={58} width={64} height={146} /><rect x={424} y={100} width={52} height={104} />
      <rect x={484} y={76} width={60} height={128} /><rect x={550} y={116} width={50} height={88} />
    </g>
    <g fill="#FFC93C" opacity={0.85}>
      {[24, 96, 164, 230, 304, 372, 440, 502].map((wx, i) => (
        <rect key={i} x={wx} y={92 + (i % 3) * 34} width={14} height={18} />
      ))}
      {[40, 112, 246, 388, 518].map((wx, i) => (
        <rect key={i} x={wx} y={140 + (i % 2) * 30} width={14} height={18} />
      ))}
    </g>
  </svg>
);

// ---------- SCENE 1: HOOK (159f) ----------
// "Bintang ini lebih masif dari Matahari, tapi lebarnya cuma sekota."
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SpaceBg seed="s1">
      <Title f={f} at={-10} y={96} text="LEBIH MASIF DARI MATAHARI" size={60} />
      <div style={{opacity: 0.95}}>
        <SunAsset x={-260} y={250} d={720} />
      </div>
      <div style={{opacity: lin(f, 30, 46, 0, 1)}}>
        <Chip f={f} at={30} x={300} y={1010} text="MATAHARI" size={38} />
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 12) * 10}px)`}}>
        <NeutronStarAsset x={585} y={330} d={430} spin={f / 16} />
      </div>
      <div style={{opacity: lin(f, 62, 78, 0, 1)}}>
        <Chip f={f} at={62} x={800} y={800} text="BINTANG NEUTRON" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 92, 110, 0, 1)}}>
        <CitySkyline x={585} y={905} w={430} />
        <Chip f={f} at={104} x={800} y={1075} text="LEBARNYA CUMA SEKOTA" bg={RED} color={CREAM} size={38} />
      </div>
      <KejapAt x={95} y={1260} w={440} mood="takjub" from={0} />
      <div style={{opacity: lin(f, 118, 134, 0, 1)}}>
        <Chip f={f} at={118} x={730} y={1360} text="±20 KM" size={52} />
      </div>
    </SpaceBg>
  );
};

// ---------- SCENE 2: LAHIR + RUNTUH + SUPERNOVA (578f, absStart 147) ----------
// Lokal: progenitor 22-191, runtuh <1dtk 216-366, supernova+sisa 387-569.
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const collapse = lin(f, 300, 345, 1, 0.16, Easing.in(Easing.cubic));
  const burst = lin(f, 387, 470, 0, 1, Easing.out(Easing.cubic));
  return (
    <SpaceBg seed="s2">
      <Title f={f} at={8} y={84} text="LAHIR DARI BINTANG MASIF" size={54} />
      <div style={{opacity: lin(f, 40, 58, 0, 1)}}>
        <Chip f={f} at={40} x={540} y={178} text="7–20× MASSA MATAHARI" bg={AMBER} size={40} />
      </div>
      <div style={{transform: `scale(${collapse})`, transformOrigin: '540px 640px',
        opacity: lin(f, 345, 375, 1, 0)}}>
        <RedSupergiantAsset x={190} y={290} d={700} pulse={f / 14} />
      </div>
      <div style={{opacity: lin(f, 216, 234, 0, 1) * lin(f, 345, 370, 1, 0)}}>
        <Chip f={f} at={216} x={540} y={1035} text="KEHABISAN BAHAN BAKAR" size={38} />
      </div>
      {/* supernova burst */}
      <svg width={W} height={900} viewBox="0 0 1080 900" style={{position: 'absolute', left: 0, top: 230, opacity: burst}}>
        {Array.from({length: 16}).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const r1 = 90 + burst * 130, r2 = 150 + burst * 330;
          return <line key={i} x1={540 + Math.cos(a) * r1} y1={410 + Math.sin(a) * r1}
            x2={540 + Math.cos(a) * r2} y2={410 + Math.sin(a) * r2}
            stroke={i % 2 ? GOLD : '#F2A65A'} strokeWidth={13} strokeLinecap="round" opacity={1 - burst * 0.35} />;
        })}
        <circle cx={540} cy={410} r={70 + burst * 190} fill="none" stroke="rgba(255,201,60,0.5)" strokeWidth={10} />
      </svg>
      <div style={{opacity: lin(f, 387, 405, 0, 1)}}>
        <Chip f={f} at={387} x={540} y={1035} text="SUPERNOVA" bg={RED} color={CREAM} size={46} />
      </div>
      <div style={{opacity: lin(f, 455, 480, 0, 1), transform: `translateY(${Math.sin(f / 12) * 9}px)`}}>
        <NeutronStarAsset x={330} y={1130} d={420} spin={f / 14} />
      </div>
      <div style={{opacity: lin(f, 490, 508, 0, 1)}}>
        <Chip f={f} at={490} x={540} y={1585} text="INTI SUPERPADAT ±20 KM" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 300, 318, 0, 1) * lin(f, 380, 405, 1, 0)}}>
        <Chip f={f} at={300} x={540} y={1145} text="RUNTUH < 1 DETIK" bg={RED} color={CREAM} size={42} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="skeptis" from={147} />
    </SpaceBg>
  );
};

// ---------- SCENE 3: PROTON+ELEKTRON + MASSA (535f, absStart 713) ----------
// Lokal: gabung neutron 20-274, massa 1,4-2x 290-448, terpadat 448-525.
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const merge = lin(f, 120, 215, 0, 1);
  const particles = Array.from({length: 8}).map((_, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const sx = 185 + col * 235, sy = 360 + row * 230;
    const tx = 420 + col * 82, ty = 455 + row * 82;
    return {x: sx + (tx - sx) * merge, y: sy + (ty - sy) * merge, proton: i % 2 === 0};
  });
  return (
    <SpaceBg seed="s3">
      <Title f={f} at={8} y={84} text="PROTON + ELEKTRON JADI NEUTRON" size={50} />
      <div style={{opacity: lin(f, 45, 62, 0, 1)}}>
        <Chip f={f} at={45} x={300} y={185} text="PROTON +" bg={RED} color={CREAM} size={36} />
      </div>
      <div style={{opacity: lin(f, 70, 87, 0, 1)}}>
        <Chip f={f} at={70} x={760} y={185} text="ELEKTRON −" size={36} />
      </div>
      <svg width={W} height={760} viewBox="0 0 1080 760" style={{position: 'absolute', left: 0, top: 240}}>
        <circle cx={540} cy={300} r={215} fill="rgba(127,196,201,0.14)" opacity={merge} />
        {particles.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y - 240} r={52} fill={merge > 0.75 ? '#7FC4C9' : p.proton ? RED : GOLD} />
            <text x={p.x} y={p.y - 222} textAnchor="middle" fontFamily="Pop" fontWeight={900}
              fontSize={44} fill={GREEN}>{merge > 0.75 ? 'n' : p.proton ? '+' : '−'}</text>
          </g>
        ))}
      </svg>
      <div style={{opacity: lin(f, 225, 243, 0, 1)}}>
        <Chip f={f} at={225} x={540} y={1010} text="MAKANYA: BINTANG NEUTRON" bg={AMBER} size={40} />
      </div>
      {/* massa bar */}
      <div style={{position: 'absolute', left: 110, top: 1150, width: 860, opacity: lin(f, 300, 318, 0, 1)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: CREAM}}>MASSA: 1,4× MATAHARI</div>
        <div style={{marginTop: 12, height: 52, borderRadius: 999, background: 'rgba(255,246,222,0.16)'}}>
          <div style={{height: '100%', borderRadius: 999, background: GOLD,
            width: `${lin(f, 315, 420, 0, 70)}%`}} />
        </div>
        <div style={{marginTop: 16, fontFamily: 'Pop', fontWeight: 900, fontSize: 36, color: CREAM}}>BISA MENDEKATI 2×</div>
        <div style={{marginTop: 12, height: 52, borderRadius: 999, background: 'rgba(255,246,222,0.16)'}}>
          <div style={{height: '100%', borderRadius: 999, background: TEAL,
            width: `${lin(f, 370, 470, 0, 100)}%`}} />
        </div>
      </div>
      <div style={{opacity: lin(f, 455, 473, 0, 1)}}>
        <Chip f={f} at={455} x={540} y={1565} text="TERPADAT YANG DIKETAHUI SAINS" bg={AMBER} size={38} />
      </div>
      <KejapAt x={800} y={1640} w={255} mood="mikir" from={713} />
    </SpaceBg>
  );
};

// ---------- SCENE 4: SESENDOK + NICER (547f, absStart 1236) ----------
// Lokal: sesendok perkiraan 22-101, lapisan/inti 131-333, NICER 345-533.
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <BeigeBg>
      <Title f={f} at={8} y={88} text="SESENDOK TEH: ±1 MILIAR TON" color={GREEN} size={56} />
      <div style={{opacity: lin(f, 30, 48, 0, 1), transform: `translateY(${Math.sin(f / 13) * 8}px)`}}>
        <TeaspoonAsset x={170} y={330} w={740} />
      </div>
      <div style={{opacity: lin(f, 62, 80, 0, 1)}}>
        <Chip f={f} at={62} x={540} y={640} text="PERKIRAAN KEPADATAN RATA-RATA" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 105, 123, 0, 1)}}>
        <Chip f={f} at={105} x={540} y={740} text="BUKAN MENYENDOK BENERAN" size={36} />
      </div>
      {/* cross-section lapisan */}
      <div style={{opacity: lin(f, 160, 180, 0, 1)}}>
        <svg width={520} height={520} viewBox="0 0 520 520" style={{position: 'absolute', left: 70, top: 850}}>
          <circle cx={260} cy={260} r={240} fill="#BFE3E8" />
          <circle cx={260} cy={260} r={185} fill="#7FC4C9" />
          <circle cx={260} cy={260} r={125} fill="#2E8C83" />
          <circle cx={260} cy={260} r={62} fill="#1F2A24" />
          <circle cx={260} cy={260} r={62} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="8 10" />
        </svg>
        <Chip f={f} at={185} x={330} y={1405} text="MAKIN DALAM, MAKIN PADAT" size={34} />
      </div>
      <div style={{opacity: lin(f, 270, 288, 0, 1)}}>
        <Chip f={f} at={270} x={815} y={985} text="INTI TERDALAM: ?" bg={RED} color={CREAM} size={38} />
      </div>
      <div style={{opacity: lin(f, 310, 328, 0, 1)}}>
        <Chip f={f} at={310} x={790} y={1090} text="BELUM SEPENUHNYA DIPAHAMI" size={29} />
      </div>
      {/* NICER / ISS */}
      <div style={{opacity: lin(f, 380, 400, 0, 1)}}>
        <svg width={430} height={240} viewBox="0 0 430 240" style={{position: 'absolute', left: 600, top: 1220}}>
          <g fill="#3D5A6B">
            <rect x={20} y={70} width={120} height={90} rx={8} /><rect x={290} y={70} width={120} height={90} rx={8} />
          </g>
          <g stroke="#7FC4C9" strokeWidth={5}>
            {[45, 75, 105].map((lx) => <line key={lx} x1={lx} y1={70} x2={lx} y2={160} />)}
            {[315, 345, 375].map((lx) => <line key={lx} x1={lx} y1={70} x2={lx} y2={160} />)}
          </g>
          <rect x={140} y={102} width={150} height={26} fill="#9DB4A6" />
          <rect x={185} y={78} width={60} height={74} rx={12} fill="#FFF6DE" stroke="#1F2A24" strokeWidth={5} />
          <circle cx={215} cy={115} r={17} fill={AMBER} />
          <path d="M215 152 L180 232 M215 152 L250 232" stroke={AMBER} strokeWidth={6} strokeLinecap="round" strokeDasharray="3 12" />
        </svg>
        <Chip f={f} at={405} x={790} y={1505} text="NICER NASA · SINAR-X PERMUKAAN" bg={AMBER} size={28} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="skeptis" from={1236} />
    </BeigeBg>
  );
};

// ---------- SCENE 5: PUTARAN + PULSAR (757f, absStart 1771) ----------
// Lokal: penari es 24-166, sumbu miring/berkas 196-518, pulsar 537-743.
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const spinSpeed = lin(f, 60, 200, 0.02, 0.16);
  return (
    <SpaceBg seed="s5">
      <Title f={f} at={8} y={84} text="RUNTUH = PUTARAN MAKIN CEPAT" size={52} />
      <div style={{opacity: lin(f, 55, 73, 0, 1)}}>
        <Chip f={f} at={55} x={540} y={178} text="SEPERTI PENARI ES MENARIK TANGAN" size={36} />
      </div>
      <div style={{transform: `translateY(${Math.sin(f / 14) * 8}px)`}}>
        <NeutronStarAsset x={290} y={420} d={500} spin={f * spinSpeed} beam={lin(f, 230, 300, 0, 1)} />
      </div>
      <div style={{opacity: lin(f, 300, 318, 0, 1)}}>
        <Chip f={f} at={300} x={540} y={1010} text="SUMBU MAGNETNYA MIRING" bg={AMBER} size={38} />
      </div>
      <div style={{opacity: lin(f, 420, 438, 0, 1)}}>
        <Chip f={f} at={420} x={540} y={1110} text="BERKAS RADIASINYA MENYAPU RUANG" size={36} />
      </div>
      {/* denyut teratur */}
      <div style={{opacity: lin(f, 560, 580, 0, 1)}}>
        <svg width={900} height={220} viewBox="0 0 900 220" style={{position: 'absolute', left: 90, top: 1220}}>
          <path d={`M0 160 ${Array.from({length: 6}).map((_, i) => {
            const x0 = i * 150;
            const on = lin(f, 575 + i * 22, 590 + i * 22, 0, 1);
            return `L${x0 + 55} 160 L${x0 + 75} ${160 - 125 * on} L${x0 + 95} 160 L${x0 + 150} 160`;
          }).join(' ')}`} fill="none" stroke={GOLD} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <Chip f={f} at={600} x={540} y={1485} text="DENYUT TERATUR DI TELESKOP" size={36} />
      </div>
      <div style={{opacity: lin(f, 685, 703, 0, 1)}}>
        <Chip f={f} at={685} x={540} y={1595} text="PULSAR · MERCUSUAR KOSMIK" bg={AMBER} size={42} />
      </div>
      <KejapAt x={-45} y={1640} w={255} mood="takjub" from={1771} />
    </SpaceBg>
  );
};

// ---------- SCENE 6: PENUTUP + SUMBER (220f, absStart 2516) ----------
// Lokal: bukan sulap 26-91, inti dimampatkan 102-208.
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <BeigeBg>
      <Title f={f} at={8} y={88} text="SESENDOK TEH ITU BUKAN SULAP" color={GREEN} size={54} />
      <div style={{opacity: lin(f, 35, 53, 0, 1), transform: `translateY(${Math.sin(f / 13) * 8}px)`}}>
        <TeaspoonAsset x={110} y={300} w={560} />
      </div>
      <div style={{opacity: lin(f, 70, 88, 0, 1)}}>
        <NeutronStarAsset x={640} y={250} d={360} spin={f / 14} beam={lin(f, 120, 160, 0, 0.8)} />
      </div>
      <Arrow x={500} y={420} w={110} opacity={lin(f, 95, 112, 0, 1)} />
      <div style={{opacity: lin(f, 115, 133, 0, 1)}}>
        <Chip f={f} at={115} x={540} y={700} text="INTI BINTANG MASIF, DIMAMPATKAN GRAVITASI" size={36} />
      </div>
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <CitySkyline x={240} y={800} w={600} color="#4E6B5B" />
        <Chip f={f} at={160} x={540} y={1035} text="SAMPAI SEKOTA · SISA KOSMIK" bg={AMBER} size={38} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 1150, width: W - 120, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 32, color: SAGE_D, opacity: lin(f, 130, 152, 0, 1), lineHeight: 1.5}}>
        Sumber: NASA NICER · NASA Chandra X-ray Observatory
      </div>
      <KejapAt x={335} y={1280} w={410} mood="senang" from={2516} />
    </BeigeBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 62, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 104, file: 'sfx/pop.wav', vol: 0.95},
  {at: 147, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 187, file: 'sfx/pop.wav', vol: 0.95},
  {at: 447, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 534, file: 'sfx/ding.wav', vol: 0.95},
  {at: 637, file: 'sfx/pop.wav', vol: 0.95},
  {at: 713, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 938, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1013, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1168, file: 'sfx/ding.wav', vol: 0.95},
  {at: 1236, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1298, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1421, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1641, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1771, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2071, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2331, file: 'sfx/tick.wav', vol: 0.9},
  {at: 2456, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2516, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2631, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2676, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2724, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2732, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
