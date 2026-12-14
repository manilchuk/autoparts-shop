// src/app/(frontend)/icons.tsx

import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

// Колір береться з CSS (currentColor)
function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export const ArrowIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 24h31M28 13l11 11-11 11" />
  </Icon>
)

export const ShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M24 3 6 10v13c0 11 7.500 18.500 18 22 10.500-3.500 18-11 18-22V10L24 3Zm-3 28-8-8 3.500-3.500L21 24l10.500-10.500L35 17 21 31Z"
    />
  </Icon>
)

export const BoltIcon = (p: IconProps) => (
  <Icon {...p}>
    <path fill="currentColor" stroke="none" d="M29 3 9 28h13l-4 17 21-26H26l3-16Z" />
  </Icon>
)

export const HeadsetIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 30v-6a15 15 0 0 1 30 0v10c0 6-5 8-13 8" />
    <path fill="currentColor" d="M9 25h5v12H9zM34 25h5v12h-5z" />
  </Icon>
)

export const HandshakeIcon = (p: IconProps) => (
  <Icon {...p}>
    <g fill="currentColor" stroke="none">
      {/* манжети */}
      <path d="M7 7 14 10.500 7.500 26 1 22.500ZM41 7 34 10.500 40.500 26 47 22.500Z" />
      {/* долоня, що обхоплює */}
      <path d="M15.500 12.500 21 10.500 26 12 19 18.500C17 21 20 24 23 22.500L29 18.500 39 28C41 30.500 38.500 33.500 36 32 37 35 34 37 31.500 35.500 31.500 38.500 28 39.500 26 37.500L25 36.500 28 33C30 30 26 26.500 23.500 29 24 26 20.500 23.500 18.500 25.500 18.500 22.500 15 21 13 23L10.500 23.500Z" />
      {/* друга долоня з великим пальцем */}
      <path d="M28.500 12 33 11.500 39 25.500 38.500 25 30 17C29 16 28 16 27 16.700L22 20.500C20.500 21.500 19.500 20 21 18.500Z" />
    </g>
    {/* пальці */}
    <path d="M13 27.500 16 24.500M17 32 21 28M22 36 25 33" strokeWidth="4.500" />
  </Icon>
)

export const ThumbIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 21h9v21H6zM15 23l9-17c5 0 6 4 5 8l-2 6h12c3 0 4 3 3 6l-5 13c-1 2-2 3-5 3H15" />
  </Icon>
)

export const TagIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M26 6h16v16L22 42 6 26 26 6Z" />
    <circle cx="34" cy="14" r="2.500" />
  </Icon>
)

export const DeliveryIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15 11h16v23H21M31 19h8l6 8v7h-4M3 14h9M6 21h9M9 28h6" />
    <circle cx="17" cy="35" r="4" />
    <circle cx="37" cy="35" r="4" />
  </Icon>
)

export const TruckIcon = (p: IconProps) => (
  <Icon {...p}>
    <g fill="currentColor" stroke="none">
      {/* кузов */}
      <rect x="19" y="7" width="27" height="22" rx="2" />
      {/* кабіна з вікном */}
      <path
        fillRule="evenodd"
        d="M17 14h-6.500L3 25v10h3a7 7 0 0 1 11-5.700V14ZM11.500 17.500 7 24.500h7v-7Z"
      />
      {/* рама */}
      <path d="M19 31h10.500a8 8 0 0 0-1.400 4H19.900a8 8 0 0 0-.9-3ZM42.500 31H46v4h-2.100a8 8 0 0 0-1.400-4Z" />
    </g>
    {/* колеса */}
    <circle cx="13" cy="36" r="4" strokeWidth="3.500" />
    <circle cx="36" cy="36" r="4" strokeWidth="3.500" />
  </Icon>
)

export const TractorIcon = (p: IconProps) => (
  <Icon {...p}>
    <g fill="currentColor" stroke="none">
      {/* дах і труба */}
      <rect x="8" y="6" width="21" height="4" rx="1.500" />
      <rect x="34" y="11" width="3.500" height="10" rx="1" />
      {/* кабіна з вікном */}
      <path fillRule="evenodd" d="M10 9h16.500L30 22H10ZM14 13v8h11l-2-8Z" />
      {/* корпус з арками коліс */}
      <path d="M3.350 31.400V25a4 4 0 0 1 4-4H42a3 3 0 0 1 3 3v8h-1a8.500 8.500 0 0 0-15.500 2H23a10 10 0 1 0-19.650-2.600Z" />
    </g>
    {/* заднє та переднє колесо */}
    <circle cx="13" cy="34" r="6.500" strokeWidth="4" />
    <circle cx="37" cy="36.500" r="4" strokeWidth="3.500" />
  </Icon>
)
