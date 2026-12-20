import {
  CONTRACT_PROPOSAL_SHA256,
  DEFAULT_GOVERNANCE,
  getPinnedSnapshot,
  PINNED_SNAPSHOT_SHA256,
  type ProducerEdge,
  type ProducerQueryResult
} from '@azworxscience/visualization';

export type DisciplineFamily =
  | 'formal'
  | 'physical'
  | 'life'
  | 'compute'
  | 'quantum'
  | 'engineer'
  | 'evidence';

export type DisciplineCategory = 'fundamental' | 'advanced';

export interface DisciplineRecord {
  id: string;
  code: string;
  shortPrefix: string;
  en: string;
  idLabel: string;
  category: DisciplineCategory;
  family: DisciplineFamily;
  baselineConceptCount: number;
  summaryEn: string;
  summaryId: string;
}

export interface ConceptRecord {
  id: string; // Strictly synthetic.<shortPrefix>.<slug> matching ^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){2,}$
  disciplineId: string;
  enLabel: string;
  idLabel: string | null; // null explicitly exercises WEB-08 missing source translation fallback
  summaryEn: string;
  summaryId: string | null;
  status: 'SYNTHETIC_EDUCATIONAL' | 'PINNED_PRODUCER';
  owningRepository: string;
  sourceRefId: string;
}

export interface SyntheticConceptRecord extends ConceptRecord { status:'SYNTHETIC_EDUCATIONAL'; owningRepository:'synthetic'; }

export interface SyntheticCorrectionLog {
  screen: string;
  legacyToken: string;
  normalizedId: string;
  reason: string;
}

const baselineSnapshot=getPinnedSnapshot();
export const PINNED_BASELINE = {
  disciplines: baselineSnapshot.source_refs.length,
  concepts: baselineSnapshot.nodes.length,
  prerequisiteEdges: baselineSnapshot.edges.length,
  snapshotSha256: PINNED_SNAPSHOT_SHA256,
  contractProposalSha256: CONTRACT_PROPOSAL_SHA256,
  apiCommit: '4ce5c9434ac4f45dc8a7b5d916fa7c0a4b12f841',
  kgCommit: '22f3962e16039a17c5322560944c7ac31519da9d',
  governance: DEFAULT_GOVERNANCE,
  noticeEn:
    'Structural baseline metadata (16 disciplines, 96 concept identifiers, 188 prerequisite relationships) — not scientific certification.',
  noticeId:
    'Metadata baseline struktural (16 disiplin, 96 pengenal konsep, 188 relasi prasyarat) — bukan sertifikasi ilmiah.'
} as const;

export const SYNTHETIC_DATA_CORRECTIONS: SyntheticCorrectionLog[] = [
  {
    screen: '01, 03, 04, 06, 07',
    legacyToken: 'MATH-001 / MATH-003 / MATH-004 / PHYS-014 / PHYS-016',
    normalizedId: 'synthetic.math.set-theory / synthetic.math.diff-calculus / synthetic.math.linear-algebra / synthetic.phys.classical-mechanics / synthetic.phys.electromagnetism',
    reason: 'Contract visualization.graph-view.v0.1 requires lowercase dotted regex ^[a-z][a-z0-9-]*(\\.[a-z][a-z0-9-]*){2,}$ and synthetic.* namespace for SYNTHETIC_EDUCATIONAL fixtures.'
  },
  {
    screen: '08',
    legacyToken: 'synthetic.astr.keplerian-orbits.',
    normalizedId: 'synthetic.astr.keplerian-orbits',
    reason: 'Removed invalid trailing dot that fails concept_id regex validation.'
  },
  {
    screen: '18',
    legacyToken: 'synthetic.math.differential-calculus & synthetic.cs.numerical-methods',
    normalizedId: 'synthetic.math.diff-calculus & synthetic.csci.numerical-methods',
    reason: 'Unified slug and discipline prefix across EN desktop and ID mobile screens.'
  },
  {
    screen: '05, 08',
    legacyToken: 'synthetic.math.03 / synthetic.phys.14 / synthetic.csci.04',
    normalizedId: 'synthetic.math.diff-calculus / synthetic.phys.classical-mechanics / synthetic.csci.numerical-methods',
    reason: 'Replaced numeric-segment IDs (invalid under ^[a-z] segment start rule) with valid alphabetic slugs.'
  }
];

