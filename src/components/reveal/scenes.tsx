// Original paper-cutout artwork, all on a 1600 x 1600 canvas. Important content sits in the middle
// 740 x 1000 so it survives cropping on both tall phones and wide desktops.
import { memo } from "react";

/** The window the camera flies through (world coordinates). */
export const PORTAL = { x: 752, y: 915, w: 96, h: 150 };

/** A cut-paper layer: a flat offset silhouette behind the piece. Far cheaper on phones than a blur filter. */
function Cut({ children, dy = -7 }: { children: React.ReactNode; dy?: number }) {
  return (
    <g>
      <g className="cut-shadow" transform={`translate(5 ${dy})`}>{children}</g>
      <g>{children}</g>
    </g>
  );
}

function Arch({ x, y, w, h, fill = "#f6c869", opacity = 1 }: { x: number; y: number; w: number; h: number; fill?: string; opacity?: number }) {
  const r = w / 2;
  return <path d={`M${x} ${y + h}V${y + r}a${r} ${r} 0 0 1 ${w} 0V${y + h}z`} fill={fill} opacity={opacity} />;
}

function Tower({ x, y, w, h, roof, wall, cap, lights = [] }: { x: number; y: number; w: number; h: number; roof: number; wall: string; cap: string; lights?: number[] }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={wall} />
      <rect x={x - 10} y={y} width={w + 20} height="14" fill={cap} />
      <path d={`M${x - 16} ${y}Q${x + w / 2 - 8} ${y - roof * 0.45} ${x + w / 2} ${y - roof}Q${x + w / 2 + 8} ${y - roof * 0.45} ${x + w + 16} ${y}z`} fill={cap} />
      <path d={`M${x + w / 2} ${y - roof}v-34l26 9-26 9`} stroke="#c5a354" strokeWidth="3" fill="#8e2a22" />
      {lights.map((dy) => <Arch key={dy} x={x + w / 2 - 11} y={y + dy} w={22} h={40} />)}
    </g>
  );
}

const STARS = Array.from({ length: 70 }, (_, i) => [(i * 397 + 89) % 1600, (i * 211 + 37) % 800, 1 + (i % 3) * 0.8]);

