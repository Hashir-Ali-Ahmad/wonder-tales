/**
 * Drawing Studio — coloring-page templates.
 *
 * Each template is an inline SVG outline rendered as a fixed
 * background layer behind the canvas. The kid paints on the canvas
 * layer on top; the SVG outline stays sharp at any zoom level
 * because it's vector, not raster. Eraser uses
 * `globalCompositeOperation: "destination-out"` on the canvas only —
 * it never wipes the template.
 *
 * All templates share `viewBox="0 0 1000 750"` (4:3) and use
 * `stroke="#3D3548"`, `stroke-width="6"`, `stroke-linecap="round"`,
 * `stroke-linejoin="round"` for consistency. Heavier strokes than a
 * standard print coloring book because the kid is painting with a
 * 10–20px brush — thin outlines disappear behind the paint.
 */

export interface DrawTemplate {
  id: string;
  name: string;
  /** Tile emoji for the picker. */
  emoji: string;
  /** SVG path data (single `<g>` of strokes); `null` for blank. */
  svg: string | null;
}

const PATH_STYLE =
  'fill="none" stroke="#3D3548" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';

export const TEMPLATES: DrawTemplate[] = [
  {
    id: "blank",
    name: "Blank",
    emoji: "📄",
    svg: null,
  },
  {
    id: "apple",
    name: "Apple",
    emoji: "🍎",
    svg: `
      <path d="M 500 230 C 340 230 280 380 320 500 C 360 620 440 660 500 640 C 560 660 640 620 680 500 C 720 380 660 230 500 230 Z" ${PATH_STYLE} />
      <path d="M 500 230 Q 510 180 530 150" ${PATH_STYLE} />
      <path d="M 535 155 Q 590 130 620 175 Q 590 200 545 195" ${PATH_STYLE} />
    `,
  },
  {
    id: "butterfly",
    name: "Butterfly",
    emoji: "🦋",
    svg: `
      <line x1="500" y1="200" x2="500" y2="560" ${PATH_STYLE} />
      <ellipse cx="500" cy="220" rx="14" ry="18" ${PATH_STYLE} />
      <path d="M 500 230 Q 470 200 460 180" ${PATH_STYLE} />
      <path d="M 500 230 Q 530 200 540 180" ${PATH_STYLE} />
      <circle cx="455" cy="178" r="6" ${PATH_STYLE} />
      <circle cx="545" cy="178" r="6" ${PATH_STYLE} />
      <path d="M 500 300 C 380 220 220 260 220 380 C 220 470 360 500 500 420 Z" ${PATH_STYLE} />
      <path d="M 500 300 C 620 220 780 260 780 380 C 780 470 640 500 500 420 Z" ${PATH_STYLE} />
      <path d="M 500 420 C 400 460 280 460 280 540 C 280 600 380 600 500 540 Z" ${PATH_STYLE} />
      <path d="M 500 420 C 600 460 720 460 720 540 C 720 600 620 600 500 540 Z" ${PATH_STYLE} />
      <circle cx="350" cy="340" r="22" ${PATH_STYLE} />
      <circle cx="650" cy="340" r="22" ${PATH_STYLE} />
    `,
  },
  {
    id: "fish",
    name: "Fish",
    emoji: "🐠",
    svg: `
      <path d="M 250 375 C 250 220 600 220 700 375 C 600 530 250 530 250 375 Z" ${PATH_STYLE} />
      <path d="M 700 375 L 850 270 L 820 375 L 850 480 Z" ${PATH_STYLE} />
      <circle cx="350" cy="350" r="32" ${PATH_STYLE} />
      <circle cx="350" cy="350" r="12" fill="#3D3548" />
      <path d="M 410 280 Q 460 320 460 375 Q 460 430 410 470" ${PATH_STYLE} />
      <path d="M 510 280 Q 560 320 560 375 Q 560 430 510 470" ${PATH_STYLE} />
      <path d="M 610 280 Q 660 320 660 375 Q 660 430 610 470" ${PATH_STYLE} />
      <circle cx="120" cy="200" r="10" ${PATH_STYLE} />
      <circle cx="160" cy="540" r="14" ${PATH_STYLE} />
      <circle cx="80" cy="380" r="8" ${PATH_STYLE} />
    `,
  },
  {
    id: "car",
    name: "Car",
    emoji: "🚗",
    svg: `
      <path d="M 150 470 L 200 470 L 250 350 Q 300 320 380 320 L 620 320 Q 700 320 740 380 L 800 470 L 850 470 Q 880 470 880 500 L 880 540 Q 880 560 850 560 L 800 560" ${PATH_STYLE} />
      <path d="M 200 560 Q 150 560 150 540 L 150 500 Q 150 470 150 470" ${PATH_STYLE} />
      <line x1="280" y1="560" x2="700" y2="560" ${PATH_STYLE} />
      <circle cx="280" cy="560" r="60" ${PATH_STYLE} />
      <circle cx="700" cy="560" r="60" ${PATH_STYLE} />
      <circle cx="280" cy="560" r="22" ${PATH_STYLE} />
      <circle cx="700" cy="560" r="22" ${PATH_STYLE} />
      <path d="M 320 410 L 380 350 L 470 350 L 470 410 Z" ${PATH_STYLE} />
      <path d="M 530 410 L 530 350 L 620 350 Q 660 350 690 410 Z" ${PATH_STYLE} />
      <line x1="500" y1="330" x2="500" y2="410" ${PATH_STYLE} />
      <circle cx="820" cy="430" r="14" ${PATH_STYLE} />
    `,
  },
  {
    id: "house",
    name: "House",
    emoji: "🏠",
    svg: `
      <path d="M 200 400 L 200 600 L 800 600 L 800 400" ${PATH_STYLE} />
      <path d="M 150 420 L 500 180 L 850 420" ${PATH_STYLE} />
      <rect x="430" y="450" width="140" height="150" ${PATH_STYLE} />
      <circle cx="555" cy="525" r="6" fill="#3D3548" />
      <rect x="260" y="440" width="120" height="100" ${PATH_STYLE} />
      <line x1="320" y1="440" x2="320" y2="540" ${PATH_STYLE} />
      <line x1="260" y1="490" x2="380" y2="490" ${PATH_STYLE} />
      <rect x="620" y="440" width="120" height="100" ${PATH_STYLE} />
      <line x1="680" y1="440" x2="680" y2="540" ${PATH_STYLE} />
      <line x1="620" y1="490" x2="740" y2="490" ${PATH_STYLE} />
      <rect x="630" y="260" width="50" height="100" ${PATH_STYLE} />
      <path d="M 100 600 L 900 600" ${PATH_STYLE} />
      <circle cx="140" cy="260" r="40" ${PATH_STYLE} />
      <path d="M 90 260 L 80 260" ${PATH_STYLE} />
      <path d="M 190 260 L 200 260" ${PATH_STYLE} />
      <path d="M 140 210 L 140 200" ${PATH_STYLE} />
    `,
  },
  {
    id: "sun",
    name: "Sunny Face",
    emoji: "☀️",
    svg: `
      <circle cx="500" cy="375" r="170" ${PATH_STYLE} />
      <path d="M 500 130 L 500 80" ${PATH_STYLE} />
      <path d="M 500 670 L 500 620" ${PATH_STYLE} />
      <path d="M 255 375 L 205 375" ${PATH_STYLE} />
      <path d="M 795 375 L 745 375" ${PATH_STYLE} />
      <path d="M 320 195 L 285 160" ${PATH_STYLE} />
      <path d="M 680 195 L 715 160" ${PATH_STYLE} />
      <path d="M 320 555 L 285 590" ${PATH_STYLE} />
      <path d="M 680 555 L 715 590" ${PATH_STYLE} />
      <circle cx="440" cy="340" r="14" fill="#3D3548" />
      <circle cx="560" cy="340" r="14" fill="#3D3548" />
      <path d="M 430 420 Q 500 470 570 420" ${PATH_STYLE} />
      <circle cx="395" cy="395" r="18" ${PATH_STYLE} />
      <circle cx="605" cy="395" r="18" ${PATH_STYLE} />
    `,
  },
  {
    id: "flower",
    name: "Flower",
    emoji: "🌸",
    svg: `
      <circle cx="500" cy="320" r="60" ${PATH_STYLE} />
      <ellipse cx="500" cy="200" rx="55" ry="80" ${PATH_STYLE} />
      <ellipse cx="500" cy="440" rx="55" ry="80" ${PATH_STYLE} />
      <ellipse cx="380" cy="320" rx="80" ry="55" ${PATH_STYLE} />
      <ellipse cx="620" cy="320" rx="80" ry="55" ${PATH_STYLE} />
      <ellipse cx="410" cy="230" rx="60" ry="70" transform="rotate(-45 410 230)" ${PATH_STYLE} />
      <ellipse cx="590" cy="230" rx="60" ry="70" transform="rotate(45 590 230)" ${PATH_STYLE} />
      <ellipse cx="410" cy="410" rx="60" ry="70" transform="rotate(45 410 410)" ${PATH_STYLE} />
      <ellipse cx="590" cy="410" rx="60" ry="70" transform="rotate(-45 590 410)" ${PATH_STYLE} />
      <line x1="500" y1="380" x2="500" y2="680" ${PATH_STYLE} />
      <path d="M 500 520 Q 400 500 360 580" ${PATH_STYLE} />
      <path d="M 360 580 Q 380 540 450 540" ${PATH_STYLE} />
      <path d="M 500 600 Q 600 580 640 660" ${PATH_STYLE} />
      <path d="M 640 660 Q 620 620 550 620" ${PATH_STYLE} />
    `,
  },
  {
    id: "cat",
    name: "Cat",
    emoji: "🐱",
    svg: `
      <circle cx="500" cy="420" r="180" ${PATH_STYLE} />
      <path d="M 360 310 L 380 200 L 450 290 Z" ${PATH_STYLE} />
      <path d="M 640 310 L 620 200 L 550 290 Z" ${PATH_STYLE} />
      <path d="M 388 215 L 405 285" ${PATH_STYLE} />
      <path d="M 612 215 L 595 285" ${PATH_STYLE} />
      <circle cx="440" cy="395" r="18" fill="#3D3548" />
      <circle cx="560" cy="395" r="18" fill="#3D3548" />
      <path d="M 484 460 L 500 478 L 516 460 Z" ${PATH_STYLE} />
      <path d="M 500 478 L 500 500" ${PATH_STYLE} />
      <path d="M 500 500 Q 478 520 460 510" ${PATH_STYLE} />
      <path d="M 500 500 Q 522 520 540 510" ${PATH_STYLE} />
      <line x1="380" y1="455" x2="280" y2="430" ${PATH_STYLE} />
      <line x1="380" y1="475" x2="270" y2="478" ${PATH_STYLE} />
      <line x1="380" y1="495" x2="280" y2="525" ${PATH_STYLE} />
      <line x1="620" y1="455" x2="720" y2="430" ${PATH_STYLE} />
      <line x1="620" y1="475" x2="730" y2="478" ${PATH_STYLE} />
      <line x1="620" y1="495" x2="720" y2="525" ${PATH_STYLE} />
    `,
  },
  {
    id: "bird",
    name: "Bird",
    emoji: "🐦",
    svg: `
      <ellipse cx="480" cy="420" rx="190" ry="130" ${PATH_STYLE} />
      <circle cx="640" cy="340" r="90" ${PATH_STYLE} />
      <circle cx="660" cy="320" r="12" fill="#3D3548" />
      <path d="M 720 350 L 800 360 L 720 380 Z" ${PATH_STYLE} />
      <path d="M 440 380 Q 380 310 340 350 Q 380 430 450 450" ${PATH_STYLE} />
      <path d="M 410 430 Q 380 380 360 410" ${PATH_STYLE} />
      <line x1="460" y1="545" x2="450" y2="620" ${PATH_STYLE} />
      <line x1="520" y1="545" x2="530" y2="620" ${PATH_STYLE} />
      <path d="M 425 620 L 470 620 M 450 620 L 450 640" ${PATH_STYLE} />
      <path d="M 505 620 L 555 620 M 530 620 L 530 640" ${PATH_STYLE} />
      <path d="M 290 410 L 220 390 L 260 430 L 200 450 L 270 470 L 220 510 L 295 450" ${PATH_STYLE} />
    `,
  },
  {
    id: "tree",
    name: "Tree",
    emoji: "🌳",
    svg: `
      <path d="M 460 540 L 460 700 L 540 700 L 540 540" ${PATH_STYLE} />
      <path d="M 440 700 L 560 700" ${PATH_STYLE} />
      <circle cx="500" cy="320" r="160" ${PATH_STYLE} />
      <circle cx="370" cy="380" r="110" ${PATH_STYLE} />
      <circle cx="630" cy="380" r="110" ${PATH_STYLE} />
      <circle cx="420" cy="220" r="80" ${PATH_STYLE} />
      <circle cx="580" cy="220" r="80" ${PATH_STYLE} />
      <path d="M 460 540 Q 440 480 470 420" ${PATH_STYLE} />
      <path d="M 540 540 Q 560 480 530 420" ${PATH_STYLE} />
    `,
  },
  {
    id: "star",
    name: "Star",
    emoji: "⭐",
    svg: `
      <polygon points="500,160 583,360 800,360 626,492 690,700 500,572 310,700 374,492 200,360 417,360" ${PATH_STYLE} />
      <polygon points="500,260 545,360 650,365 567,432 600,540 500,475 400,540 433,432 350,365 455,360" ${PATH_STYLE} />
    `,
  },
  {
    id: "heart",
    name: "Heart",
    emoji: "❤️",
    svg: `
      <path d="M 500 660 C 220 480 220 240 360 240 C 440 240 480 290 500 350 C 520 290 560 240 640 240 C 780 240 780 480 500 660 Z" ${PATH_STYLE} />
      <path d="M 360 320 Q 380 300 410 305" ${PATH_STYLE} />
      <path d="M 640 320 Q 620 300 590 305" ${PATH_STYLE} />
    `,
  },
  {
    id: "rainbow",
    name: "Rainbow",
    emoji: "🌈",
    svg: `
      <path d="M 180 620 Q 500 180 820 620" ${PATH_STYLE} />
      <path d="M 230 620 Q 500 230 770 620" ${PATH_STYLE} />
      <path d="M 280 620 Q 500 280 720 620" ${PATH_STYLE} />
      <path d="M 330 620 Q 500 330 670 620" ${PATH_STYLE} />
      <path d="M 380 620 Q 500 380 620 620" ${PATH_STYLE} />
      <circle cx="180" cy="620" r="60" ${PATH_STYLE} />
      <circle cx="135" cy="640" r="42" ${PATH_STYLE} />
      <circle cx="225" cy="640" r="42" ${PATH_STYLE} />
      <circle cx="820" cy="620" r="60" ${PATH_STYLE} />
      <circle cx="775" cy="640" r="42" ${PATH_STYLE} />
      <circle cx="865" cy="640" r="42" ${PATH_STYLE} />
    `,
  },
  {
    id: "cake",
    name: "Birthday Cake",
    emoji: "🎂",
    svg: `
      <rect x="290" y="470" width="420" height="190" rx="10" ${PATH_STYLE} />
      <rect x="360" y="330" width="280" height="140" rx="10" ${PATH_STYLE} />
      <path d="M 290 520 Q 360 500 430 520 Q 500 540 570 520 Q 640 500 710 520" ${PATH_STYLE} />
      <path d="M 360 380 Q 430 360 500 380 Q 570 400 640 380" ${PATH_STYLE} />
      <line x1="430" y1="330" x2="430" y2="260" ${PATH_STYLE} />
      <line x1="500" y1="330" x2="500" y2="240" ${PATH_STYLE} />
      <line x1="570" y1="330" x2="570" y2="260" ${PATH_STYLE} />
      <path d="M 422 260 Q 430 230 438 260 Q 430 245 422 260 Z" ${PATH_STYLE} />
      <path d="M 492 240 Q 500 210 508 240 Q 500 225 492 240 Z" ${PATH_STYLE} />
      <path d="M 562 260 Q 570 230 578 260 Q 570 245 562 260 Z" ${PATH_STYLE} />
      <circle cx="350" cy="600" r="14" ${PATH_STYLE} />
      <circle cx="450" cy="610" r="14" ${PATH_STYLE} />
      <circle cx="550" cy="600" r="14" ${PATH_STYLE} />
      <circle cx="650" cy="610" r="14" ${PATH_STYLE} />
    `,
  },
  {
    id: "icecream",
    name: "Ice Cream",
    emoji: "🍦",
    svg: `
      <circle cx="500" cy="240" r="105" ${PATH_STYLE} />
      <circle cx="430" cy="280" r="90" ${PATH_STYLE} />
      <circle cx="570" cy="280" r="90" ${PATH_STYLE} />
      <circle cx="500" cy="360" r="100" ${PATH_STYLE} />
      <path d="M 410 440 L 500 700 L 590 440" ${PATH_STYLE} />
      <line x1="430" y1="490" x2="470" y2="530" ${PATH_STYLE} />
      <line x1="500" y1="480" x2="540" y2="520" ${PATH_STYLE} />
      <line x1="420" y1="560" x2="460" y2="600" ${PATH_STYLE} />
      <line x1="500" y1="550" x2="540" y2="600" ${PATH_STYLE} />
      <line x1="470" y1="445" x2="510" y2="485" ${PATH_STYLE} />
      <line x1="540" y1="445" x2="500" y2="485" ${PATH_STYLE} />
    `,
  },
  {
    id: "robot",
    name: "Robot",
    emoji: "🤖",
    svg: `
      <line x1="500" y1="180" x2="500" y2="130" ${PATH_STYLE} />
      <circle cx="500" cy="120" r="14" ${PATH_STYLE} />
      <rect x="370" y="180" width="260" height="220" rx="24" ${PATH_STYLE} />
      <circle cx="445" cy="265" r="26" ${PATH_STYLE} />
      <circle cx="555" cy="265" r="26" ${PATH_STYLE} />
      <rect x="420" y="335" width="160" height="32" rx="8" ${PATH_STYLE} />
      <line x1="450" y1="335" x2="450" y2="367" ${PATH_STYLE} />
      <line x1="500" y1="335" x2="500" y2="367" ${PATH_STYLE} />
      <line x1="550" y1="335" x2="550" y2="367" ${PATH_STYLE} />
      <rect x="330" y="420" width="340" height="240" rx="20" ${PATH_STYLE} />
      <circle cx="430" cy="500" r="22" ${PATH_STYLE} />
      <circle cx="500" cy="500" r="22" ${PATH_STYLE} />
      <circle cx="570" cy="500" r="22" ${PATH_STYLE} />
      <rect x="420" y="560" width="160" height="60" rx="6" ${PATH_STYLE} />
      <line x1="465" y1="560" x2="465" y2="620" ${PATH_STYLE} />
      <line x1="500" y1="560" x2="500" y2="620" ${PATH_STYLE} />
      <line x1="535" y1="560" x2="535" y2="620" ${PATH_STYLE} />
      <rect x="240" y="450" width="80" height="60" rx="8" ${PATH_STYLE} />
      <rect x="200" y="510" width="40" height="120" rx="8" ${PATH_STYLE} />
      <rect x="680" y="450" width="80" height="60" rx="8" ${PATH_STYLE} />
      <rect x="760" y="510" width="40" height="120" rx="8" ${PATH_STYLE} />
      <rect x="380" y="660" width="80" height="50" rx="6" ${PATH_STYLE} />
      <rect x="540" y="660" width="80" height="50" rx="6" ${PATH_STYLE} />
    `,
  },
  {
    id: "mosque",
    name: "Mosque",
    emoji: "🕌",
    svg: `
      <path d="M 380 380 Q 380 270 500 270 Q 620 270 620 380 L 620 600 L 380 600 Z" ${PATH_STYLE} />
      <line x1="500" y1="270" x2="500" y2="200" ${PATH_STYLE} />
      <path d="M 484 200 Q 510 180 514 158 Q 508 195 480 200 Z" ${PATH_STYLE} />
      <path d="M 470 500 Q 470 440 500 440 Q 530 440 530 500 L 530 600 L 470 600 Z" ${PATH_STYLE} />
      <rect x="260" y="380" width="60" height="220" ${PATH_STYLE} />
      <path d="M 240 380 Q 290 320 340 380" ${PATH_STYLE} />
      <line x1="290" y1="320" x2="290" y2="270" ${PATH_STYLE} />
      <circle cx="290" cy="265" r="8" ${PATH_STYLE} />
      <rect x="680" y="380" width="60" height="220" ${PATH_STYLE} />
      <path d="M 660 380 Q 710 320 760 380" ${PATH_STYLE} />
      <line x1="710" y1="320" x2="710" y2="270" ${PATH_STYLE} />
      <circle cx="710" cy="265" r="8" ${PATH_STYLE} />
      <path d="M 410 480 Q 410 440 425 425 Q 440 440 440 480" ${PATH_STYLE} />
      <path d="M 560 480 Q 560 440 575 425 Q 590 440 590 480" ${PATH_STYLE} />
      <line x1="200" y1="620" x2="800" y2="620" ${PATH_STYLE} />
      <path d="M 760 200 Q 780 180 782 158 Q 776 192 752 200 L 778 220 L 760 200 Z" ${PATH_STYLE} />
      <circle cx="820" cy="172" r="6" ${PATH_STYLE} />
    `,
  },
  {
    id: "balloon",
    name: "Balloon",
    emoji: "🎈",
    svg: `
      <ellipse cx="500" cy="320" rx="170" ry="220" ${PATH_STYLE} />
      <path d="M 470 530 L 460 580 L 540 580 L 530 530" ${PATH_STYLE} />
      <path d="M 500 580 Q 470 640 510 700" ${PATH_STYLE} />
      <ellipse cx="440" cy="240" rx="36" ry="60" ${PATH_STYLE} transform="rotate(-25 440 240)" />
    `,
  },
  {
    id: "flag",
    name: "Pakistan Flag",
    emoji: "🇵🇰",
    svg: `
      <line x1="180" y1="200" x2="180" y2="680" ${PATH_STYLE} />
      <ellipse cx="180" cy="690" rx="40" ry="14" ${PATH_STYLE} />
      <circle cx="180" cy="180" r="14" ${PATH_STYLE} />
      <rect x="180" y="200" width="640" height="380" ${PATH_STYLE} />
      <line x1="340" y1="200" x2="340" y2="580" ${PATH_STYLE} />
      <path d="M 600 320 A 80 80 0 1 0 600 460 A 60 60 0 1 1 600 320 Z" ${PATH_STYLE} />
      <polygon points="710,360 723,392 758,392 730,412 740,446 710,427 680,446 690,412 662,392 697,392" ${PATH_STYLE} />
    `,
  },
  {
    id: "owl",
    name: "Wonder Owl",
    emoji: "🦉",
    svg: `
      <ellipse cx="500" cy="430" rx="220" ry="250" ${PATH_STYLE} />
      <ellipse cx="500" cy="430" rx="170" ry="200" ${PATH_STYLE} />
      <ellipse cx="270" cy="440" rx="60" ry="120" ${PATH_STYLE} />
      <ellipse cx="730" cy="440" rx="60" ry="120" ${PATH_STYLE} />
      <path d="M 380 200 L 340 130 L 430 195 Z" ${PATH_STYLE} />
      <path d="M 620 200 L 660 130 L 570 195 Z" ${PATH_STYLE} />
      <circle cx="430" cy="370" r="48" ${PATH_STYLE} />
      <circle cx="570" cy="370" r="48" ${PATH_STYLE} />
      <circle cx="430" cy="372" r="16" fill="#3D3548" />
      <circle cx="570" cy="372" r="16" fill="#3D3548" />
      <path d="M 490 440 L 510 440 L 500 478 Z" ${PATH_STYLE} />
      <path d="M 430 480 Q 500 540 570 480" ${PATH_STYLE} />
      <path d="M 470 540 Q 500 570 530 540" ${PATH_STYLE} />
      <path d="M 440 600 L 440 660" ${PATH_STYLE} />
      <path d="M 560 600 L 560 660" ${PATH_STYLE} />
      <path d="M 415 665 L 465 665 M 420 665 L 420 685 M 440 665 L 440 685 M 460 665 L 460 685" ${PATH_STYLE} />
      <path d="M 535 665 L 585 665 M 540 665 L 540 685 M 560 665 L 560 685 M 580 665 L 580 685" ${PATH_STYLE} />
    `,
  },
  {
    id: "truck",
    name: "Pakistani Truck",
    emoji: "🚚",
    svg: `
      <rect x="120" y="280" width="480" height="320" ${PATH_STYLE} />
      <path d="M 120 200 L 600 200 L 580 280 L 140 280 Z" ${PATH_STYLE} />
      <path d="M 600 380 L 750 380 L 850 460 L 850 600 L 600 600 Z" ${PATH_STYLE} />
      <path d="M 640 420 L 760 420 L 805 460 L 640 460 Z" ${PATH_STYLE} />
      <circle cx="200" cy="640" r="55" ${PATH_STYLE} />
      <circle cx="510" cy="640" r="55" ${PATH_STYLE} />
      <circle cx="780" cy="640" r="55" ${PATH_STYLE} />
      <circle cx="200" cy="640" r="20" ${PATH_STYLE} />
      <circle cx="510" cy="640" r="20" ${PATH_STYLE} />
      <circle cx="780" cy="640" r="20" ${PATH_STYLE} />
      <line x1="120" y1="360" x2="600" y2="360" ${PATH_STYLE} />
      <line x1="120" y1="440" x2="600" y2="440" ${PATH_STYLE} />
      <line x1="120" y1="520" x2="600" y2="520" ${PATH_STYLE} />
      <path d="M 150 200 L 180 240 L 210 200 L 240 240 L 270 200" ${PATH_STYLE} />
      <path d="M 310 200 L 340 240 L 370 200 L 400 240 L 430 200" ${PATH_STYLE} />
      <path d="M 470 200 L 500 240 L 530 200 L 560 240 L 590 200" ${PATH_STYLE} />
      <circle cx="200" cy="320" r="18" ${PATH_STYLE} />
      <circle cx="200" cy="320" r="8" ${PATH_STYLE} />
      <circle cx="360" cy="400" r="22" ${PATH_STYLE} />
      <path d="M 360 380 L 360 360 M 380 400 L 400 400 M 360 420 L 360 440 M 340 400 L 320 400" ${PATH_STYLE} />
      <circle cx="500" cy="480" r="20" ${PATH_STYLE} />
      <path d="M 480 480 L 520 480 M 500 460 L 500 500" ${PATH_STYLE} />
      <line x1="140" y1="600" x2="140" y2="640" ${PATH_STYLE} />
      <line x1="180" y1="600" x2="180" y2="640" ${PATH_STYLE} />
      <line x1="270" y1="600" x2="270" y2="640" ${PATH_STYLE} />
      <line x1="320" y1="600" x2="320" y2="640" ${PATH_STYLE} />
      <line x1="370" y1="600" x2="370" y2="640" ${PATH_STYLE} />
      <line x1="450" y1="600" x2="450" y2="640" ${PATH_STYLE} />
      <line x1="570" y1="600" x2="570" y2="640" ${PATH_STYLE} />
    `,
  },
];

/** Emoji stickers shown in the sticker-tool tray. */
export const STICKERS = [
  "🌟",
  "⭐",
  "✨",
  "💖",
  "❤️",
  "🌸",
  "🌼",
  "🦋",
  "🐱",
  "🐶",
  "🐰",
  "🌈",
  "🍎",
  "🎈",
  "🎁",
  "☀️",
  "🌙",
  "☁️",
];

export const COLORS = [
  "#E11D48", // red
  "#EC4899", // pink
  "#F97316", // orange
  "#FACC15", // yellow
  "#22C55E", // green
  "#14B8A6", // teal
  "#3B82F6", // blue
  "#6366F1", // indigo
  "#A855F7", // purple
  "#92400E", // brown
  "#FFFFFF", // white (for highlights / eraser-look)
  "#1F2937", // near-black
];

export const BRUSH_SIZES = [
  { value: 4, label: "S" },
  { value: 10, label: "M" },
  { value: 20, label: "L" },
];
