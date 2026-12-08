export const CATEGORIES = [
  {
    id: 'Bancos y Robos',
    label: 'Bancos y Robos',
    shortLabel: 'Bancos',
    color: '#ff2a85',
    badgeClass: 'bg-[#ff2a85]/15 text-[#ff5ca3] border-[#ff2a85]/35',
  },
  {
    id: 'Joyerías y Cajas Fuertes',
    label: 'Joyerías y Cajas Fuertes',
    shortLabel: 'Joyerías',
    color: '#f472b6',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35',
  },
  {
    id: 'Dinero y Cajeros',
    label: 'Dinero y Cajeros',
    shortLabel: 'Cajeros',
    color: '#22c55e',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  },
  {
    id: 'Autos Raros',
    label: 'Autos Raros',
    shortLabel: 'Autos Raros',
    color: '#ff7b00',
    badgeClass: 'bg-[#ff7b00]/15 text-[#ff9f43] border-[#ff7b00]/35',
  },
  {
    id: 'Misiones Secundarias',
    label: 'Misiones Secundarias',
    shortLabel: 'Misiones',
    color: '#00f0ff',
    badgeClass: 'bg-[#00f0ff]/15 text-[#5cf4ff] border-[#00f0ff]/35',
  },
  {
    id: 'Armas Únicas',
    label: 'Armas Únicas',
    shortLabel: 'Armas',
    color: '#facc15',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  },
  {
    id: 'Easter Eggs',
    label: 'Easter Eggs',
    shortLabel: 'Easter Eggs',
    color: '#a855f7',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/35',
  },
];

export const REGIONS = [
  { id: 'Vice City', label: 'Vice City', zoneCode: 'VC-01', vibe: 'Metrópoli Neón', mapPos: { x: 78, y: 54 } },
  { id: 'Leonida Keys', label: 'Leonida Keys', zoneCode: 'LK-02', vibe: 'Archipiélago Tropical', mapPos: { x: 63, y: 84 } },
  { id: 'Grassrivers', label: 'Grassrivers', zoneCode: 'GR-03', vibe: 'Pantanos Indómitos', mapPos: { x: 49, y: 59 } },
  { id: 'Port Gellhorn', label: 'Port Gellhorn', zoneCode: 'PG-04', vibe: 'Costa Industrial', mapPos: { x: 24, y: 46 } },
  { id: 'Ambrosia', label: 'Ambrosia', zoneCode: 'AM-05', vibe: 'Corazón Fabril', mapPos: { x: 56, y: 31 } },
  { id: 'Mount Kalaga', label: 'Mount Kalaga', zoneCode: 'MK-06', vibe: 'Bosques y Cumbres', mapPos: { x: 34, y: 15 } },
];

export const DIFFICULTIES = [
  {
    id: 'Bajo',
    label: 'Riesgo Bajo',
    stars: 1,
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  {
    id: 'Medio',
    label: 'Riesgo Medio',
    stars: 2,
    badgeClass: 'bg-[#ff7b00]/15 text-[#ffa34d] border-[#ff7b00]/35',
  },
  {
    id: 'Alto',
    label: 'Riesgo Alto',
    stars: 3,
    badgeClass: 'bg-[#ff2a85]/15 text-[#ff66a8] border-[#ff2a85]/35',
  },
  {
    id: 'Extremo',
    label: 'Riesgo Extremo',
    stars: 4,
    badgeClass: 'bg-rose-600/20 text-rose-300 border-rose-500/45',
  },
];

export function getCategoryMeta(categoryId) {
  return (
    CATEGORIES.find((c) => c.id === categoryId) || {
      id: categoryId,
      label: categoryId,
      shortLabel: categoryId,
      color: '#00f0ff',
      badgeClass: 'bg-slate-700/40 text-slate-200 border-slate-500/40',
    }
  );
}

export function getDifficultyMeta(difficultyId) {
  return (
    DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[1]
  );
}

export function getRegionMeta(regionId) {
  return (
    REGIONS.find((r) => r.id === regionId) || {
      id: regionId,
      label: regionId,
      zoneCode: 'LN-00',
      vibe: 'Estado de Leonida',
    }
  );
}

export function getExplorerRank(foundCount, totalCount) {
  if (totalCount === 0 || foundCount === 0) return 'Recién Llegado a Vice';
  const ratio = foundCount / totalCount;
  if (ratio >= 1) return 'Leyenda de Leonida';
  if (ratio >= 0.7) return 'Cazador de Secretos';
  if (ratio >= 0.4) return 'Explorador Nocturno';
  return 'Informante Callejero';
}
