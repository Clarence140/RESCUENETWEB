const paths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  external: "M13 5h6v6m0-6-9 9m7-1v6H5V7h6",
  download: "M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4",
  pin: "M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  phone: "m7 3 3 5-2 2a13 13 0 0 0 6 6l2-2 5 3v2a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-10 2 2 4-4",
  clock: "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  road: "m6 3-3 18M18 3l3 18M12 4v3m0 3v4m0 3v3",
  sound: "M3 9v6h4l5 4V5L7 9H3Zm13 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12",
  book: "M4 4h5a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4V4Zm16 0h-5a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h5V4Z",
  search: "M19 19l-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  filter: "M4 6h16M7 12h10m-7 6h4",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M18 6 6 18",
  eye: "M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z",
  eyeOff: "m3 3 18 18M10.6 6.1A12 12 0 0 1 12 6c6.4 0 10 6 10 6a14 14 0 0 1-3 3.4m-3.5 2.1A11 11 0 0 1 12 18c-6.4 0-10-6-10-6a14 14 0 0 1 4.1-4.2M10 10a2.8 2.8 0 0 0 4 4",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
