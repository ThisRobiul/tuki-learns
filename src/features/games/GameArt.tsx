import type { ArtKind } from './engine';

interface Props {
  kind: ArtKind;
  color?: string;
  className?: string;
}
const face = (
  <g fill="#29374c">
    <circle cx="43" cy="53" r="2.2" />
    <circle cx="57" cy="53" r="2.2" />
    <path d="M46 60q4 5 8 0" fill="none" stroke="#29374c" strokeWidth="2.2" strokeLinecap="round" />
  </g>
);
export default function GameArt({ kind, color, className = '' }: Props) {
  let art;
  switch (kind) {
    case 'apple':
      art = (
        <>
          <path
            d="M50 30c-18-17-35 1-29 23 5 20 16 28 29 22 14 6 25-2 30-22 5-21-12-40-30-23Z"
            fill={color || '#ed7763'}
          />
          <path
            d="M49 29q-3-12 4-17"
            fill="none"
            stroke="#856649"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M53 22q2-16 21-11-4 17-21 11" fill="#79a786" />
          <path d="M29 43q-4 8-1 16" stroke="#ffd1b8" strokeWidth="5" strokeLinecap="round" />
          {face}
        </>
      );
      break;
    case 'fish':
      art = (
        <>
          <path d="m76 48 15-15v36L76 56" fill="#d6a65a" />
          <ellipse cx="45" cy="52" rx="34" ry="24" fill={color || '#78abd5'} />
          <path d="m43 29 12-14 7 20M42 75l13 10 8-15" fill="#4a83b4" />
          <path
            d="M43 43q-10 10 0 19"
            fill="none"
            stroke="#b9ddf2"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="27" cy="47" r="3" fill="#2d3c54" />
          <path
            d="M21 58q4 4 8 0"
            fill="none"
            stroke="#2d3c54"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="28" r="4" fill="#b9ddf2" />
          <circle cx="19" cy="17" r="2.5" fill="#b9ddf2" />
        </>
      );
      break;
    case 'house':
      art = (
        <>
          <path d="M22 45h56v40H22z" fill={color || '#edc786'} />
          <path
            d="M11 46 50 13l39 33"
            fill="#e18671"
            stroke="#e18671"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path d="M43 61q0-8 8-8t8 8v24H43Z" fill="#a6c1b7" />
          <rect x="28" y="56" width="11" height="12" rx="3" fill="#fff9ec" />
          <rect x="63" y="56" width="10" height="12" rx="3" fill="#fff9ec" />
          <path d="M16 87h69" stroke="#b4a18a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="53" cy="70" r="1.5" fill="#466f66" />
        </>
      );
      break;
    case 'sun':
      art = (
        <>
          <g stroke={color || '#ecc057'} strokeWidth="6" strokeLinecap="round">
            <path d="M50 8v8m0 68v8M8 50h8m68 0h8M20 20l6 6m48 48 6 6M20 80l6-6m48-48 6-6" />
          </g>
          <circle cx="50" cy="50" r="27" fill={color || '#f3ce70'} />
          {face}
          <ellipse cx="35" cy="58" rx="4" ry="2.5" fill="#e9aa65" />
          <ellipse cx="65" cy="58" rx="4" ry="2.5" fill="#e9aa65" />
        </>
      );
      break;
    case 'bird':
      art = (
        <>
          <path d="m71 61 19 4-17 10" fill="#75a78d" />
          <path
            d="M73 48c-4-30-42-32-47-4-18 23-3 43 19 39 17-2 30-17 28-35"
            fill={color || '#9bbda0'}
          />
          <path d="M38 54q28-13 22 10-4 16-22-10" fill="#60957d" />
          <path d="m26 45-15 7 15 5" fill="#e7ad54" />
          <circle cx="35" cy="41" r="3" fill="#29374c" />
          <path d="m43 82-3 9m14-10 3 9" stroke="#9b7e55" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 'flower':
      art = (
        <>
          <path d="M50 54v37" stroke="#7ca78b" strokeWidth="6" strokeLinecap="round" />
          <path d="M47 79q-25 0-23-19 19-2 23 19m7 0q25 0 23-19-19-2-23 19" fill="#96b7a0" />
          <g fill={color || '#c7a1d6'}>
            <ellipse cx="50" cy="22" rx="13" ry="18" />
            <ellipse cx="72" cy="39" rx="18" ry="13" transform="rotate(-20 72 39)" />
            <ellipse cx="64" cy="62" rx="13" ry="18" transform="rotate(-35 64 62)" />
            <ellipse cx="36" cy="62" rx="13" ry="18" transform="rotate(35 36 62)" />
            <ellipse cx="28" cy="39" rx="18" ry="13" transform="rotate(20 28 39)" />
          </g>
          <circle cx="50" cy="43" r="15" fill="#f3d18c" />
          <circle cx="45" cy="42" r="2" fill="#5c4b56" />
          <circle cx="55" cy="42" r="2" fill="#5c4b56" />
          <path
            d="M47 49q3 3 6 0"
            stroke="#5c4b56"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
      break;
    case 'cat':
      art = (
        <>
          <path d="m22 40-3-27 25 17h13l23-17-2 28c18 44-77 53-56-1" fill={color || '#e9bd8c'} />
          <path d="m26 30-1-9 11 9m29 0 9-9-1 10" fill="#d89985" />
          <ellipse cx="50" cy="61" rx="15" ry="12" fill="#f7debb" />
          <path d="m46 55 4 4 4-4" fill="#b77c6e" />
          <path
            d="M50 59v5m-8 0q4 6 8 0 4 6 8 0"
            stroke="#6b554c"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="36" cy="47" r="3" fill="#4b4141" />
          <circle cx="64" cy="47" r="3" fill="#4b4141" />
          <path
            d="m15 53 16 4m-15 9 15-3m54-10-16 4m15 9-15-3"
            stroke="#a47e65"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
      break;
    case 'tree':
      art = (
        <>
          <path d="M44 53h13v38H44z" fill="#ab8c68" />
          <path
            d="M31 64C4 68 9 36 27 32c-2-29 44-31 49 0 29 12 17 42-8 35-13 12-26 6-37-3"
            fill={color || '#90b799'}
          />
          <path
            d="M51 74V40m0 17 13-8m-13 0-10-9"
            fill="none"
            stroke="#608f73"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M29 91h45" stroke="#c7d5ba" strokeWidth="5" strokeLinecap="round" />
          <circle cx="29" cy="49" r="4" fill="#bbd4ac" />
          <circle cx="70" cy="42" r="5" fill="#bbd4ac" />
        </>
      );
      break;
    case 'circle':
      art = <circle cx="50" cy="50" r="32" fill={color || '#eeaa84'} />;
      break;
    case 'square':
      art = <rect x="20" y="20" width="60" height="60" rx="2" fill={color || '#a294d1'} />;
      break;
    case 'triangle':
      art = (
        <path
          d="m50 15 36 66H14Z"
          fill={color || '#e8b64e'}
          stroke={color || '#e8b64e'}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
      break;
    case 'rectangle':
      art = <rect x="10" y="30" width="80" height="40" rx="2" fill={color || '#74a9b9'} />;
      break;
    case 'star':
      art = (
        <>
          <path
            d="m50 11 11 26 29 3-22 20 7 29-25-15-25 15 7-29-22-20 29-3Z"
            fill={color || '#edc75d'}
          />
          {face}
        </>
      );
      break;
    case 'heart':
      art = (
        <path
          d="M50 83C7 56 8 28 28 23c11-3 18 2 22 10 4-8 11-13 22-10 20 5 21 33-22 60"
          fill={color || '#dd8b9a'}
        />
      );
      break;
  }
  return (
    <svg
      className={`game-art ${className}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      {art}
    </svg>
  );
}
