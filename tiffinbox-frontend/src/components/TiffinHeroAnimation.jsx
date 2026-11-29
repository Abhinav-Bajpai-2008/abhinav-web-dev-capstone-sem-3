import { useState } from 'react'
import './TiffinHeroAnimation.css'

export default function TiffinHeroAnimation({
  statusText = 'Hot, home-cooked 3-tier dabbas on the daily route!',
}) {
  const [imageError, setImageError] = useState(false)

  return (
    <div className="tiffin-hero-stage" role="img" aria-label="Animated SpideyDabba LEGO courier carrying a hot three-tier steel tiffin">
      <svg className="tiffin-skyline" viewBox="0 0 900 260" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="skyGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F5F4F0" />
            <stop offset="1" stopColor="#E3E0D8" />
          </linearGradient>
        </defs>
        <rect width="900" height="260" fill="url(#skyGlow)" />
        <circle cx="745" cy="54" r="28" fill="#E4311A" opacity="0.22" />
        <g className="tiffin-city">
          <rect x="18" y="128" width="82" height="132" rx="4" />
          <rect x="108" y="92" width="98" height="168" rx="4" />
          <rect x="218" y="145" width="70" height="115" rx="4" />
          <rect x="304" y="78" width="108" height="182" rx="4" />
          <rect x="426" y="119" width="82" height="141" rx="4" />
          <rect x="520" y="64" width="112" height="196" rx="4" />
          <rect x="650" y="137" width="70" height="123" rx="4" />
          <rect x="736" y="102" width="142" height="158" rx="4" />
        </g>
        <g className="tiffin-windows" fill="#f3cd72" opacity="0.72">
          {[145, 185, 225].map((y) => [128, 168, 208, 248].map((x) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="8" height="10" rx="2" />
          )))}
        </g>

        <g className="tiffin-pin pin-kitchen" aria-label="Kitchen Hub">
          <text x="108" y="86" textAnchor="middle">KITCHEN HUB</text>
          <circle cx="108" cy="104" r="8" />
          <circle className="pin-pulse" cx="108" cy="104" r="14" />
        </g>
        <g className="tiffin-pin pin-route" aria-label="In Transit">
          <text x="470" y="105" textAnchor="middle">IN TRANSIT</text>
          <circle cx="470" cy="123" r="8" />
          <circle className="pin-pulse" cx="470" cy="123" r="14" />
        </g>
        <g className="tiffin-pin pin-door" aria-label="Customer Doorstep">
          <text x="790" y="88" textAnchor="middle">YOUR DOORSTEP</text>
          <circle cx="790" cy="106" r="8" />
          <circle className="pin-pulse" cx="790" cy="106" r="14" />
        </g>
        <path className="tiffin-route" d="M108 104 C210 20 358 194 470 123 C580 58 664 170 790 106" />
        <path className="tiffin-road" d="M0 238 C180 220 280 248 430 232 S720 218 900 238" />
      </svg>

      <div className="tiffin-swing-track">
        {!imageError ? (
          <div className="tiffin-courier tiffin-courier-photo-wrap">
            <span className="courier-web-line" aria-hidden="true" />
            <img
              className="tiffin-courier-photo"
              src="/images/spiderman-lego.png"
              alt="SpideyDabba LEGO Spider-Man courier carrying a three-tier steel tiffin"
              onError={() => setImageError(true)}
            />
          </div>
        ) : (
          <svg className="tiffin-courier" viewBox="0 0 150 150" aria-hidden="true">
            <path className="web-anchor" d="M86 24 C110 13 124 7 150 -10" />
            <circle cx="149" cy="-10" r="3" fill="#fff" />
            <g className="courier-body">
              <path d="M64 67 C68 42 98 38 111 57 C124 75 111 104 87 108 C67 111 52 91 64 67Z" fill="#111111" />
              <path d="M69 55 C78 43 98 43 107 55 L100 78 L74 78Z" fill="#E4311A" />
              <path d="M88 49 C92 43 103 43 109 51 C107 61 99 66 91 62Z" fill="#E4311A" />
              <path d="M96 50 Q102 47 106 52 Q101 58 96 50Z" fill="#fff" />
              <circle cx="101" cy="53" r="2" fill="#111111" />
              <path d="M66 70 C49 78 35 91 24 105" fill="none" stroke="#E4311A" strokeWidth="11" strokeLinecap="round" />
              <path d="M105 69 C122 76 132 87 143 101" fill="none" stroke="#E4311A" strokeWidth="11" strokeLinecap="round" />
              <path d="M74 100 L60 128" fill="none" stroke="#111111" strokeWidth="12" strokeLinecap="round" />
              <path d="M96 103 L111 129" fill="none" stroke="#111111" strokeWidth="12" strokeLinecap="round" />
              <g className="tiffin-carrier" transform="translate(14 91)">
                <path d="M11 12 Q11 2 21 2 Q31 2 31 12" fill="none" stroke="#d6dde5" strokeWidth="4" />
                <rect x="5" y="12" width="34" height="10" rx="3" fill="#F5F4F0" stroke="#777A77" strokeWidth="2" />
                <rect x="5" y="22" width="34" height="10" rx="3" fill="#BFC2BE" stroke="#777A77" strokeWidth="2" />
                <rect x="5" y="32" width="34" height="10" rx="3" fill="#F5F4F0" stroke="#777A77" strokeWidth="2" />
                <path d="M13 8 H31" stroke="#777A77" strokeWidth="2" />
                <path className="steam-wisp steam-one" d="M13 2 C7 -4 17 -8 12 -14" />
                <path className="steam-wisp steam-two" d="M24 2 C18 -5 29 -9 24 -16" />
                <path className="steam-wisp steam-three" d="M34 4 C29 -2 38 -7 34 -12" />
              </g>
            </g>
          </svg>
        )}
      </div>

      <div className="tiffin-status-pill" aria-live="polite">
        <span className="tiffin-live-dot" />
        {statusText}
      </div>
    </div>
  )
}
