import {
  Braces,
  CodeXml,
  Database,
  GalleryHorizontal,
  Calculator,
  Palette,
  PanelsTopLeft,
  Terminal,
  type LucideIcon,
} from 'lucide-react';

const topics: Record<string, [LucideIcon, string, string]> = {
  'html-css': [CodeXml, '#bdb4ff', '#392b8b'],
  'uklady-css': [PanelsTopLeft, '#afebde', '#084c4b'],
  javascript: [Braces, '#ffda82', '#70390f'],
  'php-sql': [Terminal, '#f9b9d1', '#752951'],
  'relacyjne-bazy': [Database, '#c7f781', '#2a5016'],
  'grafika-rastrowa': [Palette, '#a6dcff', '#153c7e'],
  'kalkulatory-js': [Calculator, '#ffc397', '#7d3020'],
  'galerie-js': [GalleryHorizontal, '#d7b4ff', '#4d2481'],
};
export function CourseArt({ id }: { id: string }) {
  const [Icon, fill, ink] = topics[id] ?? topics['html-css']!;
  return (
    <svg
      viewBox="0 0 128 88"
      aria-hidden="true"
      className="course-art"
      fill="none"
      stroke={ink}
      strokeWidth="2.4"
    >
      <path fill={fill} d="M8 44Q11 2 65 4T120 44Q121 81 63 83T8 44Z" />

      <g strokeLinejoin="round" strokeLinecap="round">
        {id === 'relacyjne-bazy' ? (
          <g transform="rotate(6,64,44)">
            <path fill={ink} d="M25 29v34a23 9 0 0 0 46 0V29Z" />
            <path fill="#fff" d="M21 25v34a23 9 0 0 0 46 0V25Z" />
            <ellipse fill={fill} cx="44" cy="25" rx="23" ry="9" />
            <path d="M21 36a23 9 0 0 0 46 0M21 47a23 9 0 0 0 46 0" />
            <rect x="61" y="34" width="43" height="30" rx="4" fill="white" />
            <path d="M61 44h43m-43 10h43m-26-20v30" />
          </g>
        ) : id === 'javascript' ? (
          <g transform="rotate(-9,64,44)">
            <rect x="29" y="20" width="65" height="49" rx="9" fill={ink} />
            <rect x="25" y="16" width="65" height="49" rx="9" fill="white" />
            <Icon x={35} y={22} width={40} height={38} color={ink} strokeWidth={2} />
            <path d="m75 41 29 13-12 3 7 11-7 4-7-11-7 9Z" fill={fill} />
          </g>
        ) : id === 'php-sql' ? (
          <g transform="rotate(6,64,44)">
            <rect x="24" y="21" width="69" height="50" rx="7" fill={ink} />
            <rect x="21" y="17" width="69" height="50" rx="7" fill="white" />
            <path d="m32 30 9 8-9 8m14 0h9" strokeWidth="4" />
            <path d="M61 37v26a21 8 0 0 0 42 0V37Z" fill={fill} />
            <ellipse cx="82" cy="37" rx="21" ry="8" fill="white" />
            <path d="M61 50a21 8 0 0 0 42 0" />
          </g>
        ) : (
          <g transform="rotate(-8,64,44)">
            <rect x="34" y="21" width="65" height="51" rx="7" fill={ink} />
            <rect x="30" y="17" width="65" height="51" rx="7" fill="#fff" />
            <path d="M30 30h65M37 24h3m4 0h3m4 0h3" />
            <Icon x={48} y={34} width={30} height={30} color={ink} strokeWidth={2} />
          </g>
        )}
      </g>
      <path d="M104 9q0 12 12 12-12 0-12 12 0-12-12-12 12 0 12-12Z" fill="#fff" />
      <circle cx="18" cy="61" r="4" fill="#fff" />
    </svg>
  );
}
