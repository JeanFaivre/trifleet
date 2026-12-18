// Données de démonstration : 3 triporteurs avec un historique réaliste.
// Chargées automatiquement au premier lancement pour tester l'app immédiatement.

const V1 = 'TRI-01'
const V2 = 'TRI-02'
const V3 = 'TRI-03'

export function buildSeedState() {
  const vehicles = [
    {
      id: V1,
      name: 'Cargo Pain Nord',
      plate: 'TR-0417',
      brand_model: 'Babboe Big E-Cargo',
      serial_number: 'BAB-2021-0417',
      motor_type: 'Bafang M400 500W (couple 80 Nm)',
      battery_serial: 'BT-48V20A-1187 — 48 V / 20 Ah (960 Wh)',
      odometer_km: 3420,
      status: 'operationnel',
      assigned_to: 'Dépôt Nord — Kevin M.',
      site: 'Dépôt Nord',
      tags: ['Dépôt Nord', 'Prioritaire'],
      created_at: '2026-01-10T08:00:00.000Z'
    },
    {
      id: V2,
      name: 'Marché Central',
      plate: 'TR-0913',
      brand_model: 'Urban Arrow Family',
      serial_number: 'UA-2022-0913',
      motor_type: 'Bosch Cargo Line 250W (couple 85 Nm)',
      battery_serial: 'BS-500-8842 — 36 V / 13.4 Ah (500 Wh)',
      odometer_km: 7850,
      status: 'a_surveiller',
      assigned_to: 'Site Marché — Sara L.',
      site: 'Site Marché',
      tags: ['Marché', 'Sous garantie'],
      created_at: '2026-01-10T08:05:00.000Z'
    },
    {
      id: V3,
      name: 'Proto Atelier',
      plate: 'TR-0003',
      brand_model: 'DIY Cargo alu (châssis maison)',
      serial_number: 'DIY-2020-0003',
      motor_type: 'Bafang BBSHD 1000W',
      battery_serial: '52V24A-DIY-03 — 52 V / 24 Ah (1248 Wh)',
      odometer_km: 1590,
      status: 'immobilise',
      assigned_to: 'Atelier — Inès R.',
      site: 'Atelier',
      tags: ['Atelier', 'Prototype'],
      created_at: '2026-01-10T08:10:00.000Z'
    }
  ]

  const logs = [
    /* ---------------------------- TRI-01 ---------------------------- */
    {
      id: 'log-01-01',
      vehicle_id: V1,
      date: '2026-01-15T09:20:00.000Z',
      odometer_at_service: 2450,
      type: 'preventif',
      category: 'freinage',
      description: 'Purge hydraulique avant/arrière + remplacement plaquettes avant.',
      parts_used: [
        { name: 'Plaquettes organiques (paire)', qty: 2, unit_cost: 18.5 },
        { name: "Liquide de frein DOT 5.1 (500 ml)", qty: 1, unit_cost: 12 }
      ],
      labor_minutes: 45,
      technician: 'KM',
      next_due_km: 2950,
      next_due_date: null
    },
    {
      id: 'log-01-02',
      vehicle_id: V1,
      date: '2026-03-02T14:00:00.000Z',
      odometer_at_service: 2680,
      type: 'preventif',
      category: 'transmission',
      description: 'Chaîne + cassette remplacées (usure 0.75 %). Réglage dérailleur.',
      parts_used: [
        { name: 'Chaîne KMC e-bike 9v', qty: 1, unit_cost: 32 },
        { name: 'Cassette 11-36T', qty: 1, unit_cost: 45 }
      ],
      labor_minutes: 60,
      technician: 'KM',
      next_due_km: 3680,
      next_due_date: null
    },
    {
      id: 'log-01-03',
      vehicle_id: V1,
      date: '2026-04-18T11:30:00.000Z',
      odometer_at_service: 2810,
      type: 'curatif',
      category: 'roues_pneus',
      description: 'Crevaison roue avant droite — remplacement chambre à air.',
      parts_used: [{ name: 'Chambre à air renforcée 24"', qty: 1, unit_cost: 8.5 }],
      labor_minutes: 20,
      technician: 'SL',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-01-04',
      vehicle_id: V1,
      date: '2026-06-05T08:45:00.000Z',
      odometer_at_service: 2980,
      type: 'controle',
      category: 'direction_pivots',
      description: 'Contrôle jeu de direction + resserrage rotules. Rien à signaler.',
      parts_used: [],
      labor_minutes: 25,
      technician: 'KM',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-01-05',
      vehicle_id: V1,
      date: '2026-07-22T16:10:00.000Z',
      odometer_at_service: 3090,
      type: 'preventif',
      category: 'freinage',
      description: 'Plaquettes arrière + purge complète du circuit.',
      parts_used: [
        { name: 'Plaquettes organiques (paire)', qty: 1, unit_cost: 17 },
        { name: "Liquide de frein DOT 5.1 (500 ml)", qty: 1, unit_cost: 12 }
      ],
      labor_minutes: 40,
      technician: 'KM',
      next_due_km: 3590,
      next_due_date: null
    },
    {
      id: 'log-01-06',
      vehicle_id: V1,
      date: '2026-09-14T10:05:00.000Z',
      odometer_at_service: 3255,
      type: 'curatif',
      category: 'elec_batterie',
      description: 'Connecteur batterie fondu (échauffement) — remplacement XT60.',
      parts_used: [
        { name: 'Connecteur XT60 (paire)', qty: 1, unit_cost: 4.5 },
        { name: 'Gaine thermorétractable', qty: 1, unit_cost: 2 }
      ],
      labor_minutes: 35,
      technician: 'TN',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-01-07',
      vehicle_id: V1,
      date: '2026-11-03T09:00:00.000Z',
      odometer_at_service: 3360,
      type: 'controle',
      category: 'roues_pneus',
      description: 'Contrôle pression 3 roues + voile. Pression ajustée.',
      parts_used: [],
      labor_minutes: 15,
      technician: 'SL',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-01-08',
      vehicle_id: V1,
      date: '2026-12-09T13:40:00.000Z',
      odometer_at_service: 3405,
      type: 'preventif',
      category: 'direction_pivots',
      description: 'Graissage rotules + contrôle parallélisme des roues avant.',
      parts_used: [{ name: 'Graisse marine (cartouche)', qty: 1, unit_cost: 6 }],
      labor_minutes: 30,
      technician: 'KM',
      next_due_km: 3905,
      next_due_date: null
    },

    /* ---------------------------- TRI-02 ---------------------------- */
    {
      id: 'log-02-01',
      vehicle_id: V2,
      date: '2026-02-10T08:30:00.000Z',
      odometer_at_service: 5200,
      type: 'preventif',
      category: 'transmission',
      description: 'Transmission complète : chaîne, cassette et plateau.',
      parts_used: [
        { name: 'Chaîne KMC e-bike 10v', qty: 1, unit_cost: 34 },
        { name: 'Cassette 11-42T', qty: 1, unit_cost: 48 },
        { name: 'Plateau 42T', qty: 1, unit_cost: 29 }
      ],
      labor_minutes: 75,
      technician: 'SL',
      next_due_km: 6200,
      next_due_date: null
    },
    {
      id: 'log-02-02',
      vehicle_id: V2,
      date: '2026-03-28T15:20:00.000Z',
      odometer_at_service: 5480,
      type: 'casse_accident',
      category: 'chassis_caisse',
      description: 'Choc caisse avant (collision poteau) — redressage + reprise de soudures.',
      parts_used: [
        { name: 'Cornière aluminium 40x40', qty: 2, unit_cost: 9 },
        { name: 'Visserie inox (lot)', qty: 1, unit_cost: 4 }
      ],
      labor_minutes: 120,
      technician: 'TN',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-02-03',
      vehicle_id: V2,
      date: '2026-05-16T10:00:00.000Z',
      odometer_at_service: 5790,
      type: 'preventif',
      category: 'freinage',
      description: 'Remplacement disques 180 mm (av+ar) + plaquettes + purge.',
      parts_used: [
        { name: 'Disque 180 mm', qty: 2, unit_cost: 26 },
        { name: 'Plaquettes métalliques (paire)', qty: 1, unit_cost: 19 },
        { name: "Liquide de frein DOT 5.1 (500 ml)", qty: 1, unit_cost: 12 }
      ],
      labor_minutes: 70,
      technician: 'KM',
      next_due_km: 6290,
      next_due_date: null
    },
    {
      id: 'log-02-04',
      vehicle_id: V2,
      date: '2026-07-02T09:15:00.000Z',
      odometer_at_service: 6120,
      type: 'controle',
      category: 'elec_batterie',
      description: 'Test capacité batterie : SOH 92 %, cellules équilibrées.',
      parts_used: [],
      labor_minutes: 30,
      technician: 'TN',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-02-05',
      vehicle_id: V2,
      date: '2026-08-21T14:30:00.000Z',
      odometer_at_service: 6480,
      type: 'curatif',
      category: 'roues_pneus',
      description: 'Pneu arrière lisse — remplacement pneu + chambre.',
      parts_used: [
        { name: 'Pneu Schwalbe Big Ben 26"', qty: 1, unit_cost: 42 },
        { name: 'Chambre à air 26"', qty: 1, unit_cost: 9 }
      ],
      labor_minutes: 40,
      technician: 'SL',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-02-06',
      vehicle_id: V2,
      date: '2026-10-09T11:00:00.000Z',
      odometer_at_service: 7010,
      type: 'preventif',
      category: 'direction_pivots',
      description: 'Réfection colonne de direction : remplacement roulements.',
      parts_used: [{ name: 'Roulements de direction (kit)', qty: 1, unit_cost: 24 }],
      labor_minutes: 90,
      technician: 'KM',
      next_due_km: 7510,
      next_due_date: null
    },
    {
      id: 'log-02-07',
      vehicle_id: V2,
      date: '2026-11-27T16:45:00.000Z',
      odometer_at_service: 7520,
      type: 'curatif',
      category: 'transmission',
      description: 'Ressort de tendeur de chaîne cassé — tendeur remplacé, tension réglée.',
      parts_used: [{ name: 'Tendeur de chaîne', qty: 1, unit_cost: 18 }],
      labor_minutes: 35,
      technician: 'SL',
      next_due_km: 8520,
      next_due_date: null
    },

    /* ---------------------------- TRI-03 ---------------------------- */
    {
      id: 'log-03-01',
      vehicle_id: V3,
      date: '2026-04-05T10:20:00.000Z',
      odometer_at_service: 850,
      type: 'preventif',
      category: 'freinage',
      description: 'Plaquettes + purge circuit. Réglage étriers.',
      parts_used: [
        { name: 'Plaquettes (paire)', qty: 1, unit_cost: 16 },
        { name: "Liquide de frein DOT 5.1 (500 ml)", qty: 1, unit_cost: 12 }
      ],
      labor_minutes: 45,
      technician: 'IN',
      next_due_km: 1350,
      next_due_date: null
    },
    {
      id: 'log-03-02',
      vehicle_id: V3,
      date: '2026-06-18T09:40:00.000Z',
      odometer_at_service: 1120,
      type: 'curatif',
      category: 'elec_batterie',
      description: 'Cellule faible sur pack 52 V — remplacement BMS + équilibrage.',
      parts_used: [
        { name: 'BMS 52 V 40 A', qty: 1, unit_cost: 65 },
        { name: 'Nickel band (2 m)', qty: 1, unit_cost: 5 }
      ],
      labor_minutes: 150,
      technician: 'TN',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-03-03',
      vehicle_id: V3,
      date: '2026-09-02T13:10:00.000Z',
      odometer_at_service: 1400,
      type: 'curatif',
      category: 'roues_pneus',
      description: '6 rayons cassés roue avant gauche — re-rayonnage + tension.',
      parts_used: [{ name: 'Rayons 13G inox', qty: 6, unit_cost: 1.5 }],
      labor_minutes: 60,
      technician: 'SL',
      next_due_km: null,
      next_due_date: null
    },
    {
      id: 'log-03-04',
      vehicle_id: V3,
      date: '2026-12-11T08:15:00.000Z',
      odometer_at_service: 1590,
      type: 'casse_accident',
      category: 'chassis_caisse',
      description:
        "Rupture du support d'amortisseur arrière droit après surcharge. Véhicule immobilisé en attente de reprise de soudure.",
      parts_used: [{ name: 'Amortisseur arrière (renforcé)', qty: 1, unit_cost: 78 }],
      labor_minutes: 90,
      technician: 'IN',
      next_due_km: null,
      next_due_date: null
    }
  ]

  const tickets = [
    {
      id: 'tkt-01-01',
      vehicle_id: V1,
      date: '2026-10-12T07:50:00.000Z',
      reporter: 'Kevin M.',
      severity: 'basse',
      note: 'Selle qui grince fort au pédalage en danseuse.',
      resolved: true,
      resolved_at: '2026-10-14T09:00:00.000Z'
    },
    {
      id: 'tkt-02-01',
      vehicle_id: V2,
      date: '2026-09-30T18:20:00.000Z',
      reporter: 'Sara L.',
      severity: 'basse',
      note: "Feu arrière ne s'allume plus (câble débranché).",
      resolved: true,
      resolved_at: '2026-10-02T08:30:00.000Z'
    },
    {
      id: 'tkt-02-02',
      vehicle_id: V2,
      date: '2026-12-14T07:35:00.000Z',
      reporter: 'Sara L.',
      severity: 'moyenne',
      note: 'Bruit métallique côté transmission dans les côtes, plus marqué en charge lourde.',
      resolved: false,
      resolved_at: null
    },
    {
      id: 'tkt-03-01',
      vehicle_id: V3,
      date: '2026-12-05T16:40:00.000Z',
      reporter: 'Inès R.',
      severity: 'basse',
      note: 'Éclairage avant clignote de façon intermittente.',
      resolved: false,
      resolved_at: null
    },
    {
      id: 'tkt-03-02',
      vehicle_id: V3,
      date: '2026-12-11T08:20:00.000Z',
      reporter: 'Inès R.',
      severity: 'critique',
      note: "Fissure sur la soudure du bras oscillant — véhicule immobilisé, ne pas utiliser.",
      resolved: false,
      resolved_at: null
    }
  ]

  // Filtres d'affichage de démonstration (chips persistés sur le dashboard).
  const savedFilters = [
    { id: 'flt-depot-nord', label: 'Dépôt Nord', status: 'all', tag: 'Dépôt Nord', alerts: false },
    { id: 'flt-averifier', label: 'À vérifier', status: 'all', tag: 'Sous garantie', alerts: false }
  ]

  return {
    version: 1,
    seeded_at: '2026-12-18T08:00:00.000Z',
    sites: ['Dépôt Nord', 'Site Marché', 'Atelier'],
    vehicles,
    logs,
    tickets,
    savedFilters
  }
}
