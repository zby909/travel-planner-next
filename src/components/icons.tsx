const strokes = {
  arrow: "M3 12h17m-7-7 7 7-7 7",
  back: "M21 12H4m7-7-7 7 7 7",
  up: "M12 21V4m-7 7 7-7 7 7",
  left: "m15 5-7 7 7 7",
  right: "m9 5 7 7-7 7",
  book: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
  pen: "m14 5 5 5M4 15 16.5 2.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM13 21h8",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  map: "m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15",
  heart: "M12 21 4 13C-3 6 6-1 12 6c6-7 15 0 8 7z",
  camera: "M4 6h4l1.5-3h5L16 6h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  calendar: "M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3Zm1-3v6m10-6v6M3 11h18",
  image: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm-2 14 5-5 4 4 4-5 5 5M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  people: "M10 12a4.5 4.5 0 1 1 0-9 4.5 4.5 0 1 1 0 9ZM2 21q1-6 8-6t8 6m-1-18q6 4 0 9m2 3q3 2 3 5",
  settings: "M4 7h5m4 0h7M4 17h9m4 0h3M9 4v6m7 4v6",
  key: "M14 14a6 6 0 1 0-4-4l-8 8v4h4v-4h4zM17 7v.1",
  backup: "M3 5h18v5H3zM5 10v10h14V10m-9 4h4",
  code: "m7 7-5 5 5 5M17 7l5 5-5 5m-3-13-4 16",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M19 5 5 19",
  menu: "M3 5h18M3 12h18M3 19h18",
} as const;

export type IconName = keyof typeof strokes;

// 图标只承担视觉提示，按钮和链接各自提供可读名称。
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={strokes[name]} />
    </svg>
  );
}

// 用山峰、湖面与落日作为手记和编辑室共用的标记。
export function JournalBrand({ name, subtitle }: { name: string; subtitle: string }) {
  return <>
    <svg className="brand-mark" width="54" height="42" viewBox="0 0 60 46" fill="none" aria-hidden="true">
      <circle cx="41" cy="12" r="8.5" fill="#e6834f" />
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 32 12-15 5 6L30 9l11 16 5-5 11 13M13 31l7-8m7-8 4 4 3-3m-3 9 9 9" />
        <path d="M5 36q9-3 21 0t28 0M15 41q5-1 13 0t14 0" strokeWidth="2.1" />
      </g>
    </svg>
    <span className="brand-name"><span className="brand-title" data-long={name.length > 5 || undefined}>{name}</span>{subtitle && <small>{subtitle}</small>}</span>
  </>;
}
