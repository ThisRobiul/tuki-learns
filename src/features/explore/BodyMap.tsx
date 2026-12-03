import { useId } from 'react';
import type { VocabularyItem } from '../../content/vocabulary';
import type { Language } from '../../types';

const positions: Record<string, [number, number]> = {
  head: [160, 59],
  hair: [160, 26],
  eye: [145, 75],
  ear: [113, 81],
  nose: [160, 90],
  mouth: [160, 106],
  neck: [160, 136],
  shoulder: [115, 159],
  arm: [98, 193],
  elbow: [88, 222],
  wrist: [75, 252],
  hand: [68, 272],
  finger: [61, 284],
  chest: [160, 184],
  belly: [160, 232],
  waist: [160, 268],
  leg: [132, 316],
  knee: [132, 350],
  ankle: [130, 398],
  foot: [124, 418],
  toe: [110, 421],
  back: [160, 202],
  teeth: [160, 195],
  tongue: [160, 226],
};
const mainTargets = ['head', 'ear', 'hand', 'chest', 'belly', 'knee', 'foot'];

/** Original schematic illustration. All points also have full-size named buttons below. */
export default function BodyMap({
  items,
  selected,
  language,
  onSelect,
}: {
  items: VocabularyItem[];
  selected: VocabularyItem;
  language: Language;
  onSelect: (item: VocabularyItem) => void;
}) {
  const bn = language === 'bn';
  const titleId = useId();
  const target = selected.bodyTarget ?? 'head';
  const back = target === 'back';
  const mouth = target === 'teeth' || target === 'tongue';
  const coordinate = positions[target];
  const hotspots = items.filter((item) => {
    if (!item.bodyTarget) return false;
    return mouth
      ? ['teeth', 'tongue'].includes(item.bodyTarget)
      : back
        ? item.bodyTarget === 'back'
        : mainTargets.includes(item.bodyTarget);
  });
  return (
    <div className="explore-body-map">
      <div className="explore-body-caption">
        <span>
          {mouth
            ? bn
              ? 'মুখের ভেতর'
              : 'Inside the mouth'
            : back
              ? bn
                ? 'পেছন থেকে দেখি'
                : 'Back view'
              : bn
                ? 'সামনে থেকে দেখি'
                : 'Front view'}
        </span>
        <span>{bn ? 'নাম বেছে জায়গাটি দেখি' : 'Choose a name to find its place'}</span>
      </div>
      <svg
        viewBox="0 0 320 470"
        role="group"
        aria-labelledby={titleId}
        className="explore-body-svg"
      >
        <title id={titleId}>
          {bn ? 'শরীরের অঙ্গ চেনার সরল ছবি' : 'A simple body-part explorer'}
        </title>
        <ellipse cx="160" cy="438" rx="105" ry="13" fill="#c7ddd2" opacity=".6" />
        {mouth ? (
          <g aria-hidden="true">
            <circle cx="160" cy="213" r="119" fill="#f2c19c" />
            <path d="M68 185Q160 141 252 185Q248 290 160 302Q72 290 68 185Z" fill="#a65055" />
            <path
              d="M79 186Q160 155 241 186L230 213Q160 194 90 213Z"
              fill="#fffaf0"
              stroke="#dfdbd2"
              strokeWidth="2"
            />
            <path
              d="M104 177L109 207M133 169L135 202M160 166V200M187 169L185 202M216 177L211 207"
              stroke="#d3c9bd"
              strokeWidth="2"
            />
            <path
              d="M102 261Q103 221 160 220Q217 220 218 261Q195 294 160 294Q125 294 102 261Z"
              fill="#e18c91"
            />
            <path d="M160 232V258" stroke="#bc6976" strokeWidth="3" strokeLinecap="round" />
            <path
              d="M87 185Q160 158 233 185"
              fill="none"
              stroke="#c17e6b"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M126 273L121 391Q119 405 108 412Q99 426 120 428H143Q151 425 149 412L151 302L164 302L170 412Q167 426 178 428H202Q219 422 206 413L198 394L194 273Z"
              fill="#e9b28b"
              stroke="#c9916d"
              strokeWidth="2"
            />
            <path
              d="M111 155Q102 157 96 182L77 232L59 259Q51 274 58 284Q67 292 77 277L91 251L112 213L125 170M207 155Q218 157 224 182L243 232L261 259Q269 274 262 284Q253 292 243 277L229 251L208 213L195 170"
              fill="#e9b28b"
              stroke="#c9916d"
              strokeWidth="2"
            />
            <path
              d="M116 151Q160 132 204 151L223 179L206 193L201 277H119L114 193L96 179Z"
              fill="#e6b952"
            />
            <path d="M119 263H201L198 311H167L160 287L153 311H122Z" fill="#5d87a5" />
            <path d="M160 271V286" stroke="#426e8c" strokeWidth="3" />
            <rect x="141" y="115" width="38" height="36" rx="12" fill="#e9b28b" />
            <ellipse cx="113" cy="82" rx="10" ry="16" fill="#e9b28b" />
            <ellipse cx="207" cy="82" rx="10" ry="16" fill="#e9b28b" />
            <rect x="117" y="28" width="86" height="104" rx="43" fill="#f2c19c" />
            {back ? (
              <>
                <path
                  d="M116 79Q103 15 158 16Q218 14 205 83L194 121Q160 142 126 121Z"
                  fill="#56433c"
                />
                <path
                  d="M149 154Q160 160 172 154M160 171V235"
                  stroke="#d09e39"
                  strokeWidth="3"
                  fill="none"
                />
              </>
            ) : (
              <>
                <path
                  d="M117 66Q101 15 157 16Q216 14 204 66Q188 60 182 42Q156 67 117 66Z"
                  fill="#56433c"
                />
                <ellipse cx="143" cy="77" rx="7" ry="9" fill="#fffef7" />
                <ellipse cx="178" cy="77" rx="7" ry="9" fill="#fffef7" />
                <circle cx="144" cy="78" r="4" fill="#293847" />
                <circle cx="177" cy="78" r="4" fill="#293847" />
                <path
                  d="M160 79L156 92Q160 95 165 92"
                  stroke="#bf8769"
                  strokeWidth="2"
                  fill="none"
                />
                <path d="M147 105Q160 120 174 105Z" fill="#ad6266" />
                <ellipse cx="131" cy="96" rx="8" ry="5" fill="#e9a08a" />
                <ellipse cx="189" cy="96" rx="8" ry="5" fill="#e9a08a" />
                <path d="M149 163Q160 168 172 163" stroke="#fff0c4" strokeWidth="4" fill="none" />
              </>
            )}
            <path
              d="M62 269L59 277M69 271L65 281M258 269L261 277M251 271L255 281"
              stroke="#c9916d"
              strokeWidth="2"
            />
          </g>
        )}
        {hotspots.map((item) => {
          const point = positions[item.bodyTarget!];
          if (!point) return null;
          return (
            <g
              key={item.id}
              role="button"
              tabIndex={0}
              aria-label={item.name[language]}
              aria-pressed={item.id === selected.id}
              className="explore-body-point"
              onClick={() => onSelect(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect(item);
                }
              }}
            >
              <circle cx={point[0]} cy={point[1]} r="22" fill="transparent" />
              <circle
                className="explore-body-point-ring"
                cx={point[0]}
                cy={point[1]}
                r="11"
                fill="#fff"
                stroke="#27775f"
                strokeWidth="2"
              />
              <circle cx={point[0]} cy={point[1]} r="4" fill="#27775f" />
            </g>
          );
        })}
        {coordinate && (
          <g aria-hidden="true" pointerEvents="none">
            <circle
              cx={coordinate[0]}
              cy={coordinate[1]}
              r="20"
              fill="#ffe5a8"
              fillOpacity=".5"
              stroke="#a85224"
              strokeWidth="3"
              strokeDasharray="3 4"
            />
            <circle
              cx={coordinate[0]}
              cy={coordinate[1]}
              r="6"
              fill="#a85224"
              stroke="white"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>
      <p className="explore-body-note">
        {bn
          ? 'এটি অঙ্গের অবস্থান চেনার সরল ছবি। নিচের নামগুলো থেকেও বেছে নিতে পারো।'
          : 'This simple picture shows where body parts are. You can also choose any name below.'}
      </p>
    </div>
  );
}
