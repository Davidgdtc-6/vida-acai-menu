import type { ReactNode } from 'react'

interface IconProps {
  className?: string
  size?: number
}

function Svg({
  children,
  className,
  size = 20,
  viewBox = '0 0 24 24',
}: IconProps & { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function CartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.5 8.5h13l-1 11.5h-11l-1-11.5Z" />
      <path d="M9 8.5V6.7a3 3 0 0 1 6 0v1.8" />
    </Svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 13l4 4L19 7" />
    </Svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V5h6v2" />
    </Svg>
  )
}

export function EditIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20h4l10-10-4-4L4 16v4Z" />
      <path d="M13.5 6.5l4 4" />
    </Svg>
  )
}

export function WhatsAppIcon({ size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M21 11.7a8.5 8.5 0 0 1-12.4 7.5L4 20.5l1.4-4.4A8.5 8.5 0 1 1 21 11.7Z" />
      <path d="M8.9 7.9c.2-.5.4-.5.7-.5h.6c.2 0 .4 0 .5.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.2.2-.2.4 0 .7.4.7 1.2 1.5 2.2 2 .3.1.5.1.7-.1l.6-.6c.2-.2.4-.3.7-.2l1.6.8c.3.1.4.3.4.5 0 .2 0 .9-.3 1.4-.3.5-.9.9-1.5 1-.4.1-1 .1-2.9-.8-2.3-1.1-3.8-3.4-3.9-3.6-.1-.2-.9-1.2-.9-2.2 0-1.1.5-1.6.8-1.9Z" />
    </svg>
  )
}

export function BowlIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M12 8c0-2.8 1.8-4.7 4.7-4.7 0 2.9-1.8 4.7-4.7 4.7Z" />
    </Svg>
  )
}

export function BreadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 10a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6Z" />
      <path d="M8 12h8" />
    </Svg>
  )
}

export function WaffleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16" />
    </Svg>
  )
}

export function CupIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7.5 5h9l-1.2 14.2a2 2 0 0 1-2 1.8h-2.6a2 2 0 0 1-2-1.8L7.5 5Z" />
      <path d="M14.5 5L17 3" />
      <path d="M8.2 10.5h7.6" />
    </Svg>
  )
}

export function DropletIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5s6 6.1 6 10.5a6 6 0 0 1-12 0c0-4.4 6-10.5 6-10.5Z" />
    </Svg>
  )
}