export const Exterior = memo(function Exterior() {
  return (
    <svg viewBox="0 0 1600 1600" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060d1c" /><stop offset=".55" stopColor="#152a4a" /><stop offset=".8" stopColor="#3b4a66" /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-800" y="-800" width="3200" height="3200" fill="url(#sky)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f3ead3" opacity={0.35 + (i % 4) * 0.15} />)}
      <circle cx="1030" cy="430" r="130" fill="url(#halo)" />
      <circle cx="1030" cy="430" r="52" fill="#f3ead3" />

      <Cut><path d="M-800 1190Q200 970 520 1110T1100 1060t1300 100V2400H-800z" fill="#1d3150" /></Cut>

      {/* rear towers */}
      <Cut>
        <Tower x={520} y={820} w={70} h={380} roof={200} wall="#31486a" cap="#1c2c49" lights={[50, 150]} />
        <Tower x={1015} y={780} w={76} h={420} roof={230} wall="#31486a" cap="#1c2c49" lights={[60, 180]} />
        <Tower x={765} y={650} w={70} h={300} roof={210} wall="#3a5277" cap="#22345a" lights={[50, 130]} />
      </Cut>
      {/* great hall */}
      <Cut>
        <path d="M600 830L800 700l200 130v400H600z" fill="#4d6085" />
        <path d="M580 844L800 690l220 154-14 18-206-142-206 142z" fill="#1a2742" />
        <circle cx="800" cy="815" r="34" fill="#f6c869" />
        <path d="M800 781v68M766 815h68M776 791l48 48M824 791l-48 48" stroke="#4d6085" strokeWidth="5" />
        <Tower x={575} y={900} w={94} h={340} roof={190} wall="#5a6c8f" cap="#1f2f4d" lights={[60, 160]} />
        <Tower x={931} y={880} w={94} h={360} roof={220} wall="#5a6c8f" cap="#1f2f4d" lights={[60, 170]} />
        {[690, 887].map((x) => <Arch key={x} x={x} y={940} w={24} h={62} />)}
      </Cut>
      {/* front wing with the chosen window */}
      <Cut>
        <path d="M480 1110h160v-40h30v40h260v-40h30v40h160v250H480z" fill="#6a7798" />
        <rect x="662" y="870" width="276" height="490" fill="#77829f" />
        <path d="M642 880L800 780l158 100z" fill="#26365a" />
        {[500, 560, 1020, 1080].map((x) => <Arch key={x} x={x} y={1150} w={30} h={66} />)}
        {[690, 875].map((x) => <Arch key={x} x={x} y={1110} w={36} h={80} opacity={0.8} />)}
        <path d="M760 1360v-90a40 46 0 0 1 80 0v90z" fill="#2a1d16" />
      </Cut>
      <circle cx="800" cy="990" r="190" fill="url(#halo)" />
      <Arch x={PORTAL.x - 14} y={PORTAL.y - 16} w={PORTAL.w + 28} h={PORTAL.h + 28} fill="#e8dcb9" />
      <Arch {...PORTAL} fill="#ffd37a" />
      <path d={`M800 ${PORTAL.y}v${PORTAL.h}M${PORTAL.x} 978h${PORTAL.w}M${PORTAL.x} 1024h${PORTAL.w}`} stroke="#5b3a1f" strokeWidth="4" />
      <rect x={PORTAL.x - 24} y={PORTAL.y + PORTAL.h + 8} width={PORTAL.w + 48} height="12" fill="#e8dcb9" />

      {/* foreground hills and trees */}
      <Cut><path d="M-800 1320Q300 1220 620 1350t420-10q260-90 1360 0V2400H-800z" fill="#13242c" /></Cut>
      {[300, 400, 480, 1120, 1210, 1320].map((x, i) => (
        <Cut><path key={x} d={`M${x} ${1210 + (i % 3) * 30}l45 90h-24l40 80h-122l40-80h-24z`} fill="#0d1b20" /></Cut>
      ))}
      <Cut><path d="M-800 1450Q500 1380 800 1470t1600-40V2400H-800z" fill="#08141a" /></Cut>
    </svg>
  );
});

