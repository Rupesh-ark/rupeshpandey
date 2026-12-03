export type LifePropId = 'profile' | 'career' | 'projects' | 'education' | 'contact';

export interface LifeProp {
  id: LifePropId;
  label: string;
  code: string;
  color: string;
  accent: string;
  readout: {
    catalog: string;
    role: string;
    portrait?: {
      src: string;
      alt: string;
    };
    records: Array<{
      label: string;
      value: string;
      detail?: string;
      href?: string;
    }>;
  };
}

export const LIFE_PROPS: LifeProp[] = [
  {
    id: 'profile',
    label: 'Profile',
    code: 'R',
    color: '#a32e22',
    accent: '#d9a441',
    readout: {
      catalog: 'R-00 · ID',
      role: 'Data engineer with 3+ years across data, platform, and product engineering. Most recently built Databricks lakehouse pipelines, ordering logic, and KPI models for retail and manufacturing clients. Until April 2027, studying electronics and low-level programming full time.',
      portrait: {
        src: '/images/Rupesh_Pandey-480.webp',
        alt: 'Rupesh Pandey',
      },
      records: [
        { label: 'ROLE', value: 'Data engineer', detail: 'Databricks · PySpark · Azure' },
        { label: 'NOW', value: 'Electronics & low-level programming', detail: 'PCB design and logic circuits · performance-aware programming in C · writing about it from 2027' },
        { label: 'STATUS', value: 'Open to roles from April 2027', detail: 'UK Graduate visa until Sept 2028' },
        { label: 'EXPERIENCE', value: '3+ years', detail: 'Data pipelines, platform systems, and product tooling' },
        { label: 'OSS', value: 'boardgame.io maintainer' },
        { label: 'STUDY', value: 'MSc Software Engineering', detail: 'Heriot-Watt University · graduated 2026' },
        { label: 'BASE', value: 'United Kingdom' },
      ],
    },
  },
  {
    id: 'career',
    label: 'Career',
    code: 'C',
    color: '#d9a441',
    accent: '#a32e22',
    readout: {
      catalog: 'R-01 · EXP',
      role: 'Data engineering, open source maintenance, product engineering, and platform systems',
      records: [
        { label: 'DEC 2026 - NOW', value: 'Self-directed study', detail: 'Electronics from circuits to an ALU built from chips · CPU decoding, simulation, and profiling in C · content to follow in 2027' },
        { label: 'AUG - DEC 2026', value: 'Data Engineer · Contract', detail: 'Budapest data consultancy · remote · Databricks lakehouse delivery for retail and manufacturing clients' },
        { label: '2026 · RETAIL', value: 'Fresh & promotional suggested ordering', detail: 'National grocery co-op · order-engine changes in PySpark, Synapse-to-Databricks feed migration with full row parity, sandboxed pipeline integration tests in CI' },
        { label: '2026 · MFG', value: 'Machine events to availability KPIs', detail: 'Precast concrete plant · test-first PySpark fact table validated on 100 days of live data, shift-plan app on Databricks Apps and Lakebase' },
        { label: 'OSS', value: 'boardgame.io', detail: 'Active maintainer · TypeScript game-state framework', href: 'https://boardgame.io/' },
        { label: '2023 - 2024', value: 'Engineer & Catalyst · CEO Office', detail: 'Bizom, Bengaluru · BNPL integration, business reviews, suggested-order ownership' },
        { label: '2022', value: 'Data Scientist · CEO Office', detail: 'Bizom, Bengaluru · churn analysis, Catalog as a Service, DAU and efficiency prototypes' },
        { label: '2021 - 2022', value: 'Software Engineer · Platform', detail: 'Bizom, Bengaluru · alert infrastructure, legacy rewrites, cron operations' },
        { label: '2021 - 2022', value: 'Software Engineer Intern · Analytics', detail: 'Bizom, Bengaluru · client reports, dashboards, alerts, and report migration tooling' },
      ],
    },
  },
  {
    id: 'projects',
    label: 'Projects',
    code: 'P',
    color: '#b06a2c',
    accent: '#d9a441',
    readout: {
      catalog: 'R-02 · PROTO',
      role: 'Playable prototypes, systems, and engineering experiments',
      records: [
        { label: '2026', value: 'Empires of the Skies', detail: '6-player strategy game · MCTS AI tuned with CMA-ES · TypeScript, React, boardgame.io', href: 'https://empiresofthesky.com/' },
        { label: '2025 · RHYTHM', value: "Nimina's Rhythm", detail: 'Unity, C#', href: 'https://cw2-gp5.itch.io/niminas-rhythm' },
        { label: '2025 · SIM', value: 'Coffee Shop Simulation', detail: 'Java, JavaFX', href: 'https://github.com/Saverio976/CoffeeShop' },
        { label: '2022', value: 'Student Management System', detail: 'C++ · inverted-list indexing', href: 'https://github.com/Rupesh-ark/StudentManagementSystem' },
      ],
    },
  },
  {
    id: 'education',
    label: 'Education',
    code: 'E',
    color: '#6f8e5a',
    accent: '#a8bf7e',
    readout: {
      catalog: 'R-03 · EDU',
      role: 'Software engineering, information science, and game-development foundations',
      records: [
        { label: '2026', value: 'MSc Software Engineering', detail: 'Heriot-Watt University · Edinburgh, UK' },
        { label: '2022', value: 'B.E. Information Science & Engineering', detail: 'Visvesvaraya Technological University · Bengaluru, India' },
        { label: '2021', value: 'Diploma in Game Development', detail: 'Backstage Pass Institute · systems, gameplay, and production fundamentals' },
      ],
    },
  },
  {
    id: 'contact',
    label: 'Contact',
    code: '@',
    color: '#7d5a9e',
    accent: '#d9a441',
    readout: {
      catalog: 'R-04 · LINK',
      role: 'Email, GitHub, LinkedIn, and location',
      records: [
        { label: 'EMAIL', value: 'pandeyrupesh00@gmail.com', href: 'mailto:pandeyrupesh00@gmail.com' },
        { label: 'GITHUB', value: '@Rupesh-ark', href: 'https://github.com/Rupesh-ark' },
        { label: 'LINKEDIN', value: '/in/ssh-rupesh', href: 'https://www.linkedin.com/in/ssh-rupesh/' },
        { label: 'BASE', value: 'United Kingdom' },
      ],
    },
  },
];

export function getLifeProp(id: LifePropId): LifeProp {
  return LIFE_PROPS.find((prop) => prop.id === id) ?? LIFE_PROPS[0];
}

export function getNextLifePropId(current: LifePropId, direction: 1 | -1): LifePropId {
  const currentIndex = LIFE_PROPS.findIndex((prop) => prop.id === current);
  const nextIndex = (currentIndex + direction + LIFE_PROPS.length) % LIFE_PROPS.length;
  return LIFE_PROPS[nextIndex].id;
}
