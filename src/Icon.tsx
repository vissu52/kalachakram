const PATHS = {
  panchangam: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15h6',
  gochara: 'M20 12a8 8 0 1 1-3-6.2M17 2v4h-4M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  birth: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  details: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  charts: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v6M15 3v6M9 15v6M15 15v6',
  grahas: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 15c2 3 16-4 18-6M12 2v2M12 20v2',
  bhavas: 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6',
  dasa: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l4 2',
  yogas: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 8l1.500 2.500L16 12l-2.500 1.500L12 16l-1.500-2.500L8 12l2.500-1.500z',
  doshas: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  life: 'M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 6-8 11-8 11z',
  condition: 'M4 20V10M10 20V4M16 20v-7M3 20h18',
  sani: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM7.5 10C4 11 2 12.5 2.5 14c.8 2 6 1.800 11.5-.5s9-5.200 8-7c-.6-1.200-3-1.200-6-.3',
  saved: 'M6 3h12v18l-6-4-6 4z',
  lagna: 'M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9 7l3-3 3 3',
  gowri: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2',
  muhurtam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  matching: 'M9 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  tara: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z',
  home: 'M3 11l9-8 9 8M5 10v11h14V10',
};

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