export const Room = memo(function Room() {
  return (
    <svg viewBox="0 0 1600 1600" aria-hidden>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1f1b" /><stop offset="1" stopColor="#1a3a30" /></linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4327" /><stop offset="1" stopColor="#2f1c10" /></linearGradient>
        <radialGradient id="candle"><stop offset="0" stopColor="#ffc867" stopOpacity=".6" /><stop offset=".5" stopColor="#ff9d3c" stopOpacity=".2" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-800" y="-800" width="3200" height="3200" fill="url(#wall)" />
      {Array.from({ length: 23 }, (_, i) => <rect key={i} x={-800 + i * 140} y="-800" width="3" height="1900" fill="#c5a354" opacity=".12" />)}

      {/* window seen from inside, with wooden frame and rails */}
      <Cut dy={10}>
        <Arch x={620} y={360} w={360} h={540} fill="#4a2e1a" />
        <Arch x={646} y={386} w={308} h={488} fill="#1b3157" />
        <circle cx="880" cy="500" r="36" fill="#f3ead3" />
        <path d="M646 800l60-70 40 40 60-110 50 90 40-50 58 70v104H646z" fill="#0d1a30" />
        <path d="M800 386v488M646 560h308M646 720h308" stroke="#6b4327" strokeWidth="14" />
        <rect x="596" y="888" width="408" height="30" fill="#6b4327" />
      </Cut>
      <path d="M660 918L440 1600h720L940 918z" fill="#bcd2ff" opacity=".07" />
      {/* curtains */}
      <Cut><path d="M560 300h90q-20 300-90 420 50 90 40 240h-80q20-330 40-660z" fill="#7a2620" /></Cut>
      <Cut><path d="M1040 300h-90q20 300 90 420-50 90-40 240h80q-20-330-40-660z" fill="#7a2620" /></Cut>
      <rect x="490" y="286" width="620" height="18" fill="#c5a354" />
      {/* bookshelves */}
      {[180, 1180].map((sx) => (
        <Cut key={sx}>
          {[470, 630, 790].map((y) => (
            <g key={y}>
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={sx + 8 + i * 28} y={y - 90 - ((i * 17 + y) % 30)} width="22" height={90 + ((i * 17 + y) % 30)} fill={["#7a2620", "#1f5c49", "#b08d3e", "#35507a"][(i + y / 10) % 4]} />)}
              <rect x={sx} y={y} width="240" height="16" fill="#4a2e1a" />
            </g>
          ))}
        </Cut>
      ))}

      {/* desk */}
      <Cut>
        <path d="M330 1010h940l150 440H180z" fill="url(#wood)" />
        <path d="M180 1450h1240v60H180z" fill="#21140b" />
        <rect x="-800" y="1510" width="3200" height="900" fill="#170e08" />
      </Cut>
      {[1090, 1180, 1290, 1390].map((y, i) => <path key={y} d={`M${310 - i * 30} ${y}q300 ${i % 2 ? 14 : -12} 560 0t${420 + i * 50} 0`} stroke="#000" opacity=".18" strokeWidth="3" fill="none" />)}
      {/* parchment scraps */}
      <Cut><path d="M470 1300l160-30 30 110-165 30z" fill="#d9c796" /></Cut>
      <Cut><path d="M950 1330l150 18-14 96-152-20z" fill="#cbb683" /></Cut>
      <path d="M500 1320l100-18M505 1342l110-20M968 1360l100 12M965 1384l90 11" stroke="#6b5a33" strokeWidth="4" />
      {/* ink bottle and quill */}
      <Cut>
        <path d="M545 1130h62l12 18v52q0 14-14 14h-58q-14 0-14-14v-52z" fill="#152a4a" />
        <rect x="556" y="1112" width="40" height="20" fill="#0c1a30" />
        <path d="M545 1160h62v26h-62z" fill="#e8dcb9" />
        <path d="M576 1116C540 1040 530 960 470 900c70 10 120 90 112 214z" fill="#f3ead3" />
        <path d="M472 902q80 80 106 214" stroke="#b08d3e" strokeWidth="4" fill="none" />
      </Cut>
      {/* candle */}
      <circle cx="1028" cy="1040" r="330" fill="url(#candle)" />
      <Cut>
        <ellipse cx="1028" cy="1205" rx="52" ry="16" fill="#b08d3e" />
        <rect x="1008" y="1070" width="40" height="132" fill="#f0e4c3" />
        <path d="M1008 1070q8 36 14 4t12 20 14-24z" fill="#fff6da" />
        <path d="M1028 1070v-14" stroke="#2a1d16" strokeWidth="4" />
        <path className="flame" d="M1028 998c26 34 20 60 0 60s-26-26 0-60z" fill="#ffc24d" />
        <path className="flame" d="M1028 1022c12 18 9 32 0 32s-12-14 0-32z" fill="#fff3c4" />
      </Cut>
    </svg>
  );
});

/** The wooden casement the camera slips past on the way in. */
export const Casement = memo(function Casement() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <path d="M0 0h100v100H0zM6 4v92h88V4z" fill="#4a2e1a" fillRule="evenodd" />
      <path d="M6 4h88v92H6zM8 5.200v89.6h84V5.200z" fill="#7a5130" fillRule="evenodd" />
      <path d="M6 4l15 7v78l-15 7zM94 4l-15 7v78l15 7z" fill="#5b3a1f" />
      <path d="M13.500 7.500v85M86.500 7.500v85M6 35l15 2M6 66l15-2M94 35l-15 2M94 66l-15-2" stroke="#2f1c10" strokeWidth=".8" />
    </svg>
  );
});
