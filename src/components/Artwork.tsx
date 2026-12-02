import { useId } from 'react';
export function Mascot({ className = '', happy = true }: { className?: string; happy?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="240"
      height="260"
      viewBox="0 0 240 260"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="120" cy="244" rx="73" ry="10" fill="#21334B" opacity=".09" />
      <path
        d="M63 100C25 23 48-18 78 23L105 85M133 84C130 5 174-18 182 37L173 112"
        fill="#F8C267"
      />
      <path
        d="M69 77C44 21 57 10 73 38L88 80M148 74C148 28 165 8 167 38L160 80"
        stroke="#EE927B"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M64 152Q25 172 39 214Q48 229 62 204M175 152Q214 161 205 199Q198 215 184 189"
        fill="#F6BD61"
      />
      <path
        d="M77 207L66 235Q63 246 86 245L105 235M145 232L164 245Q188 249 180 231L170 207"
        fill="#E9AA4C"
      />
      <rect x="59" y="133" width="126" height="106" rx="50" fill="#EAB354" />
      <rect x="77" y="147" width="93" height="80" rx="38" fill="#FFF0D1" />
      <path d="M28 118Q30 56 113 57Q196 54 206 119Q215 186 121 186Q26 186 28 118Z" fill="#FFD18A" />
      <path
        d="M57 127Q62 83 103 101Q119 108 131 100Q177 83 184 130Q190 170 121 170Q52 169 57 127"
        fill="#FFF6DF"
      />
      <ellipse cx="81" cy="122" rx="6" ry="8" fill="#24364C" />
      <ellipse cx="155" cy="122" rx="6" ry="8" fill="#24364C" />
      <ellipse cx="61" cy="141" rx="13" ry="7" fill="#F09A7A" />
      <ellipse cx="174" cy="141" rx="13" ry="7" fill="#F09A7A" />
      <path d="M113 137L120 142L127 137" fill="#CC784E" />
      {happy ? (
        <path d="M106 148Q120 165 135 148" fill="#C2664C" />
      ) : (
        <path d="M108 150Q121 158 133 149" stroke="#9D6244" strokeWidth="4" strokeLinecap="round" />
      )}
      <path d="M74 186L118 196L161 180L166 217L121 231L76 219Z" fill="#558F80" />
      <path d="M118 196L121 230" stroke="#F3EAD9" strokeWidth="3" />
      <path
        d="M81 194L106 200M83 202L108 209M135 198L153 192M136 206L155 199"
        stroke="#C9E2C5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function HeroScene() {
  const id = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="hero-scene"
      fill="none"
      viewBox="0 0 600 340"
      role="img"
      aria-label="টুকি খরগোশ বই পড়ছে, পাশে রংধনু, গাছ ও অক্ষর"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#D8EDE0" />
          <stop offset="1" stopColor="#E8EFE2" />
        </linearGradient>
        <filter id={`${id}-s`} x="-30%" y="-30%" width="170%" height="170%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#466A65" floodOpacity=".10" />
        </filter>
      </defs>
      <ellipse cx="339" cy="187" rx="219" ry="143" fill={`url(#${id}-bg)`} />
      <path d="M137 192A91 91 0 0 1 319 192" stroke="#F5BA83" strokeWidth="16" />
      <path d="M156 191A72 72 0 0 1 300 191" stroke="#FFF2CD" strokeWidth="15" />
      <path d="M175 191A53 53 0 0 1 281 191" stroke="#9FCBBD" strokeWidth="14" />
      <path d="M118 196H223" stroke="#fff" strokeWidth="34" strokeLinecap="round" />
      <path d="M139 180H194" stroke="#fff" strokeWidth="28" strokeLinecap="round" />
      <path d="M427 88H502" stroke="#fff" strokeWidth="23" strokeLinecap="round" />
      <path d="M444 76H481" stroke="#fff" strokeWidth="25" strokeLinecap="round" />
      <ellipse cx="363" cy="294" rx="188" ry="18" fill="#D4E4D6" />
      <g transform="translate(232 15) scale(1.1)">
        <Mascot />
      </g>
      <g transform="rotate(-12 158 260)" filter={`url(#${id}-s)`}>
        <rect x="99" y="212" width="91" height="87" rx="21" fill="#F7C776" />
        <rect x="109" y="220" width="72" height="67" rx="15" fill="#FFDEA1" />
        <text x="144" y="271" textAnchor="middle" fontSize="48" fontWeight="700" fill="#AB7040">
          অ
        </text>
      </g>
      <g transform="rotate(10 503 254)" filter={`url(#${id}-s)`}>
        <rect x="460" y="216" width="70" height="71" rx="16" fill="#A69DCB" />
        <rect x="467" y="220" width="57" height="57" rx="12" fill="#C4BAE9" />
        <text x="496" y="265" textAnchor="middle" fontSize="42" fontWeight="700" fill="#FFF">
          A
        </text>
      </g>
      <path d="M535 250V158" stroke="#6E9782" strokeWidth="5" />
      <path
        d="M536 197Q489 189 506 158Q537 164 536 197M537 179Q576 166 562 143Q534 152 537 179M536 225Q576 220 564 192Q535 201 536 225"
        fill="#90BA98"
      />
      <path d="M510 247H560L551 293H519Z" fill="#ED9E79" />
      <path d="M504 247H566" stroke="#F6B792" strokeWidth="9" strokeLinecap="round" />
      <g fill="#DFB34E">
        <path d="m210 48 6 13 14 2-10 10 2 14-12-7-13 7 3-14-10-10 14-2Z" />
        <path d="m493 135 4 8 9 2-6 6 1 9-8-4-8 4 2-9-7-6 9-2Z" />
      </g>
      <path
        d="M395 50l4-10m5 16 10-5M97 158l-8-5m13-4-3-9"
        stroke="#9DB8AD"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="200" cy="313" r="5" fill="#ECA58C" />
      <circle cx="465" cy="35" r="4" fill="#AFA2D1" />
    </svg>
  );
}
export function SubjectArt({ kind }: { kind: string }) {
  const shared = {
    viewBox: '0 0 112 100',
    fill: 'none',
    className: 'subject-art',
    'aria-hidden': true as const,
  };
  switch (kind) {
    case 'bangla':
      return (
        <svg {...shared}>
          <rect
            x="17"
            y="17"
            width="62"
            height="68"
            rx="14"
            fill="#F5B28F"
            transform="rotate(-12 17 17)"
          />
          <rect
            x="27"
            y="20"
            width="62"
            height="67"
            rx="14"
            fill="#FFE2C4"
            transform="rotate(8 27 20)"
          />
          <text x="64" y="71" textAnchor="middle" fontSize="51" fontWeight="700" fill="#C86744">
            অ
          </text>
          <path d="m93 15 2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1Z" fill="#EBC36C" />
        </svg>
      );
    case 'english':
      return (
        <svg {...shared}>
          <rect
            x="9"
            y="28"
            width="55"
            height="58"
            rx="13"
            fill="#BFB0EC"
            transform="rotate(-10 9 28)"
          />
          <text x="38" y="72" textAnchor="middle" fontSize="42" fontWeight="700" fill="#fff">
            A
          </text>
          <rect
            x="55"
            y="13"
            width="49"
            height="52"
            rx="12"
            fill="#E3D7F8"
            transform="rotate(9 55 13)"
          />
          <text x="78" y="58" textAnchor="middle" fontSize="38" fontWeight="700" fill="#8261B8">
            b
          </text>
        </svg>
      );
    case 'math':
      return (
        <svg {...shared}>
          <rect
            x="30"
            y="6"
            width="58"
            height="82"
            rx="15"
            fill="#8CB5DD"
            transform="rotate(8 30 6)"
          />
          <rect x="36" y="19" width="41" height="23" rx="6" fill="#E3F2F7" />
          <text x="56" y="37" textAnchor="middle" fontSize="19" fill="#40769D">
            ১২৩
          </text>
          {[0, 1, 2].map((y) =>
            [0, 1, 2].map((x) => (
              <rect
                key={`${x}${y}`}
                x={34 + x * 15}
                y={49 + y * 11}
                width="10"
                height="7"
                rx="3"
                fill={x === 2 ? '#FDE1A3' : '#E2F0F7'}
              />
            )),
          )}
          <path d="M15 29v16m-8-8h16" stroke="#619AC3" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'writing':
      return (
        <svg {...shared}>
          <rect x="16" y="20" width="65" height="70" rx="13" fill="#C9E4D5" />
          <path
            d="M27 40h42M27 54h42M27 68h30"
            stroke="#93BEA7"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <g transform="rotate(32 77 40)">
            <rect x="69" y="2" width="17" height="65" rx="5" fill="#E9BA64" />
            <path d="M69 62l8 20 9-20" fill="#F2DAB0" />
            <path d="m74 73 3 9 4-9" fill="#596E58" />
            <path d="M70 15h15" stroke="#FFF0D3" strokeWidth="7" />
          </g>
        </svg>
      );
    case 'drawing':
      return (
        <svg {...shared}>
          <path
            d="M54 12C9 8-8 69 35 86C55 94 72 84 66 71C60 59 92 73 101 51C113 23 80 8 54 12"
            fill="#F5BDCF"
          />
          <circle cx="36" cy="33" r="9" fill="#F0C56F" />
          <circle cx="22" cy="54" r="8" fill="#99C9AF" />
          <circle cx="37" cy="74" r="8" fill="#8AB6D9" />
          <circle cx="63" cy="28" r="8" fill="#B49AD6" />
          <path d="M88 90 70 48" stroke="#B58C64" strokeWidth="8" strokeLinecap="round" />
          <path d="M70 51Q52 46 61 28Q82 35 70 51" fill="#D77598" />
        </svg>
      );
    default:
      return (
        <svg {...shared}>
          <circle cx="56" cy="44" r="34" fill="#A4CABC" />
          <path
            d="m40 14 5 14 14 4 6 12-14 7-3 22-14-14 1-14-10-9M74 19l-5 13 11 14 7 2M70 61l7 11"
            stroke="#E0EAD0"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <path d="M57 81v11M37 94h40" stroke="#C09958" strokeWidth="7" strokeLinecap="round" />
          <path
            d="M20 6Q-2 54 33 80Q74 108 100 55"
            stroke="#E9C778"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
