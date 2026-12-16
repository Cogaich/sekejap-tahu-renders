import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {MascotAsset, WombatAsset, CubePoopAsset} from './assets2d';
import {Outro} from './Outro';
import cues from './cues.json';

const W = 1080, H = 1920, FPS = 30;
const GREEN = '#1F2A24', BEIGE = '#FEE5B2', CREAM = '#FFF6DE', AMBER = '#DE920C', SAGE_D = '#4E6B5B';
const LEAF = '#5E8C61', LEAF2 = '#3E6B4F', RED = '#C65B3F', GOLD = '#FFC93C', TEAL = '#2E8C83', BROWN = '#8A6B45';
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
({f, at, x, y, text, bg = CREAM, color = GREEN, size = 36}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${spr(f, at, 10, 190)})`,
    background: bg, color, fontFamily: 'Pop', fontWeight: 900, fontSize: size, letterSpacing: 1,
    padding: '14px 30px', borderRadius: 999, boxShadow: '0 10px 26px rgba(31,42,36,0.25)', whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{f: number; at: number; y: number; text: string; color?: string; size?: number}> =
({f, at, y, text, color = GREEN, size = 58}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: W - 80, textAlign: 'center', fontFamily: 'Pop',
    fontWeight: 900, fontSize: size, color, opacity: lin(f, at, at + 15, 0, 1), lineHeight: 1.15}}>{text}</div>
);

// Australia terang: beige, matahari, eukaliptus, tanah kemerahan
const GumTree: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = LEAF2}) => (
  <svg width={320 * s} height={620 * s} viewBox="0 0 320 620" style={{position: 'absolute', left: x, top: y}}>
    <path d="M150 620 C154 470 156 340 150 220 C176 330 182 470 188 620 Z" fill="#D9C6A8" />
    <path d="M158 300 C110 250 70 235 30 245 M162 270 C215 215 260 200 300 212 M160 230 C150 170 130 130 100 105 M164 225 C185 165 215 128 248 108" fill="none" stroke="#C4AC86" strokeWidth={17} strokeLinecap="round" />
    <g fill={c}>
      <ellipse cx={52} cy={225} rx={78} ry={42} transform="rotate(-16 52 225)" />
      <ellipse cx={272} cy={192} rx={82} ry={44} transform="rotate(14 272 192)" />
      <ellipse cx={108} cy={105} rx={72} ry={46} transform="rotate(-24 108 105)" />
      <ellipse cx={238} cy={92} rx={76} ry={48} transform="rotate(20 238 92)" />
      <ellipse cx={168} cy={150} rx={86} ry={52} />
    </g>
    <g fill={LEAF} opacity={0.8}>
      <ellipse cx={90} cy={180} rx={52} ry={30} transform="rotate(-18 90 180)" />
      <ellipse cx={245} cy={150} rx={54} ry={31} transform="rotate(16 245 150)" />
    </g>
  </svg>
);

const AusBg: React.FC<{seed: string; children: React.ReactNode}> = ({seed, children}) => (
  <AbsoluteFill style={{background: BEIGE}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={892} cy={218} r={118} fill="#F6C86B" />
      <circle cx={892} cy={218} r={88} fill="#F9D98C" />
      <ellipse cx={540} cy={1990} rx={780} ry={340} fill="#EBC48E" />
      <ellipse cx={540} cy={2080} rx={780} ry={310} fill="#DFA96F" />
      <path d="M0 1710 C260 1650 520 1690 1080 1620 L1080 1920 L0 1920 Z" fill="#E3B47C" opacity={0.65} />
    </svg>
    <GumTree x={-96} y={900} s={1.12} c="#7FA383" />
    <GumTree x={858} y={880} s={1.2} c="#7FA383" />
    <GumTree x={-58} y={1180} s={1.32} />
    <GumTree x={826} y={1150} s={1.4} />
    {Array.from({length: 22}).map((_, i) => {
      const sx = random(`${seed}x${i}`) * 1000 + 40;
      const sy = random(`${seed}y${i}`) * 1000 + 90;
      return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: 11, height: 11, borderRadius: '50%',
        background: AMBER, opacity: 0.14 + (i % 4) * 0.06}} />;
    })}
    {children}
  </AbsoluteFill>
);

const GroundShadow: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.14, borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(90,60,30,0.38) 0%, rgba(90,60,30,0) 70%)'}} />
);

// ---------- S1 HOOK (71f, abs 0) ----------
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AusBg seed="s1">
      <Title f={f} at={-10} y={82} text="KOTORANNYA KUBUS?!" size={74} />
      <GroundShadow x={120} y={1010} w={760} />
      <div style={{transform: `translateY(${Math.sin(f / 9) * 8}px)`}}>
        <WombatAsset x={110} y={430} w={860} walk={f / 5} />
      </div>
      {/* kubus biologis di depan, bukan dadu */}
      <div style={{transform: `translateY(${lin(f, 18, 40, -46, 0)}px) scale(${spr(f, 14, 9, 190)})`, transformOrigin: '50% 100%'}}>
        <CubePoopAsset x={392} y={1052} w={300} rot={-4} />
      </div>
      <CubePoopAsset x={700} y={1130} w={190} rot={7} />
      <CubePoopAsset x={212} y={1152} w={165} rot={-9} />
      <div style={{opacity: lin(f, 30, 44, 0, 1)}}>
        <Chip f={f} at={30} x={540} y={1368} text="PADAHAL JALAN KELUARNYA BUNDAR" bg={AMBER} size={40} />
      </div>
      <KejapAt x={330} y={1462} w={420} mood="takjub" from={0} />
    </AusBg>
  );
};

// ---------- S2 NAMA + 80-100 (562f, abs 59) ----------
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const count = Math.round(lin(f, 170, 360, 0, 100));
  return (
    <AusBg seed="s2">
      <Title f={f} at={5} y={76} text="WOMBAT HIDUNG TELANJANG" size={58} />
      <div style={{opacity: lin(f, 35, 53, 0, 1)}}>
        <Chip f={f} at={35} x={540} y={172} text="MARSUPIAL PEMAKAN TUMBUHAN · AUSTRALIA" size={33} />
      </div>
      <GroundShadow x={250} y={742} w={580} />
      <div style={{transform: `translateX(${lin(f, 0, 150, -70, 30)}px)`}}>
        <WombatAsset x={230} y={262} w={620} walk={f / 5} />
      </div>
      {/* hitungan kubus sehari */}
      <div style={{position: 'absolute', left: 0, top: 792, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 92, color: GREEN, opacity: lin(f, 160, 180, 0, 1)}}>
        {count}<span style={{fontSize: 46, color: SAGE_D}}> kubus / hari</span>
      </div>
      <div style={{opacity: lin(f, 185, 203, 0, 1)}}>
        <Chip f={f} at={185} x={540} y={932} text="80–100 KUBUS DALAM SEHARI" bg={AMBER} size={39} />
      </div>
      {/* deretan kubus muncul bertahap */}
      {Array.from({length: 10}).map((_, i) => {
        const at = 205 + i * 16;
        return (
          <div key={i} style={{opacity: lin(f, at, at + 14, 0, 1),
            transform: `translateY(${lin(f, at, at + 18, -34, 0)}px)`}}>
            <CubePoopAsset x={66 + i * 98} y={1046 + (i % 2) * 26} w={104} rot={(i % 5 - 2) * 5} />
          </div>
        );
      })}
      {/* penggaris 2 cm */}
      <div style={{opacity: lin(f, 330, 350, 0, 1)}}>
        <svg width={W} height={120} style={{position: 'absolute', left: 0, top: 1206}}>
          <path d="M330 42 L750 42" stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
          <path d="M330 18 L330 66 M540 26 L540 58 M750 18 L750 66" stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <Chip f={f} at={340} x={540} y={1292} text="TIAP SISI ±2 CM" size={37} />
      </div>
      {/* cetakan kotak disilang */}
      <div style={{opacity: lin(f, 395, 420, 0, 1)}}>
        <svg width={300} height={240} viewBox="0 0 300 240" style={{position: 'absolute', left: 110, top: 1408}}>
          <rect x={55} y={35} width={190} height={170} rx={14} fill="none" stroke={SAGE_D} strokeWidth={13} strokeDasharray="22 16" />
          <path d="M62 42 L238 198 M238 42 L62 198" stroke={RED} strokeWidth={17} strokeLinecap="round" />
        </svg>
        <Chip f={f} at={410} x={662} y={1472} text="BUKAN CETAKAN KOTAK" bg={RED} color={CREAM} size={36} />
        <Chip f={f} at={465} x={662} y={1576} text="SUDAH JADI SEBELUM KELUAR" size={34} />
      </div>
      <KejapAt x={796} y={1608} w={280} mood="mikir" from={59} />
    </AusBg>
  );
};

// ---------- S3 USUS + PENAMPANG CINCIN (598f, abs 609) ----------
const RingSection: React.FC<{f: number; cx: number; cy: number; r: number}> = ({f, cx, cy, r}) => {
  const pulse = 1 + Math.sin(f / 7) * 0.035;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${cx} ${cy}) scale(${pulse})`}>
        {/* isi penampang: bundar -> makin persegi */}
        <rect x={-r * 0.72} y={-r * 0.72} width={r * 1.44} height={r * 1.44}
          rx={r * lin(f, 400, 560, 0.72, 0.24)} fill="#B98F5E" />
        {/* daerah kaku/lentur mengelilingi penampang (cincin, bukan belang memanjang) */}
        {Array.from({length: 8}).map((_, i) => {
          const a0 = (i / 8) * Math.PI * 2 + 0.12;
          const a1 = ((i + 1) / 8) * Math.PI * 2 - 0.12;
          const stiff = i % 2 === 0;
          const rr = stiff ? r * 1.02 : r * 0.94;
          const x0 = Math.cos(a0) * rr, y0 = Math.sin(a0) * rr;
          const x1 = Math.cos(a1) * rr, y1 = Math.sin(a1) * rr;
          return <path key={i} d={`M${x0} ${y0} A${rr} ${rr} 0 0 1 ${x1} ${y1}`} fill="none"
            stroke={stiff ? '#B5502F' : '#E8B27D'} strokeWidth={stiff ? 44 : 26} strokeLinecap="round" />;
        })}
        <circle cx={0} cy={0} r={r * 0.2} fill="#8A6B45" opacity={0.55} />
      </g>
    </svg>
  );
};
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AusBg seed="s3">
      <Title f={f} at={5} y={76} text="TERBENTUK DI UJUNG USUS" size={58} />
      {/* tabung usus, 17% terakhir disorot */}
      <div style={{opacity: lin(f, 25, 48, 0, 1)}}>
        <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 218}}>
          <path d="M70 150 C260 70 430 225 620 145 C760 88 880 105 1005 150" fill="none" stroke="#E3A58F" strokeWidth={104} strokeLinecap="round" />
          <path d="M70 150 C260 70 430 225 620 145 C760 88 880 105 1005 150" fill="none" stroke="#C97F63" strokeWidth={104} strokeLinecap="round" strokeDasharray="0 812 190 0" opacity={0.95} />
          <path d="M70 150 C260 70 430 225 620 145 C760 88 880 105 1005 150" fill="none" stroke="#A85F45" strokeWidth={10} strokeDasharray="4 34" strokeLinecap="round" opacity={0.55} />
          {/* penanda 17% */}
          <path d="M828 52 L828 248" stroke={GREEN} strokeWidth={7} strokeDasharray="14 12" />
        </svg>
        <Chip f={f} at={55} x={868} y={500} text="17% TERAKHIR" bg={AMBER} size={38} />
        <Chip f={f} at={80} x={330} y={500} text="PANJANG USUS" size={34} />
      </div>
      {/* penampang cincin */}
      <div style={{opacity: lin(f, 175, 205, 0, 1)}}>
        <RingSection f={f} cx={540} cy={905} r={238} />
        <Chip f={f} at={215} x={252} y={598} text="DAERAH KAKU" bg="#B5502F" color={CREAM} size={33} />
        <Chip f={f} at={245} x={838} y={598} text="DAERAH LENTUR" bg="#E8B27D" size={33} />
        <Chip f={f} at={285} x={540} y={1206} text="MENGELILINGI PENAMPANGNYA" size={36} />
      </div>
      {/* kecepatan kontraksi */}
      <div style={{opacity: lin(f, 395, 420, 0, 1)}}>
        <svg width={W} height={190} style={{position: 'absolute', left: 0, top: 1300}}>
          <path d={`M150 52 L${150 + lin(f, 410, 540, 0, 560)} 52`} stroke="#B5502F" strokeWidth={20} strokeLinecap="round" />
          <path d={`M${150 + lin(f, 410, 540, 0, 560)} 52 l-38 -24 M${150 + lin(f, 410, 540, 0, 560)} 52 l-38 24`} stroke="#B5502F" strokeWidth={16} strokeLinecap="round" fill="none" />
          <path d={`M150 132 L${150 + lin(f, 410, 540, 0, 300)} 132`} stroke="#D99A5B" strokeWidth={20} strokeLinecap="round" />
          <path d={`M${150 + lin(f, 410, 540, 0, 300)} 132 l-38 -24 M${150 + lin(f, 410, 540, 0, 300)} 132 l-38 24`} stroke="#D99A5B" strokeWidth={16} strokeLinecap="round" fill="none" />
        </svg>
        <Chip f={f} at={425} x={330} y={1496} text="KAKU: LEBIH CEPAT" size={33} />
        <Chip f={f} at={455} x={760} y={1496} text="LENTUR: LEBIH LAMBAT" size={33} />
      </div>
      <KejapAt x={64} y={1560} w={320} mood="mikir" from={609} />
    </AusBg>
  );
};