export const DISCIPLINES: DisciplineRecord[] = [
  {
    id: 'mathematics',
    code: '01',
    shortPrefix: 'math',
    en: 'Mathematics',
    idLabel: 'Matematika',
    category: 'fundamental',
    family: 'formal',
    baselineConceptCount: 6,
    summaryEn: 'Formal axiomatic structures, calculus, linear spaces, and proof foundations.',
    summaryId: 'Struktur aksiomatik formal, kalkulus, ruang linear, dan fondasi pembuktian.'
  },
  {
    id: 'physics',
    code: '02',
    shortPrefix: 'phys',
    en: 'Physics',
    idLabel: 'Fisika',
    category: 'fundamental',
    family: 'physical',
    baselineConceptCount: 6,
    summaryEn: 'Classical dynamics, fields, thermodynamics, and conservation laws.',
    summaryId: 'Dinamika klasik, medan, termodinamika, dan hukum kekekalan.'
  },
  {
    id: 'chemistry',
    code: '03',
    shortPrefix: 'chem',
    en: 'Chemistry',
    idLabel: 'Kimia',
    category: 'fundamental',
    family: 'physical',
    baselineConceptCount: 6,
    summaryEn: 'Atomic structure, chemical bonding, stoichiometry, and reaction kinetics.',
    summaryId: 'Struktur atom, ikatan kimia, stoikiometri, dan kinetika reaksi.'
  },
  {
    id: 'biology',
    code: '04',
    shortPrefix: 'biol',
    en: 'Biology',
    idLabel: 'Biologi',
    category: 'fundamental',
    family: 'life',
    baselineConceptCount: 6,
    summaryEn: 'Cellular architecture, genetic encoding, metabolism, and evolutionary systems.',
    summaryId: 'Arsitektur seluler, pengkodean genetik, metabolisme, dan sistem evolusi.'
  },
  {
    id: 'statistics',
    code: '05',
    shortPrefix: 'stat',
    en: 'Statistics',
    idLabel: 'Statistika',
    category: 'fundamental',
    family: 'evidence',
    baselineConceptCount: 6,
    summaryEn: 'Probability distributions, inference, hypothesis testing, and uncertainty quantification.',
    summaryId: 'Distribusi probabilitas, inferensi, pengujian hipotesis, dan kuantifikasi ketidakpastian.'
  },
  {
    id: 'computer-science',
    code: '06',
    shortPrefix: 'csci',
    en: 'Computer Science',
    idLabel: 'Ilmu Komputer',
    category: 'fundamental',
    family: 'compute',
    baselineConceptCount: 6,
    summaryEn: 'Algorithms, computability, data structures, and numerical computation.',
    summaryId: 'Algoritma, komputabilitas, struktur data, dan komputasi numerik.'
  },
  {
    id: 'astronomy',
    code: '07',
    shortPrefix: 'astr',
    en: 'Astronomy',
    idLabel: 'Astronomi',
    category: 'fundamental',
    family: 'physical',
    baselineConceptCount: 6,
    summaryEn: 'Orbital mechanics, stellar evolution, spectroscopy, and observational cosmology.',
    summaryId: 'Mekanika orbit, evolusi bintang, spektroskopi, dan kosmologi observasional.'
  },
  {
    id: 'earth-science',
    code: '08',
    shortPrefix: 'eart',
    en: 'Earth Science',
    idLabel: 'Ilmu Bumi',
    category: 'fundamental',
    family: 'life',
    baselineConceptCount: 6,
    summaryEn: 'Geophysical processes, plate tectonics, atmospheric dynamics, and hydrology.',
    summaryId: 'Proses geofisika, tektonika lempeng, dinamika atmosfer, dan hidrologi.'
  },
  {
    id: 'artificial-intelligence',
    code: '09',
    shortPrefix: 'ai',
    en: 'Artificial Intelligence',
    idLabel: 'Kecerdasan Buatan',
    category: 'advanced',
    family: 'compute',
    baselineConceptCount: 6,
    summaryEn: 'Statistical learning, optimization, representation learning, and reasoning systems.',
    summaryId: 'Pembelajaran statistik, optimasi, pembelajaran representasi, dan sistem penalaran.'
  },
  {
    id: 'robotics',
    code: '10',
    shortPrefix: 'robo',
    en: 'Robotics',
    idLabel: 'Robotika',
    category: 'advanced',
    family: 'engineer',
    baselineConceptCount: 6,
    summaryEn: 'Kinematics, feedback control, state estimation, and autonomous motion planning.',
    summaryId: 'Kinematika, kontrol umpan balik, estimasi keadaan, dan perencanaan gerak otonom.'
  },
  {
    id: 'quantum',
    code: '11',
    shortPrefix: 'quan',
    en: 'Quantum Science',
    idLabel: 'Ilmu Kuantum',
    category: 'advanced',
    family: 'quantum',
    baselineConceptCount: 6,
    summaryEn: 'Hilbert space formalism, superposition, entanglement, and quantum gates.',
    summaryId: 'Formalisme ruang Hilbert, superposisi, keterikatan, dan gerbang kuantum.'
  },
  {
    id: 'engineering',
    code: '12',
    shortPrefix: 'engr',
    en: 'Engineering',
    idLabel: 'Teknik',
    category: 'advanced',
    family: 'engineer',
    baselineConceptCount: 6,
    summaryEn: 'Applied mechanics, systems analysis, reliability, and structural constraints.',
    summaryId: 'Mekanika terapan, analisis sistem, keandalan, dan kendala struktural.'
  },
  {
    id: 'energy',
    code: '13',
    shortPrefix: 'ener',
    en: 'Energy',
    idLabel: 'Energi',
    category: 'advanced',
    family: 'evidence',
    baselineConceptCount: 6,
    summaryEn: 'Thermodynamic cycles, energy conversion, storage electrochemistry, and grid balance.',
    summaryId: 'Siklus termodinamika, konversi energi, elektrokimia penyimpanan, dan keseimbangan jaringan.'
  },
  {
    id: 'materials-science',
    code: '14',
    shortPrefix: 'mats',
    en: 'Materials Science',
    idLabel: 'Ilmu Material',
    category: 'advanced',
    family: 'engineer',
    baselineConceptCount: 6,
    summaryEn: 'Crystal lattices, phase diagrams, mechanical properties, and electronic bands.',
    summaryId: 'Kisi kristal, diagram fasa, sifat mekanik, dan pita elektronik.'
  },
  {
    id: 'neuroscience',
    code: '15',
    shortPrefix: 'neur',
    en: 'Neuroscience',
    idLabel: 'Neurosains',
    category: 'advanced',
    family: 'life',
    baselineConceptCount: 6,
    summaryEn: 'Membrane biophysics, synaptic transmission, neural circuits, and sensory coding.',
    summaryId: 'Biofisika membran, transmisi sinaptik, sirkuit saraf, dan pengkodean sensorik.'
  },
  {
    id: 'aerospace',
    code: '16',
    shortPrefix: 'aero',
    en: 'Aerospace',
    idLabel: 'Dirgantara',
    category: 'advanced',
    family: 'engineer',
    baselineConceptCount: 6,
    summaryEn: 'Aerodynamics, propulsion mechanics, flight dynamics, and orbital trajectories.',
    summaryId: 'Aerodinamika, mekanika propulsi, dinamika terbang, dan lintasan orbit.'
  }
];

