import React from 'react';

export function DashboardBannerIllustration() {
  return (
    <div className="hidden xl:block w-[255px] h-[106px] -my-3.5 shrink-0 pointer-events-none select-none" aria-hidden="true">
      <svg viewBox="0 0 306 126" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="dashCardFrameGrad" x1="68" y1="16" x2="232" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f5679" />
            <stop offset="100%" stopColor="#1a6f9c" />
          </linearGradient>
          <linearGradient id="dashCardInnerGrad" x1="74" y1="22" x2="226" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#eef6fa" />
          </linearGradient>
          <linearGradient id="dashLeafTint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d90be" />
            <stop offset="100%" stopColor="#0f5679" />
          </linearGradient>
          <linearGradient id="dashGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="dashBannerShadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#052030" floodOpacity="0.14" />
          </filter>
        </defs>

        <ellipse cx="154" cy="114" rx="116" ry="8" fill="#add3e7" fillOpacity="0.65" />
        <ellipse cx="154" cy="113" rx="88" ry="5" fill="#75b4d6" fillOpacity="0.4" />

        <path d="M46 102C34 89 32 70 42 56C51 68 53 87 46 102Z" fill="url(#dashLeafTint)" fillOpacity="0.72" />
        <path d="M56 104C48 93 49 79 58 70C64 80 63 94 56 104Z" fill="#1a6f9c" fillOpacity="0.62" />
        <path d="M262 101C274 87 274 66 262 52C253 66 253 86 262 101Z" fill="url(#dashLeafTint)" fillOpacity="0.78" />
        <path d="M251 104C259 93 258 79 249 69C243 79 244 94 251 104Z" fill="#0f5679" fillOpacity="0.62" />

        <g filter="url(#dashBannerShadow)">
          <rect x="70" y="18" width="166" height="86" rx="12" fill="url(#dashCardFrameGrad)" />
          <rect x="76" y="24" width="154" height="74" rx="8" fill="url(#dashCardInnerGrad)" />
          <rect x="76" y="24" width="154" height="11" rx="4" fill="#FFFFFF" />
          <circle cx="84" cy="29.5" r="2" fill="#F87171" />
          <circle cx="91" cy="29.5" r="2" fill="#FBBF24" />
          <circle cx="98" cy="29.5" r="2" fill="#34D399" />
          <rect x="108" y="27.5" width="54" height="4" rx="2" fill="#d5e9f3" />

          <rect x="83" y="40" width="82" height="53" rx="6" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <rect x="89" y="46" width="38" height="3.5" rx="1.75" fill="#0f5679" />
          <rect x="89" y="54" width="68" height="5" rx="2.5" fill="#0ea5e9" />
          <rect x="89" y="62.5" width="56" height="5" rx="2.5" fill="#1a6f9c" />
          <rect x="89" y="71" width="42" height="5" rx="2.5" fill="#0f5679" />
          <rect x="89" y="79.5" width="28" height="5" rx="2.5" fill="#10b981" />

          <rect x="170" y="40" width="53" height="25" rx="5" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <rect x="175" y="45" width="22" height="3" rx="1.5" fill="#75b4d6" />
          <path d="M175 59L184 54L192 56L202 48L216 45" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="216" cy="45" r="2.2" fill="#10B981" />

          <rect x="170" y="69" width="53" height="24" rx="5" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1" />
          <circle cx="181" cy="81" r="6" fill="#10B981" />
          <path d="M178.5 81L180.3 82.8L183.8 79.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="191" y="76" width="24" height="3.5" rx="1.75" fill="#059669" />
          <rect x="191" y="82.5" width="16" height="3" rx="1.5" fill="#6EE7B7" />
        </g>

        <g filter="url(#dashBannerShadow)">
          <rect x="34" y="16" width="56" height="34" rx="9" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1.2" />
          <circle cx="50" cy="33" r="9" stroke="#d5e9f3" strokeWidth="3.2" />
          <path d="M50 24A9 9 0 1 1 42 29" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
          <text x="63" y="32" fill="#059669" fontFamily="Roboto, sans-serif" fontSize="8.5" fontWeight="800">94%</text>
          <rect x="63" y="35.5" width="20" height="3" rx="1.5" fill="#75b4d6" />
        </g>

        <g filter="url(#dashBannerShadow)">
          <rect x="44" y="58" width="46" height="44" rx="8" fill="#FFFFFF" stroke="#add3e7" strokeWidth="1.4" />
          <circle cx="67" cy="73" r="7" fill="#eef6fa" />
          <circle cx="67" cy="71" r="2.8" fill="#0f5679" />
          <path d="M61.5 78.5C61.5 76 64 74.5 67 74.5C70 74.5 72.5 76 72.5 78.5" fill="#0f5679" />
          <rect x="52" y="85" width="30" height="3.2" rx="1.6" fill="#0f5679" />
          <rect x="56" y="91" width="22" height="2.8" rx="1.4" fill="#10B981" />
        </g>

        <g filter="url(#dashBannerShadow)">
          <rect x="176" y="9" width="74" height="24" rx="12" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M188 15L189.4 17.9L192.6 18.4L190.3 20.6L190.8 23.8L188 22.3L185.2 23.8L185.7 20.6L183.4 18.4L186.6 17.9L188 15Z" fill="url(#dashGoldGrad)" />
          <rect x="197" y="17.5" width="42" height="3.5" rx="1.75" fill="#0f5679" />
          <rect x="197" y="23" width="28" height="2.5" rx="1.25" fill="#10B981" />
        </g>

        <g filter="url(#dashBannerShadow)">
          <rect x="206" y="58" width="46" height="44" rx="9" fill="#FFFFFF" stroke="#add3e7" strokeWidth="1.5" />
          <rect x="206" y="58" width="46" height="12" rx="6" fill="#0f5679" />
          <rect x="215" y="55" width="4" height="6" rx="2" fill="#3d90be" />
          <rect x="239" y="55" width="4" height="6" rx="2" fill="#3d90be" />
          <circle cx="229" cy="84" r="9" fill="#ECFDF5" />
          <path d="M225 84L227.8 86.8L233.5 81" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

export function CandidatesBannerIllustration() {
  return (
    <div className="hidden xl:block w-[255px] h-[106px] -my-3.5 shrink-0 pointer-events-none select-none" aria-hidden="true">
      <svg viewBox="0 0 306 126" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="atsCardFrameGrad" x1="68" y1="16" x2="232" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f5679" />
            <stop offset="100%" stopColor="#1a6f9c" />
          </linearGradient>
          <linearGradient id="atsCardInnerGrad" x1="74" y1="22" x2="226" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#eef6fa" />
          </linearGradient>
          <linearGradient id="atsLeafTint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d90be" />
            <stop offset="100%" stopColor="#0f5679" />
          </linearGradient>
          <linearGradient id="atsGoldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="atsBannerShadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#052030" floodOpacity="0.14" />
          </filter>
        </defs>

        <ellipse cx="154" cy="114" rx="116" ry="8" fill="#add3e7" fillOpacity="0.65" />
        <ellipse cx="154" cy="113" rx="88" ry="5" fill="#75b4d6" fillOpacity="0.4" />

        <path d="M46 102C34 89 32 70 42 56C51 68 53 87 46 102Z" fill="url(#atsLeafTint)" fillOpacity="0.72" />
        <path d="M56 104C48 93 49 79 58 70C64 80 63 94 56 104Z" fill="#1a6f9c" fillOpacity="0.62" />
        <path d="M262 101C274 87 274 66 262 52C253 66 253 86 262 101Z" fill="url(#atsLeafTint)" fillOpacity="0.78" />
        <path d="M251 104C259 93 258 79 249 69C243 79 244 94 251 104Z" fill="#0f5679" fillOpacity="0.62" />

        <g filter="url(#atsBannerShadow)">
          <rect x="70" y="18" width="166" height="86" rx="12" fill="url(#atsCardFrameGrad)" />
          <rect x="76" y="24" width="154" height="74" rx="8" fill="url(#atsCardInnerGrad)" />
          <rect x="76" y="24" width="154" height="11" rx="4" fill="#FFFFFF" />
          <circle cx="84" cy="29.5" r="2" fill="#F87171" />
          <circle cx="91" cy="29.5" r="2" fill="#FBBF24" />
          <circle cx="98" cy="29.5" r="2" fill="#34D399" />
          <rect x="108" y="27.5" width="52" height="4" rx="2" fill="#d5e9f3" />

          <rect x="83" y="40" width="76" height="26" rx="5" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <circle cx="96" cy="53" r="8" fill="#eef6fa" />
          <circle cx="96" cy="50.5" r="3.2" fill="#0f5679" />
          <path d="M90 58.5C90 56 92.7 54.5 96 54.5C99.3 54.5 102 56 102 58.5" fill="#0f5679" />
          <rect x="109" y="46.5" width="42" height="4" rx="2" fill="#082f44" />
          <rect x="109" y="53.5" width="28" height="3" rx="1.5" fill="#3d90be" />
          <rect x="109" y="59" width="20" height="3" rx="1.5" fill="#10B981" />

          <rect x="83" y="71" width="44" height="22" rx="4" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <rect x="87" y="75" width="18" height="3" rx="1.5" fill="#1a6f9c" />
          <circle cx="90" cy="84.5" r="2.8" fill="#3d90be" />
          <rect x="96" y="83" width="24" height="3" rx="1.5" fill="#94A3B8" />

          <rect x="131" y="71" width="44" height="22" rx="4" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <rect x="135" y="75" width="20" height="3" rx="1.5" fill="#0f5679" />
          <circle cx="138" cy="84.5" r="2.8" fill="#1a6f9c" />
          <rect x="144" y="83" width="24" height="3" rx="1.5" fill="#94A3B8" />

          <rect x="179" y="71" width="44" height="22" rx="4" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1" />
          <rect x="183" y="75" width="18" height="3" rx="1.5" fill="#10B981" />
          <circle cx="186" cy="84.5" r="2.8" fill="#10B981" />
          <rect x="192" y="83" width="24" height="3" rx="1.5" fill="#059669" />
        </g>

        <g filter="url(#atsBannerShadow)">
          <rect x="42" y="42" width="46" height="60" rx="8" fill="#FFFFFF" stroke="#add3e7" strokeWidth="1.5" />
          <rect x="57" y="38" width="16" height="6" rx="3" fill="#0f5679" />
          <rect x="50" y="49" width="30" height="19" rx="4" fill="#eef6fa" />
          <circle cx="65" cy="56" r="3.8" fill="#0f5679" />
          <path d="M58 65.5C58 62.5 61.1 61 65 61C68.9 61 72 62.5 72 65.5" fill="#0f5679" />
          <circle cx="51" cy="75" r="2.6" fill="#10B981" />
          <rect x="57" y="73.5" width="22" height="3" rx="1.5" fill="#3d90be" />
          <circle cx="51" cy="84" r="2.6" fill="#10B981" />
          <rect x="57" y="82.5" width="18" height="3" rx="1.5" fill="#75b4d6" />
          <circle cx="51" cy="93" r="2.6" fill="#0f5679" />
          <rect x="57" y="91.5" width="20" height="3" rx="1.5" fill="#CBD5E1" />
        </g>

        <g filter="url(#atsBannerShadow)">
          <rect x="34" y="10" width="52" height="30" rx="8" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1.2" />
          <circle cx="49" cy="25" r="8.5" stroke="#d5e9f3" strokeWidth="3.2" />
          <path d="M49 16.5A8.5 8.5 0 1 1 41.2 21.6" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
          <text x="61" y="24" fill="#059669" fontFamily="Roboto, sans-serif" fontSize="8.5" fontWeight="800">94%</text>
          <rect x="61" y="27.5" width="19" height="2.8" rx="1.4" fill="#75b4d6" />
        </g>

        <g filter="url(#atsBannerShadow)">
          <rect x="174" y="9" width="76" height="24" rx="12" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M185 16L186.3 18.7L189.3 19.1L187.1 21.2L187.6 24.2L185 22.8L182.4 24.2L182.9 21.2L180.7 19.1L183.7 18.7L185 16Z" fill="url(#atsGoldStar)" />
          <path d="M198 16L199.3 18.7L202.3 19.1L200.1 21.2L200.6 24.2L198 22.8L195.4 24.2L195.9 21.2L193.7 19.1L196.7 18.7L198 16Z" fill="url(#atsGoldStar)" />
          <path d="M211 16L212.3 18.7L215.3 19.1L213.1 21.2L213.6 24.2L211 22.8L208.4 24.2L208.9 21.2L206.7 19.1L209.7 18.7L211 16Z" fill="url(#atsGoldStar)" />
          <path d="M224 16L225.3 18.7L228.3 19.1L226.1 21.2L226.6 24.2L224 22.8L221.4 24.2L221.9 21.2L219.7 19.1L222.7 18.7L224 16Z" fill="url(#atsGoldStar)" />
          <path d="M237 16L238.3 18.7L241.3 19.1L239.1 21.2L239.6 24.2L237 22.8L234.4 24.2L234.9 21.2L232.7 19.1L235.7 18.7L237 16Z" fill="url(#atsGoldStar)" />
        </g>

        <g filter="url(#atsBannerShadow)">
          <path d="M235 88L249 102" stroke="#082f44" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M235 88L249 102" stroke="#0f5679" strokeWidth="3" strokeLinecap="round" />
          <circle cx="220" cy="73" r="20" fill="#FFFFFF" stroke="#0f5679" strokeWidth="4" />
          <circle cx="220" cy="73" r="14" fill="#eef6fa" />
          <circle cx="220" cy="69" r="4.5" fill="#0f5679" />
          <path d="M212 81C212 77 215.6 74.8 220 74.8C224.4 74.8 228 77 228 81" fill="#1a6f9c" />
          <circle cx="234" cy="59" r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M231.5 59L233.2 60.7L236.5 57.3" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

export function TalentPoolBannerIllustration() {
  return (
    <div className="hidden xl:block w-[255px] h-[106px] -my-3.5 shrink-0 pointer-events-none select-none" aria-hidden="true">
      <svg viewBox="0 0 306 126" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="poolCardFrameGrad" x1="68" y1="16" x2="232" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f5679" />
            <stop offset="100%" stopColor="#1a6f9c" />
          </linearGradient>
          <linearGradient id="poolCardInnerGrad" x1="74" y1="22" x2="226" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#eef6fa" />
          </linearGradient>
          <linearGradient id="poolLeafTint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d90be" />
            <stop offset="100%" stopColor="#0f5679" />
          </linearGradient>
          <linearGradient id="poolGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="poolBannerShadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#052030" floodOpacity="0.14" />
          </filter>
        </defs>

        <ellipse cx="154" cy="114" rx="116" ry="8" fill="#add3e7" fillOpacity="0.65" />
        <ellipse cx="154" cy="113" rx="88" ry="5" fill="#75b4d6" fillOpacity="0.4" />

        <path d="M46 102C34 89 32 70 42 56C51 68 53 87 46 102Z" fill="url(#poolLeafTint)" fillOpacity="0.72" />
        <path d="M56 104C48 93 49 79 58 70C64 80 63 94 56 104Z" fill="#1a6f9c" fillOpacity="0.62" />
        <path d="M262 101C274 87 274 66 262 52C253 66 253 86 262 101Z" fill="url(#poolLeafTint)" fillOpacity="0.78" />
        <path d="M251 104C259 93 258 79 249 69C243 79 244 94 251 104Z" fill="#0f5679" fillOpacity="0.62" />

        <g filter="url(#poolBannerShadow)">
          <rect x="70" y="18" width="166" height="86" rx="12" fill="url(#poolCardFrameGrad)" />
          <rect x="76" y="24" width="154" height="74" rx="8" fill="url(#poolCardInnerGrad)" />
          <rect x="76" y="24" width="154" height="11" rx="4" fill="#FFFFFF" />
          <circle cx="84" cy="29.5" r="2" fill="#F87171" />
          <circle cx="91" cy="29.5" r="2" fill="#FBBF24" />
          <circle cx="98" cy="29.5" r="2" fill="#34D399" />
          <rect x="108" y="27.5" width="52" height="4" rx="2" fill="#d5e9f3" />

          <rect x="83" y="40" width="45" height="53" rx="5" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <circle cx="105.5" cy="53" r="7" fill="#eef6fa" />
          <circle cx="105.5" cy="51" r="2.6" fill="#0f5679" />
          <path d="M100 58C100 55.8 102.5 54.5 105.5 54.5C108.5 54.5 111 55.8 111 58" fill="#0f5679" />
          <rect x="90" y="65" width="31" height="3.2" rx="1.6" fill="#0f5679" />
          <rect x="93" y="71" width="25" height="2.8" rx="1.4" fill="#75b4d6" />
          <rect x="92" y="81" width="27" height="6" rx="3" fill="#ECFDF5" />
          <rect x="97" y="83" width="17" height="2" rx="1" fill="#10B981" />

          <rect x="132" y="40" width="45" height="53" rx="5" fill="#FFFFFF" stroke="#add3e7" strokeWidth="1" />
          <circle cx="154.5" cy="53" r="7" fill="#FEF3C7" />
          <circle cx="154.5" cy="51" r="2.6" fill="#D97706" />
          <path d="M149 58C149 55.8 151.5 54.5 154.5 54.5C157.5 54.5 160 55.8 160 58" fill="#D97706" />
          <rect x="139" y="65" width="31" height="3.2" rx="1.6" fill="#0f5679" />
          <rect x="142" y="71" width="25" height="2.8" rx="1.4" fill="#75b4d6" />
          <rect x="141" y="81" width="27" height="6" rx="3" fill="#eef6fa" />
          <rect x="146" y="83" width="17" height="2" rx="1" fill="#0f5679" />

          <rect x="181" y="40" width="42" height="53" rx="5" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1" />
          <circle cx="202" cy="53" r="7" fill="#ECFDF5" />
          <circle cx="202" cy="51" r="2.6" fill="#059669" />
          <path d="M196.5 58C196.5 55.8 199 54.5 202 54.5C205 54.5 207.5 55.8 207.5 58" fill="#059669" />
          <rect x="188" y="65" width="28" height="3.2" rx="1.6" fill="#0f5679" />
          <rect x="191" y="71" width="22" height="2.8" rx="1.4" fill="#75b4d6" />
          <rect x="190" y="81" width="24" height="6" rx="3" fill="#ECFDF5" />
          <rect x="194" y="83" width="16" height="2" rx="1" fill="#10B981" />
        </g>

        <g filter="url(#poolBannerShadow)">
          <rect x="38" y="46" width="48" height="54" rx="10" fill="#FFFFFF" stroke="#add3e7" strokeWidth="1.5" />
          <ellipse cx="62" cy="60" rx="13" ry="4.5" fill="#0f5679" />
          <path d="M49 60V69C49 71.5 54.8 73.5 62 73.5C69.2 73.5 75 71.5 75 69V60" fill="#1a6f9c" />
          <path d="M49 69V78C49 80.5 54.8 82.5 62 82.5C69.2 82.5 75 80.5 75 78V69" fill="#3d90be" />
          <path d="M49 78V87C49 89.5 54.8 91.5 62 91.5C69.2 91.5 75 89.5 75 87V78" fill="#75b4d6" />
        </g>

        <g filter="url(#poolBannerShadow)">
          <rect x="34" y="12" width="54" height="28" rx="8" fill="#FFFFFF" stroke="#d5e9f3" strokeWidth="1.2" />
          <circle cx="49" cy="26" r="8" stroke="#d5e9f3" strokeWidth="3" />
          <path d="M49 18A8 8 0 1 1 42 22.5" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
          <text x="61" y="25" fill="#059669" fontFamily="Roboto, sans-serif" fontSize="8.5" fontWeight="800">93%</text>
          <rect x="61" y="28.5" width="19" height="2.8" rx="1.4" fill="#75b4d6" />
        </g>

        <g filter="url(#poolBannerShadow)">
          <rect x="174" y="9" width="76" height="24" rx="12" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M186 15L187.4 17.9L190.6 18.4L188.3 20.6L188.8 23.8L186 22.3L183.2 23.8L183.7 20.6L181.4 18.4L184.6 17.9L186 15Z" fill="url(#poolGoldGrad)" />
          <rect x="195" y="17.5" width="44" height="3.5" rx="1.75" fill="#0f5679" />
          <rect x="195" y="23" width="30" height="2.5" rx="1.25" fill="#F59E0B" />
        </g>

        <g filter="url(#poolBannerShadow)">
          <circle cx="226" cy="76" r="18" fill="#FFFFFF" stroke="#0f5679" strokeWidth="3.5" />
          <circle cx="226" cy="76" r="13" fill="#eef6fa" />
          <path d="M220 76.5L224.2 80.7L232.5 72" stroke="#10B981" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}