// ---------- S4 PERJALANAN + MODEL (501f, abs 1195) ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const morph = lin(f, 190, 330, 0, 1);
  return (
    <AusBg seed="s4">
      <Title f={f} at={5} y={76} text="PERJALANAN YANG LAMBAT" size={58} />
      {/* jalur usus dengan kubus berjalan */}
      <svg width={W} height={340} style={{position: 'absolute', left: 0, top: 230}}>
        <path d="M60 170 C300 80 560 260 1020 150" fill="none" stroke="#E3A58F" strokeWidth={120} strokeLinecap="round" />
        <path d="M60 170 C300 80 560 260 1020 150" fill="none" stroke="#A85F45" strokeWidth={10} strokeDasharray="4 36" strokeLinecap="round" opacity={0.5} />
      </svg>
      <div style={{transform: `translate(${lin(f, 30, 250, 0, 640)}px, ${Math.sin(f / 10) * 16}px)`}}>
        <CubePoopAsset x={96} y={318} w={190} rot={lin(f, 30, 250, -8, 10)} />
      </div>
      <div style={{opacity: lin(f, 55, 73, 0, 1)}}>
        <Chip f={f} at={55} x={540} y={610} text="MAKIN KERING DAN PADAT" size={38} />
      </div>
      {/* penghitung kontraksi */}
      <div style={{position: 'absolute', left: 0, top: 712, width: W, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 900, fontSize: 84, color: GREEN, opacity: lin(f, 80, 100, 0, 1)}}>
        PULUHAN RIBU
      </div>
      <div style={{opacity: lin(f, 215, 233, 0, 1)}}>
        <Chip f={f} at={215} x={540} y={852} text="KONTRAKSI BERULANG DI USUS" bg={AMBER} size={39} />
      </div>
      {/* morph bundar -> persegi */}
      <div style={{opacity: lin(f, 185, 210, 0, 1)}}>
        <svg width={W} height={430} style={{position: 'absolute', left: 0, top: 950}}>
          <rect x={330} y={35} width={420} height={360} rx={lin(f, 190, 330, 180, 42)} fill="#B98F5E" />
          <rect x={330} y={35} width={420} height={360} rx={lin(f, 190, 330, 180, 42)} fill="none" stroke="#8A6B45" strokeWidth={12} />
          <g stroke="#8A6B45" strokeWidth={7} strokeLinecap="round" opacity={0.7}>
            <path d="M400 150 C480 132 600 132 680 150 M395 245 C480 226 605 226 685 245" fill="none" />
          </g>
          <text x={540} y={228} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={52} fill={GREEN}>
            {morph < 0.5 ? 'BUNDAR' : 'PERSEGI'}
          </text>
        </svg>
        <Chip f={f} at={330} x={540} y={1412} text="MODEL: SISI DAN SUDUTNYA" bg={TEAL} color={CREAM} size={37} />
        <Chip f={f} at={400} x={540} y={1518} text="BUKAN CARA KUBUS TERPISAH" size={35} />
      </div>
      <KejapAt x={700} y={1580} w={320} mood="skeptis" from={1195} />
    </AusBg>
  );
};