export const SYNTHETIC_SOURCE_REF =
  'src:synthetic:0000000000000000000000000000000000000000:fixture.json';

export const SYNTHETIC_CONCEPTS: SyntheticConceptRecord[] = [
  {
    id: 'synthetic.math.first',
    disciplineId: 'mathematics',
    enLabel: 'Foundational Formal Primitive (Fixture)',
    idLabel: 'Primitif Formal Dasar (Fikstur)',
    summaryEn: 'Canonical synthetic seed node from SYNTHETIC_FIXTURES.json used for contract parity verification.',
    summaryId: 'Simpul benih sintetis kanonik dari SYNTHETIC_FIXTURES.json untuk verifikasi paritas kontrak.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.math.second',
    disciplineId: 'mathematics',
    enLabel: 'Derived Formal Relation (Fixture)',
    idLabel: 'Relasi Formal Turunan (Fikstur)',
    summaryEn: 'Canonical dependent fixture node verifying prerequisite_to_dependent edge ordering.',
    summaryId: 'Simpul fikstur dependen kanonik untuk memverifikasi urutan sisi prerequisite_to_dependent.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.math.set-theory',
    disciplineId: 'mathematics',
    enLabel: 'Set Theory Foundations',
    idLabel: 'Fondasi Teori Himpunan',
    summaryEn: 'Synthetic metadata preview for axiomatic collections, mappings, and cardinality.',
    summaryId: 'Pratinjau metadata sintetis untuk koleksi aksiomatik, pemetaan, dan kardinalitas.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.math.diff-calculus',
    disciplineId: 'mathematics',
    enLabel: 'Differential Calculus',
    idLabel: 'Kalkulus Diferensial',
    summaryEn: 'Synthetic metadata preview for limits, derivatives, and local linear approximation.',
    summaryId: 'Pratinjau metadata sintetis untuk limit, turunan, dan aproksimasi linear lokal.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.math.linear-algebra',
    disciplineId: 'mathematics',
    enLabel: 'Linear Algebra',
    idLabel: 'Aljabar Linear',
    summaryEn: 'Synthetic metadata preview for vector spaces, linear operators, and spectral decomposition.',
    summaryId: 'Pratinjau metadata sintetis untuk ruang vektor, operator linear, dan dekomposisi spektral.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.phys.classical-mechanics',
    disciplineId: 'physics',
    enLabel: 'Classical Mechanics',
    idLabel: 'Mekanika Klasik',
    summaryEn: 'Synthetic metadata preview for Newtonian trajectories, Lagrangian dynamics, and momentum conservation.',
    summaryId: 'Pratinjau metadata sintetis untuk lintasan Newton, dinamika Lagrange, dan kekekalan momentum.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.phys.electromagnetism',
    disciplineId: 'physics',
    enLabel: 'Electromagnetism',
    idLabel: 'Elektromagnetisme',
    summaryEn: 'Synthetic metadata preview for Maxwell field relations, potentials, and wave propagation.',
    summaryId: 'Pratinjau metadata sintetis untuk relasi medan Maxwell, potensial, dan propagasi gelombang.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.chem.atomic-structure',
    disciplineId: 'chemistry',
    enLabel: 'Atomic Structure',
    idLabel: 'Struktur Atom',
    summaryEn: 'Synthetic metadata preview for orbitals, electron configurations, and periodic trends.',
    summaryId: 'Pratinjau metadata sintetis untuk orbital, konfigurasi elektron, dan tren periodik.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.biol.cellular-metabolism',
    disciplineId: 'biology',
    enLabel: 'Cellular Metabolism',
    idLabel: 'Metabolisme Seluler',
    summaryEn: 'Synthetic metadata preview for enzymatic pathways and cellular energy transfer.',
    summaryId: 'Pratinjau metadata sintetis untuk jalur enzimatik dan transfer energi seluler.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.stat.probability-axioms',
    disciplineId: 'statistics',
    enLabel: 'Probability Axioms',
    idLabel: 'Aksioma Probabilitas',
    summaryEn: 'Synthetic metadata preview for measure-theoretic probability spaces and conditioning.',
    summaryId: 'Pratinjau metadata sintetis untuk ruang probabilitas dan pengkondisian.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.csci.numerical-methods',
    disciplineId: 'computer-science',
    enLabel: 'Numerical Methods',
    idLabel: 'Metode Numerik',
    summaryEn: 'Synthetic metadata preview for floating-point stability, root finding, and ODE solvers.',
    summaryId: 'Pratinjau metadata sintetis untuk stabilitas titik mengambang, pencarian akar, dan penyelesai ODE.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.astr.keplerian-orbits',
    disciplineId: 'astronomy',
    enLabel: 'Keplerian Orbits',
    idLabel: 'Orbit Kepler',
    summaryEn: 'Synthetic metadata preview for two-body central-force trajectories and orbital elements.',
    summaryId: 'Pratinjau metadata sintetis untuk lintasan gaya sentral dua benda dan elemen orbit.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.eart.plate-tectonics',
    disciplineId: 'earth-science',
    enLabel: 'Plate Tectonics',
    idLabel: 'Tektonika Lempeng',
    summaryEn: 'Synthetic metadata preview for lithospheric motion and mantle convection boundaries.',
    summaryId: 'Pratinjau metadata sintetis untuk pergerakan litosfer dan batas konveksi mantel.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.ai.gradient-optimization',
    disciplineId: 'artificial-intelligence',
    enLabel: 'Gradient Optimization',
    idLabel: 'Optimasi Gradien',
    summaryEn: 'Synthetic metadata preview for differentiable objectives and iterative descent updates.',
    summaryId: 'Pratinjau metadata sintetis untuk fungsi objektif terdiferensiasi dan pembaruan penurunan iteratif.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.robo.forward-kinematics',
    disciplineId: 'robotics',
    enLabel: 'Forward Kinematics',
    idLabel: 'Kinematika Maju',
    summaryEn: 'Synthetic metadata preview for rigid-body coordinate frames and manipulator transformations.',
    summaryId: 'Pratinjau metadata sintetis untuk kerangka koordinat benda tegar dan transformasi manipulator.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.quan.hilbert-spaces',
    disciplineId: 'quantum',
    enLabel: 'Hilbert Spaces in Quantum Mechanics',
    idLabel: null, // Deliberately untranslated to verify WEB-08 explicit missing-translation fallback
    summaryEn: 'Synthetic metadata preview for inner-product state spaces and Hermitian observables.',
    summaryId: null,
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.engr.control-stability',
    disciplineId: 'engineering',
    enLabel: 'Control Stability',
    idLabel: 'Stabilitas Kontrol',
    summaryEn: 'Synthetic metadata preview for feedback loops, pole placement, and damping margins.',
    summaryId: 'Pratinjau metadata sintetis untuk umpan balik, penempatan kutub, dan margin redaman.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.ener.carnot-efficiency',
    disciplineId: 'energy',
    enLabel: 'Carnot Efficiency',
    idLabel: 'Efisiensi Carnot',
    summaryEn: 'Synthetic metadata preview for reversible heat-engine thermodynamic upper bounds.',
    summaryId: 'Pratinjau metadata sintetis untuk batas atas termodinamika mesin kalor reversibel.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.mats.crystal-lattices',
    disciplineId: 'materials-science',
    enLabel: 'Crystal Lattices',
    idLabel: 'Kisi Kristal',
    summaryEn: 'Synthetic metadata preview for Bravais symmetry groups and unit-cell geometry.',
    summaryId: 'Pratinjau metadata sintetis untuk grup simetri Bravais dan geometri sel satuan.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.neur.action-potential',
    disciplineId: 'neuroscience',
    enLabel: 'Action Potential Dynamics',
    idLabel: 'Dinamika Potensial Aksi',
    summaryEn: 'Synthetic metadata preview for voltage-gated ion channels and membrane depolarization.',
    summaryId: 'Pratinjau metadata sintetis untuk kanal ion berpintu tegangan dan depolarisasi membran.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  },
  {
    id: 'synthetic.aero.orbital-transfer',
    disciplineId: 'aerospace',
    enLabel: 'Orbital Transfer Maneuvers',
    idLabel: 'Manuver Transfer Orbit',
    summaryEn: 'Synthetic metadata preview for impulsive delta-v budgets and Hohmann transfer ellipses.',
    summaryId: 'Pratinjau metadata sintetis untuk anggaran delta-v impulsif dan elips transfer Hohmann.',
    status: 'SYNTHETIC_EDUCATIONAL',
    owningRepository: 'synthetic',
    sourceRefId: SYNTHETIC_SOURCE_REF
  }
];

/**
 * Verified acyclic prerequisite_to_dependent edges (0 self-loops, 0 cycles, 100% valid targets).
 */
export const SYNTHETIC_EDGES: ProducerEdge[] = [
  { prerequisite_id: 'synthetic.math.first', dependent_id: 'synthetic.math.second' },
  { prerequisite_id: 'synthetic.math.set-theory', dependent_id: 'synthetic.math.diff-calculus' },
  { prerequisite_id: 'synthetic.math.set-theory', dependent_id: 'synthetic.math.linear-algebra' },
  { prerequisite_id: 'synthetic.math.set-theory', dependent_id: 'synthetic.stat.probability-axioms' },
  { prerequisite_id: 'synthetic.math.diff-calculus', dependent_id: 'synthetic.phys.classical-mechanics' },
  { prerequisite_id: 'synthetic.math.linear-algebra', dependent_id: 'synthetic.phys.classical-mechanics' },
  { prerequisite_id: 'synthetic.math.diff-calculus', dependent_id: 'synthetic.csci.numerical-methods' },
  { prerequisite_id: 'synthetic.math.linear-algebra', dependent_id: 'synthetic.csci.numerical-methods' },
  { prerequisite_id: 'synthetic.math.linear-algebra', dependent_id: 'synthetic.quan.hilbert-spaces' },
  { prerequisite_id: 'synthetic.math.linear-algebra', dependent_id: 'synthetic.robo.forward-kinematics' },
  { prerequisite_id: 'synthetic.math.diff-calculus', dependent_id: 'synthetic.ai.gradient-optimization' },
  { prerequisite_id: 'synthetic.stat.probability-axioms', dependent_id: 'synthetic.ai.gradient-optimization' },
  { prerequisite_id: 'synthetic.phys.classical-mechanics', dependent_id: 'synthetic.astr.keplerian-orbits' },
  { prerequisite_id: 'synthetic.phys.classical-mechanics', dependent_id: 'synthetic.phys.electromagnetism' },
  { prerequisite_id: 'synthetic.phys.classical-mechanics', dependent_id: 'synthetic.engr.control-stability' },
  { prerequisite_id: 'synthetic.phys.classical-mechanics', dependent_id: 'synthetic.ener.carnot-efficiency' },
  { prerequisite_id: 'synthetic.phys.electromagnetism', dependent_id: 'synthetic.chem.atomic-structure' },
  { prerequisite_id: 'synthetic.chem.atomic-structure', dependent_id: 'synthetic.mats.crystal-lattices' },
  { prerequisite_id: 'synthetic.chem.atomic-structure', dependent_id: 'synthetic.biol.cellular-metabolism' },
  { prerequisite_id: 'synthetic.biol.cellular-metabolism', dependent_id: 'synthetic.neur.action-potential' },
  { prerequisite_id: 'synthetic.astr.keplerian-orbits', dependent_id: 'synthetic.aero.orbital-transfer' },
  { prerequisite_id: 'synthetic.csci.numerical-methods', dependent_id: 'synthetic.aero.orbital-transfer' }
];

export function buildSyntheticProducerSnapshot(): ProducerQueryResult {
  const remaining=new Set(SYNTHETIC_CONCEPTS.map(c=>c.id));
  const orderedIds:string[]=[];
  while(remaining.size){
    const ready=[...remaining].filter(id=>!SYNTHETIC_EDGES.some(e=>e.dependent_id===id&&remaining.has(e.prerequisite_id))).sort();
    if(!ready.length)throw Error('SYNTHETIC_CYCLE');
    for(const id of ready){orderedIds.push(id);remaining.delete(id);}
  }
  return {
    contract_id: 'knowledge-graph.query-result.v0.1',
    schema_version: '0.1.0',
    snapshot_sha256: '0'.repeat(64),
    query_digest: '1'.repeat(64),
    operation: 'learning_order',
    status: 'OK',
    ordered_concept_ids: orderedIds,
    edges: SYNTHETIC_EDGES.map((e) => ({
      prerequisite_id: e.prerequisite_id,
      dependent_id: e.dependent_id,
      declaration_refs: [
        { source_ref_id: SYNTHETIC_SOURCE_REF, declaration_kind: 'explicit_edges' }
      ]
    })),
    provenance: {
      snapshot_id: 'kg-snapshot.synthetic',
      edge_direction: 'prerequisite_to_dependent',
      validation_level: 'L0',
      license: 'NOASSERTION',
      source_refs: [
        {
          source_ref_id: SYNTHETIC_SOURCE_REF,
          repository: 'synthetic',
          revision: '0'.repeat(40),
          path: 'fixture.json',
          git_blob_sha: '0'.repeat(40)
        }
      ],
      node_ownership: orderedIds.map((concept_id) => ({
        concept_id,
        owning_repository: 'synthetic',
        owning_source_ref: SYNTHETIC_SOURCE_REF
      }))
    },
    truncated: false,
    diagnostics: {
      truncation_reason: 'NONE',
      max_depth_applied: 8,
      max_results_applied: 96,
      nodes_visited: orderedIds.length,
      total_unbounded_matches: orderedIds.length,
      errors: []
    }
  };
}
