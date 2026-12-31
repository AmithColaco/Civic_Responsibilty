export const DEPARTMENT_ROLES = {
  'MCC': [
    'Commissioner',
    'Executive Engineer (EE)',
    'Assistant Executive Engineer (AEE)',
    'Assistant Engineer (AE) / Junior Engineer (JE)',
    'MCC Contractor',
  ],
  'Water Supply & Sewage Board': [
    'Executive Engineer (EE)',
    'Assistant Executive Engineer (AEE — Water Supply)',
    'Assistant Engineer (AE) / Junior Engineer (JE)',
    'Water Board Contractor',
  ],
  'MESCOM': [
    'Executive Engineer (EE) / Assistant Executive Engineer (AEE)',
    'Section Officer (SO) / Assistant Engineer (AE)',
    'Lineman / Junior Lineman (JLM)',
    'MESCOM Contractor',
  ],
  'Stray / Animal Welfare & Health Dept': [
    'Health Officer / Chief Veterinary Officer',
    'Senior Health Inspector (SHI) / Junior Health Inspector (JHI)',
    'Animal Catching Squad / Field Handler',
    'Health Dept Contractor',
  ],
  'City Council (Ward Corporators)': [
    'Corporator',
  ],
};

export const MANGALORE_60_WARDS_LIST = [
  "Ward 1 - Surathkal West", "Ward 2 - Surathkal East", "Ward 3 - Katipalla East", "Ward 4 - Katipalla Krishnapura", "Ward 5 - Katipalla North",
  "Ward 6 - Idya East", "Ward 7 - Idya West", "Ward 8 - Hosabettu", "Ward 9 - Kulai", "Ward 10 - Baikampady",
  "Ward 11 - Panambur Bengre", "Ward 12 - Panjimogaru", "Ward 13 - Kunjathbail North", "Ward 14 - Marakada", "Ward 15 - Kunjathbail South",
  "Ward 16 - Bengre Kulur", "Ward 17 - Derebail North", "Ward 18 - Kavoor", "Ward 19 - Pacchanady", "Ward 20 - Tiruvail",
  "Ward 21 - Padavu West", "Ward 22 - Kadri Padav", "Ward 23 - Derebail East", "Ward 24 - Derebail South", "Ward 25 - Derebail West",
  "Ward 26 - Derebail Central", "Ward 27 - Boloor", "Ward 28 - Mannagudda", "Ward 29 - Kambla", "Ward 30 - Kodialbail",
  "Ward 31 - Bejai", "Ward 32 - Kadri North", "Ward 33 - Kadri South", "Ward 34 - Shivbagh", "Ward 35 - Padavu Central",
  "Ward 36 - Padav East", "Ward 37 - Maroli", "Ward 38 - Bendoor", "Ward 39 - Falnir", "Ward 40 - Court",
  "Ward 41 - Central Market", "Ward 42 - Donkarakery", "Ward 43 - Kudroli", "Ward 44 - Bunder", "Ward 45 - Port",
  "Ward 46 - Cantonment", "Ward 47 - Milagres", "Ward 48 - Kankanady Valencia", "Ward 49 - Kankanady", "Ward 50 - Alape South",
  "Ward 51 - Alape North", "Ward 52 - Kannur", "Ward 53 - Bajal", "Ward 54 - Jeppinamogaru", "Ward 55 - Attavara",
  "Ward 56 - Mangaladevi", "Ward 57 - Hoigebazar", "Ward 58 - Bolara", "Ward 59 - Jeppu", "Ward 60 - Bengre",
];

export const MANGALORE_WARD_ALIASES = {
  14: ['bondel', 'marakada', 'kunjathbail', 'kavoor', 'airport road'],
  15: ['bondel', 'kunjathbail', 'padavinangady', 'maryhill'],
  18: ['bondel', 'kavoor', 'pacchanady'],
  19: ['pacchanady', 'vamanjoor', 'bondel'],
  21: ['padavu', 'bikarnakatte', 'nannthur', 'nanthur', 'kulshekar'],
  22: ['kadri', 'mallikatte', 'shivbagh', 'nannthur'],
  31: ['bejai', 'kapikad', 'lalbagh', 'kuntikan'],
  32: ['kadri', 'shivbagh', 'mallikatte'],
  33: ['kadri', 'bendoor', 'balmatta'],
  38: ['bendoor', 'bendoorwell', 'balmatta', 'kankanady'],
  39: ['falnir', 'kankanady', 'pumpwell', 'jyothi'],
  41: ['hampankatta', 'central market', 'state bank', 'carstreet'],
  44: ['bunder', 'state bank', 'pandeshwar'],
  47: ['milagres', 'hampankatta', 'falnir'],
  48: ['valencia', 'kankanady', 'fr muller', 'pumpwell'],
  49: ['kankanady', 'pumpwell', 'padil'],
  55: ['attavara', 'kmc', 'balmatta', 'pandeshwar'],
  56: ['mangaladevi', 'marnamikatta', 'jeppu', 'bolar'],
};

export const ISSUE_CATEGORIES = [
  { label: 'Potholes and Road Damage', dept: 'MCC' },
  { label: 'Footpath and Pedestrian Hazards', dept: 'MCC' },
  { label: 'Open Drains and Stormwater Overflows', dept: 'MCC' },
  { label: 'Public Parks and Playgrounds', dept: 'MCC' },
  { label: 'Water Main Leaks / Pipe Bursts', dept: 'Water Supply & Sewage Board' },
  { label: 'Contaminated Water Supply', dept: 'Water Supply & Sewage Board' },
  { label: 'Sewerage Backflow & Blocked Manholes', dept: 'Water Supply & Sewage Board' },
  { label: 'Irregular Water Pressure', dept: 'Water Supply & Sewage Board' },
  { label: 'Sparking Transformers / Substation Faults', dept: 'MESCOM' },
  { label: 'Fallen or Low-Hanging Power Lines', dept: 'MESCOM' },
  { label: 'Frequent or Unannounced Power Outages', dept: 'MESCOM' },
  { label: 'Damaged Utility Poles', dept: 'MESCOM' },
  { label: 'Stray Animal Menace', dept: 'Stray / Animal Welfare & Health Dept' },
  { label: 'Injured or Abandoned Cattle', dept: 'Stray / Animal Welfare & Health Dept' },
  { label: 'Illegal Garbage Dumping', dept: 'Stray / Animal Welfare & Health Dept' },
  { label: 'Pest / Vector-Borne Outbreaks', dept: 'Stray / Animal Welfare & Health Dept' },
];

export const CATEGORY_TO_DEPARTMENT = ISSUE_CATEGORIES.reduce((acc, item) => {
  acc[item.label] = item.dept;
  return acc;
}, {});

export const extractWardNumber = (wardStr) => {
  if (!wardStr) return null;
  const match = String(wardStr).match(/ward\s*(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
};

export const normalizeDepartment = (dept) => {
  const d = (dept || '').trim().toLowerCase();
  if (d.includes('mcc') || d.includes('mangaluru city corporation')) return 'mcc';
  if (d.includes('water supply') || d.includes('sewage') || d.includes('water board')) return 'water board';
  if (d.includes('mescom') || d.includes('power')) return 'mescom';
  if (d.includes('stray') || d.includes('animal') || d.includes('health')) return 'health dept';
  return d;
};