// ---------- S5 TUMPUKAN + BAU (523f, abs 1684) ----------
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AusBg seed="s5">
      <Title f={f} at={5} y={76} text="MENUMPUK DI BATU DAN KAYU" size={56} />
      {/* batu + batang */}
      <svg width={W} height={520} style={{position: 'absolute', left: 0, top: 560}}>
        <path d="M60 430 C90 300 230 240 380 262 C520 282 570 360 555 430 Z" fill="#9B958A" />
        <path d="M110 350 C210 300 360 292 470 330" fill="none" stroke="#7C766B" strokeWidth={14} strokeLinecap="round" />
        <rect x={590} y={352} width={430} height={86} rx={42} fill="#8A6B45" transform="rotate(-4 805 395)" />
        <ellipse cx={618} cy={388} rx={34} ry={40} fill="#C4A87F" transform="rotate(-4 618 388)" />
        <ellipse cx={618} cy={388} rx={18} ry={22} fill="none" stroke="#8A6B45" strokeWidth={6} />
      </svg>
      {/* kubus menumpuk alami */}
      <div style={{opacity: lin(f, 40, 65, 0, 1)}}>
        <CubePoopAsset x={150} y={690} w={210} rot={-6} />
        <CubePoopAsset x={330} y={716} w={185} rot={8} />
        <CubePoopAsset x={238} y={566} w={175} rot={3} />
        <CubePoopAsset x={690} y={742} w={195} rot={-8} />
        <CubePoopAsset x={850} y={716} w={170} rot={6} />
        <CubePoopAsset x={772} y={612} w={155} rot={-3} />
      </div>
      <div style={{opacity: lin(f, 120, 138, 0, 1)}}>
        <Chip f={f} at={120} x={540} y={1032} text="SOLITER · TIDAK TERITORIAL" bg={AMBER} size={39} />
      </div>
      {/* tanda kimia tiap individu */}
      <div style={{opacity: lin(f, 205, 230, 0, 1)}}>
        {Array.from({length: 16}).map((_, i) => {
          const sx = 180 + random(`chemx${i}`) * 720;
          const sy = 1130 + random(`chemy${i}`) * 150 - ((f * 1.1 + i * 23) % 90);
          const cols = [TEAL, AMBER, RED, LEAF];
          return <div key={i} style={{position: 'absolute', left: sx, top: sy, width: 20, height: 20,
            borderRadius: '50%', background: cols[i % 4], opacity: 0.75}} />;
        })}
        <Chip f={f} at={225} x={540} y={1306} text="TANDA KIMIA TIAP INDIVIDU BERBEDA" size={36} />
      </div>
      {/* wombat mengendus kubus asing */}
      <div style={{opacity: lin(f, 320, 350, 0, 1)}}>
        <GroundShadow x={170} y={1652} w={620} />
        <WombatAsset x={150} y={1330} w={620} sniff={lin(f, 360, 440, 0, 1)} />
        <CubePoopAsset x={812} y={1568} w={150} rot={5} />
        <Chip f={f} at={430} x={540} y={1712} text="KUBUS ASING: LEBIH LAMA DISELIDIKI" bg={TEAL} color={CREAM} size={35} />
      </div>
    </AusBg>
  );
};

