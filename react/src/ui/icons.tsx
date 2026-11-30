import type { SVGProps } from 'react';

export type IconName =
  | 'plus'
  | 'search'
  | 'moon'
  | 'sun'
  | 'menu'
  | 'close'
  | 'grip'
  | 'trash'
  | 'pencil'
  | 'calendar'
  | 'more';

type IconProps = SVGProps<SVGSVGElement> & { name: IconName };

export function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {name === 'plus' ? <path d="M12 5v14M5 12h14" /> : null}
      {name === 'search' ? <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM20 20l-3.5-3.5" /> : null}
      {name === 'moon' ? <path d="M16 3.5A8.5 8.5 0 1 0 20.5 15 7 7 0 0 1 16 3.5Z" /> : null}
      {name === 'sun' ? (
        <path d="M12 4v1.5M12 18.5V20M4 12H5.5M18.5 12H20M6.4 6.4l1 1M16.6 16.6l1 1M17.6 6.4l-1 1M7.4 16.6l-1 1M12 8.2A3.8 3.8 0 1 0 12 15.8 3.8 3.8 0 0 0 12 8.2Z" />
      ) : null}
      {name === 'menu' ? <path d="M4 7h16M4 12h16M4 17h16" /> : null}
      {name === 'close' ? <path d="M6 6l12 12M18 6 6 18" /> : null}
      {name === 'grip' ? (
        <g fill="currentColor" stroke="none">
          <circle cx="9" cy="7" r="1.2" />
          <circle cx="15" cy="7" r="1.2" />
          <circle cx="9" cy="12" r="1.2" />
          <circle cx="15" cy="12" r="1.2" />
          <circle cx="9" cy="17" r="1.2" />
          <circle cx="15" cy="17" r="1.2" />
        </g>
      ) : null}
      {name === 'trash' ? <path d="M5 7h14M9 7V5h6v2M8 7l.7 12h6.6L16 7" /> : null}
      {name === 'pencil' ? <path d="M4 20h4l10-10-4-4L4 16v4ZM13 7l4 4" /> : null}
      {name === 'calendar' ? <path d="M7 4v2M17 4v2M5 9h14M6 6h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" /> : null}
      {name === 'more' ? (
        <g fill="currentColor" stroke="none">
          <circle cx="6" cy="12" r="1.3" />
          <circle cx="12" cy="12" r="1.3" />
          <circle cx="18" cy="12" r="1.3" />
        </g>
      ) : null}
    </svg>
  );
}

export function Mark() {
  return (
    <span className="grid h-10 w-10 grid-cols-2 gap-1 rounded-xl bg-white/10 p-1.5" aria-hidden="true">
      <span className="rounded-[3px] bg-sidebar-ink" />
      <span className="rounded-[3px] bg-accent" />
      <span className="rounded-[3px] bg-sidebar-ink" />
      <span className="rounded-[3px] bg-sidebar-ink" />
    </span>
  );
}
