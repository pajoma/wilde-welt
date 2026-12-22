import type { ReactNode } from 'react'
import './equipment.css'

const diagrams = {
  hydrophone: (
    <>
      <path d="M56 5v15h8V5m-14 17h20v7H50zM46 30h28v30a14 14 0 0 1-28 0z" />
      <path className="component" d="M46 40h28v20a14 14 0 0 1-28 0z" />
      <path d="M50 46h20m-20 6h20m-20 6h20M34 38q-12 13 0 26m-9-33q-18 20 0 40m61-33q12 13 0 26m9-33q18 20 0 40" />
    </>
  ),
  buoy: (
    <>
      <path d="M60 6v21M50 26h20l8 24H42zM50 26l20 24m0-24L50 50M56 64v11h8V64M48 13q-6 6 0 12m-7-18q-12 12 0 24m31-18q6 6 0 12m7-18q12 12 0 24" />
      <path className="component" d="M28 52Q60 39 92 52v9q-32 12-64 0z" />
      <path d="M28 52q32 12 64 0M6 57h22m64 0h22M13 63h9m76 0h9" />
      <circle cx="60" cy="8" r="3" />
    </>
  ),
  computer: (
    <>
      <rect x="20" y="9" width="80" height="48" rx="4" />
      <path d="M26 15h68v36H26zM20 57L8 69v5h104v-5l-12-12M8 69h104M29 62h62M52 65h16" />
      <path
        className="component"
        d="M31 34h10l4-8 5 15 6-20 7 24 6-18 5 12 4-5h11"
      />
    </>
  ),
  headphones: (
    <>
      <path d="M22 51V40a38 34 0 0 1 76 0v11M29 42a31 29 0 0 1 62 0M18 45h11v18H18zm73 0h11v18H91zM87 68q0 7 13 7h10" />
      <rect className="component" x="28" y="36" width="15" height="34" rx="6" />
      <rect className="component" x="77" y="36" width="15" height="34" rx="6" />
      <path d="M35 42v22m50-22v22M49 53h5l4-10 5 20 4-10h5" />
    </>
  ),
  camera: (
    <>
      <path d="M46 5v10h12V5M36 22v-7h32v7M12 22h68v46H12zM18 28h55v34H18z" />
      <path className="component" d="M80 30h16l10-6v42l-10-6H80z" />
      <ellipse cx="106" cy="45" rx="6" ry="21" />
      <path d="M89 30v30M24 35h8m-8 6h8m-8 6h8m-8 6h8M42 36h24v18H42zM42 36l24 18m0-18L42 54" />
    </>
  ),
}
const names = {
  hydrophone: 'Unterwassermikrofon',
  buoy: 'Funkboje',
  computer: 'Bordcomputer',
  headphones: 'Kopfhörer',
  camera: 'Unterwasserkamera',
}
export function Equipment({
  kind,
  children,
}: {
  kind: keyof typeof diagrams
  children: ReactNode
}) {
  return (
    <div className="equipment">
      <svg
        viewBox="0 0 120 80"
        role="img"
        aria-label={names[kind]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <title>{names[kind]}</title>
        <path
          opacity=".36"
          strokeWidth="1"
          strokeDasharray="4 3"
          d="M60 0v80M0 40h120"
        />
        {diagrams[kind]}
      </svg>
      <small>{children}</small>
    </div>
  )
}
