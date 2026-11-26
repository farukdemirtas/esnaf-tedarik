/** Giriş ekranı: bannerdaki koli ve şişe çiziminin zemine oturan SVG hali. */
export function ShelfScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 460" className={className} role="img" aria-label="Kavanoz, şişe, süt kutusu ve koli">
      <ellipse cx="330" cy="250" rx="170" ry="90" fill="#f97316" opacity="0.16" />

      <g>
        <path d="M430 118l78-36 78 36v196H430z" fill="#f4f7fb" />
        <path d="M430 118l78-36v36z" fill="#d7e3ef" />
        <path d="M508 82l78 36v196l-78-28z" fill="#e7eef5" />
        <rect x="468" y="168" width="52" height="14" rx="4" fill="#fb923c" opacity="0.85" />
      </g>

      <g>
        <rect x="118" y="168" width="132" height="188" rx="26" fill="#f7f4ee" />
        <rect x="148" y="128" width="72" height="48" rx="10" fill="#efe8dc" />
        <rect x="160" y="108" width="48" height="26" rx="8" fill="#fff" />
        <ellipse cx="184" cy="262" rx="36" ry="42" fill="#8d5a34" />
      </g>

      <g>
        <rect x="292" y="78" width="46" height="34" rx="8" fill="#fff" />
        <rect x="278" y="108" width="74" height="40" rx="8" fill="#5c382e" />
        <rect x="248" y="142" width="134" height="230" rx="22" fill="#3d241c" />
        <rect x="268" y="214" width="94" height="46" rx="8" fill="#f97316" />
        <rect x="268" y="214" width="94" height="12" rx="6" fill="#fb923c" />
      </g>

      <g>
        <rect x="168" y="312" width="168" height="52" rx="16" fill="#c4a06a" />
        <rect x="168" y="328" width="168" height="16" fill="#f6ead4" />
        <rect x="168" y="312" width="168" height="52" rx="16" fill="none" stroke="#a8844e" strokeWidth="3" />
      </g>

      <g>
        <path d="M430 268h92l28 36v78H430z" fill="#f5c542" />
        <path d="M522 268l28 36H522z" fill="#e0ae2a" />
        <path d="M430 304h120" stroke="#fff" strokeWidth="8" opacity="0.55" />
      </g>

      <ellipse cx="330" cy="408" rx="150" ry="10" fill="#020617" opacity="0.22" />
    </svg>
  );
}
