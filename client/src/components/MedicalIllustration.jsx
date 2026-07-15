function MedicalIllustration() {
  return (
    <svg viewBox="0 0 400 400" className="w-72 h-72">
      <circle cx="200" cy="200" r="160" fill="white" fillOpacity="0.08" />
      <circle cx="200" cy="200" r="120" fill="white" fillOpacity="0.06" />

      <rect x="130" y="140" width="140" height="170" rx="16" fill="white" fillOpacity="0.95" />
      <rect x="150" y="165" width="100" height="10" rx="5" fill="#6366F1" />
      <rect x="150" y="190" width="70" height="8" rx="4" fill="#C7D2FE" />
      <rect x="150" y="210" width="100" height="8" rx="4" fill="#C7D2FE" />
      <rect x="150" y="230" width="60" height="8" rx="4" fill="#C7D2FE" />

      <circle cx="245" cy="270" r="28" fill="#6366F1" />
      <path d="M245 258 L245 282 M233 270 L257 270" stroke="white" strokeWidth="5" strokeLinecap="round" />

      <circle cx="120" cy="120" r="22" fill="#A5B4FC" fillOpacity="0.9" />
      <circle cx="290" cy="100" r="14" fill="#818CF8" fillOpacity="0.9" />
      <circle cx="100" cy="280" r="16" fill="#C7D2FE" fillOpacity="0.8" />
    </svg>
  )
}

export default MedicalIllustration