// ---------- S6 PENUTUP + SUMBER (377f, abs 2195) ----------
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const ballX = lin(f, 70, 210, 0, 430);
  return (
    <AusBg seed="s6">
      <Title f={f} at={5} y={78} text="USUS YANG TIDAK SERAGAM" size={58} />
      <GroundShadow x={120} y={760} w={760} />
      <div style={{transform: `translateY(${Math.sin(f / 10) * 8}px)`}}>
        <WombatAsset x={130} y={252} w={820} walk={f / 6} />
      </div>
      {/* bola menggelinding vs kubus diam */}
      <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 850}}>
        <path d="M60 238 L1020 238" stroke="#C98F56" strokeWidth={12} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 120 + ballX, top: 928, width: 150, height: 150, borderRadius: '50%',
        background: '#B98F5E', border: '10px solid #8A6B45', transform: `rotate(${ballX * 1.4}deg)`}}>
        <div style={{position: 'absolute', left: 34, top: 26, width: 34, height: 34, borderRadius: '50%', background: '#D9B98A'}} />
      </div>
      <CubePoopAsset x={742} y={902} w={205} rot={-4} />
      <div style={{opacity: lin(f, 150, 168, 0, 1)}}>
        <Chip f={f} at={150} x={330} y={1132} text="BOLA: MENGGELINDING" size={33} />
        <Chip f={f} at={180} x={800} y={1132} text="KUBUS: DIAM" bg={AMBER} size={35} />
      </div>
      <div style={{opacity: lin(f, 215, 233, 0, 1)}}>
        <Chip f={f} at={215} x={540} y={1246} text="BAUNYA PETUNJUK INDIVIDU LAIN" bg={TEAL} color={CREAM} size={37} />
      </div>
      {/* jejak bau */}
      <div style={{opacity: lin(f, 230, 260, 0, 1)}}>
        {Array.from({length: 9}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 250 + i * 68, top: 1352 - Math.sin(i * 1.1 + f / 12) * 26,
            width: 18, height: 18, borderRadius: '50%', background: [TEAL, AMBER, LEAF][i % 3], opacity: 0.8}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 150, top: 1428, width: W - 300, textAlign: 'center', fontFamily: 'Pop',
        fontWeight: 600, fontSize: 31, color: SAGE_D, opacity: lin(f, 190, 215, 0, 1), lineHeight: 1.5,
        background: 'rgba(255,246,222,0.94)', borderRadius: 24, padding: '12px 18px'}}>
        Sumber: Yang dkk. 2021 (Soft Matter) · McMahon dkk. (Journal of Zoology)
      </div>
      <KejapAt x={335} y={1548} w={410} mood="senang" from={2195} />
    </AusBg>
  );
};

const SFX: {at: number; file: string; vol: number}[] = [
  {at: 0, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 32, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 59, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 244, file: 'sfx/tick.wav', vol: 0.8},
  {at: 399, file: 'sfx/pop.wav', vol: 0.95},
  {at: 609, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 824, file: 'sfx/pop.wav', vol: 0.95},
  {at: 1195, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1410, file: 'sfx/pop-big.wav', vol: 0.95},
  {at: 1684, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 1909, file: 'sfx/pop.wav', vol: 0.95},
  {at: 2195, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2410, file: 'sfx/ding.wav', vol: 0.95},
  {at: 2560, file: 'sfx/whoosh.wav', vol: 0.9},
  {at: 2568, file: 'sfx/sting-kejap.wav', vol: 0.95},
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
