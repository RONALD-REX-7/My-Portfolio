import { z } from 'zod';

export const ProjectMediaSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string(),
  kind: z.enum(['bench-hardware', 'application-ui']),
});

export const ProjectSubsystemSchema = z.object({
  name: z.string(),
  interfaceOrModule: z.string(),
  detail: z.string(),
  status: z.string(),
});

export const ProjectMetricSchema = z.object({
  label: z.string(),
  value: z.string(),
  basis: z.string(),
});

export const ProjectSchema = z.object({
  number: z.string(),
  slug: z.string(),
  title: z.string(),
  tagline: z.string(),
  category: z.string(),
  context: z.string(),
  maturityStage: z.string(),
  maturityBadgeType: z.enum(['bench-tested', 'software-tested', 'prototype-simulated']),
  role: z.string(),
  objective: z.string(),
  problemDefinition: z.string(),
  objectives: z.array(z.string()).min(1),
  architectureSummary: z.string(),
  implementationHighlights: z.array(z.string()).min(1),
  technicalDecisions: z.array(z.string()).min(1),
  verifiedContributions: z.array(z.string()).min(1),
  teamAndAttribution: z.string(),
  technologies: z.array(z.string()).min(1),
  challenges: z.array(z.string()).min(1),
  verifiedResults: z.array(z.string()).min(1),
  futureScope: z.array(z.string()).min(1),
  evidenceAndReality: z.string(),
  metrics: z.array(ProjectMetricSchema).min(1),
  subsystems: z.array(ProjectSubsystemSchema).min(1),
  media: z.array(ProjectMediaSchema),
  mediaNote: z.string(),
  repoUrl: z.url(),
  demoUrl: z.url().optional(),
  diagramNodes: z.array(z.object({ label: z.string(), detail: z.string() })).min(3),
});

export type Project = z.infer<typeof ProjectSchema>;

export const PROJECTS: Project[] = [
  {
    number: '1',
    slug: 'sih26025',
    title: 'MINE GUARD (SIH26025)',
    tagline: 'AI-Enabled Mine Subsidence Monitoring & Early-Warning System (Ministry of Coal)',
    category: 'IoT · Edge TinyML · Statutory Operations',
    context: 'Smart India Hackathon 2026 · Ministry of Coal / Coal India Limited (DGMS CMR 2017 Reg 112 & 114)',
    maturityStage: 'Stage 2-3: Firmware Implemented & Software Prototype',
    maturityBadgeType: 'prototype-simulated',
    role: 'System Architecture, Firmware & Web Prototype Lead',
    objective:
      'Design a low-cost, open-architecture underground strata sensing and early-warning prototype aligned with DGMS CMR 2017.',
    problemDefinition:
      'Underground coal mines face unexpected ground convergence, roof sagging, and subsidence. Imported monitoring stations cost INR 1,50,000 to 4,50,000 per unit, limiting dense colliery coverage.',
    objectives: [
      'Architect an open subsurface node targeting INR 4,850 projected BOM using COTS sensors, ESP32-S3, and LoRa IN865.',
      'Implement deterministic ESP32-S3 C++ / FreeRTOS firmware with static EWMA and MAD Z-score thresholds exported from Python.',
      'Build a statutory operations dashboard aligned with CMR 2017 Reg 112, separating synthetic data from pending field hardware.',
    ],
    architectureSummary:
      'ESP32-S3 FreeRTOS firmware (PlatformIO, SX1262 LoRa IN865, BNO085/MPU6050, ADS1220 24-bit ADC), a Python Edge AI pipeline exporting static C headers, and a Next.js 16 + Supabase dashboard.',
    implementationHighlights: [
      'Firmware (`firmware/src/`): Circular buffer (N = 30), adaptive 300 s / 10 s telemetry interval, and packed 20-byte CRC-16 LoRa packet (865.2 MHz).',
      'Edge AI (`ml/`): Synthetic geotechnical evaluator (`ml/evaluate_model.py`, seed 123) exporting deterministic C headers (`ml/tinyml_export.py`) with zero heap allocation.',
      'Dashboard (`src/`): 12 Next.js/TypeScript views, Zod ingestion (`/api/telemetry/ingest`), Supabase RLS, and 5-state risk engine.',
    ],
    technicalDecisions: [
      'Exported Python EWMA/MAD Z-score thresholds as static C headers for deterministic execution without heap allocation.',
      'Added Pearson cross-station correlation (r > +0.75) and multi-modal agreement to suppress single-sensor false positives.',
      'Scoped dashboard telemetry as synthetic simulation while physical field integration and statutory certification remain future work.',
    ],
    verifiedContributions: [
      'Designed the strata monitoring software prototype and ESP32-S3 PlatformIO firmware framework',
      'Led system architecture, 10-tier evidence docs, and Next.js / Supabase dashboard prototyping',
      'Built Python Edge AI anomaly pipeline (EWMA, MAD Z-scores) exporting C headers',
    ],
    teamAndAttribution:
      'Lead Architect & Maintainer across firmware architecture, Python TinyML benchmark, evidence ledger, and Next.js / Supabase demonstrator.',
    technologies: [
      'ESP32-S3',
      'Embedded C++',
      'FreeRTOS',
      'PlatformIO',
      'SX1262 LoRa IN865',
      'Python (EWMA / MAD)',
      'Next.js 16',
      'TypeScript',
      'Supabase',
    ],
    challenges: [
      'Preventing single-sensor vibration spikes from triggering false subsidence alarms',
      'Separating BOM estimates, synthetic ML benchmarks, bench probes, and missing field logs',
    ],
    verifiedResults: [
      'ESP32-S3 PlatformIO build passes with 0 errors (6.4% RAM, 9.9% Flash).',
      'Platform passes ESLint, 42/42 Vitest tests across 9 suites, and builds all 21 Next.js routes.',
      'Synthetic ML benchmark (`ml/evaluate_model.py`, 1,000 samples) achieves 93.00% recall and 83.60% accuracy.',
    ],
    futureScope: [
      'Complete physical multi-sensor bus integration (BNO085, ADS1220, geophone) with raw calibration CSV logs.',
      'Conduct physical sub-GHz RF propagation trials beyond the bench.',
      'Pursue statutory intrinsic safety (Ex i) and CIMFR / DGMS certification before any colliery evaluation.',
    ],
    evidenceAndReality:
      'ESP32-S3 firmware compiles deterministically, 42/42 tests pass, and the web demonstrator is live. Physical sensor integration is incomplete and dashboard telemetry is synthetic.',
    metrics: [
      { label: 'Firmware Memory', value: '6.4% RAM · 9.9% Flash', basis: 'Tier 3 PlatformIO ESP32-S3 build' },
      { label: 'Software Tests', value: '42 / 42 Vitest', basis: 'Tier 4 automated CI suites' },
      { label: 'Synthetic ML Recall', value: '93.00% Recall · 83.60% Acc', basis: 'Tier 5 1,000 synthetic vectors' },
      { label: 'Target Unit BOM', value: 'INR 4,850 (Projected)', basis: 'Tier 1 design cost estimate' },
    ],
    subsystems: [
      {
        name: 'Tilt & Strain Drivers',
        interfaceOrModule: 'I2C (0x4A/0x68) & SPI',
        detail: 'BNO085/MPU6050 tilt driver and ADS1220 24-bit strain bridge interface.',
        status: 'Firmware implemented · partial bench probe',
      },
      {
        name: 'Edge TinyML & LoRa Packet',
        interfaceOrModule: 'ESP32-S3 + SX1262 (865.2 MHz)',
        detail: 'N=30 buffer, EWMA + MAD Z-scores, 20-byte CRC-16 packet (300s/10s interval).',
        status: 'Compiles deterministically (Tier 3)',
      },
      {
        name: 'Ingestion & Analytics API',
        interfaceOrModule: 'POST /api/telemetry/ingest + Supabase',
        detail: 'Zod validation, Pearson correlation, 5-state risk engine, and audit tables.',
        status: 'Software tested (42/42 Vitest)',
      },
      {
        name: 'DGMS CMR 2017 Dashboard',
        interfaceOrModule: 'Next.js 16 + TypeScript',
        detail: '12 views, mine panel canvas, shift sign-off, and Form IV compliance.',
        status: 'Live demonstrator (synthetic telemetry)',
      },
    ],
    media: [
      {
        src: '/images/projects/mineguard-dashboard.webp',
        alt: 'MINE GUARD SIH26025 dashboard showing synthetic colliery panel GIS, 16-node telemetry, and risk panel',
        caption: 'Simulated Web UI (mineguard-sih26025.vercel.app) showing synthetic Bhowra-West Colliery telemetry and CMR 2017 shift workflow.',
        kind: 'application-ui',
      },
    ],
    mediaNote:
      'Live web demonstrator rendered with synthetic telemetry; physical colliery installation remains in progress.',
    repoUrl: 'https://github.com/RONALD-REX-7/SIH26025',
    demoUrl: 'https://mineguard-sih26025.vercel.app/',
    diagramNodes: [
      { label: 'ESP32-S3 Firmware', detail: 'Embedded C++ + FreeRTOS + SX1262 LoRa IN865' },
      { label: 'Edge AI Pipeline', detail: 'Python EWMA + MAD Z-scores -> static C headers' },
      { label: 'Telemetry Backend', detail: 'Zod ingestion API + Supabase + Pearson fusion' },
      { label: 'Operations Dashboard', detail: 'Next.js 16 + TypeScript DGMS CMR 2017 views' },
    ],
  },
  {
    number: '2',
    slug: 'lumaguard',
    title: 'LumaGuard',
    tagline: 'Context-Aware Micro-Workspace Hazard & Proximity Guard',
    category: 'Embedded Systems · Hardware Bench Prototype',
    context: 'Anna University ECE Mini Project (November 2026) · 3-Member Team on Physical Breadboard',
    maturityStage: 'Stage 4: Hardware Bench Tested',
    maturityBadgeType: 'bench-tested',
    role: 'Embedded Firmware Architecture, State Machine & PlatformIO CI',
    objective:
      'Replace basic threshold-to-buzzer circuits with a deterministic ATmega328P safety monitor using temporal persistence, hysteresis, and OLED telemetry.',
    problemDefinition:
      'Direct sensor-to-buzzer circuits suffer from false alarms on brief flashes, output chatter near trip distances, and silent failure if an ultrasonic echo disconnects.',
    objectives: [
      'Filter optical flame transients with >= 250 ms continuous confirmation before alerting.',
      'Prevent proximity chatter via bi-level hysteresis (trip <= 30.0 cm, clear > 33.0 cm for >= 350 ms) and EMA smoothing.',
      'Flag missing ultrasonic echoes after 800 ms (NO ECHO) and persist hazard counts in ATmega328P EEPROM.',
    ],
    architectureSummary:
      'Non-blocking millis() executive on ATmega328P (16 MHz) polling HC-SR04 (D2/D3) and IR flame (D9/A0), driving an SSD1306 OLED (0x3C), LEDs (D4/D5), 2.4 kHz buzzer (D6), and pushbutton (D7).',
    implementationHighlights: [
      'Non-Blocking Scheduler (`src/main.cpp`): Polls sensors every 100 ms, refreshes OLED every 250 ms, and logs serial every 500 ms without delay().',
      'Single-Button Control: 35 ms debounced INPUT_PULLUP switch; short press (< 2.0 s) mutes buzzer, long press (>= 2.0 s) toggles ARMED / DISARMED.',
      'Non-Volatile Counter: EEPROM 0x0000 stores signature 0xF17E and a 32-bit `hazardStarts` counter across power cycles.',
    ],
    technicalDecisions: [
      'Enforced >= 250 ms optical confirmation for flame alerts and 1,200 ms hold (AO >= 850, DO = HIGH) to clear.',
      'Used bi-level proximity hysteresis (30.0 cm trip / 33.0 cm clear) and 800 ms stale-echo timeout instead of holding stale distance.',
      'Removed DHT22 from the final circuit after unreliable single-wire reads.',
    ],
    verifiedContributions: [
      'Authored the non-blocking millis() scheduler, hysteresis, and mute/arm state machine',
      'Built EEPROM counter persistence (0xF17E) and SSD1306 I2C OLED telemetry formatting',
      'Configured automated PlatformIO (`nanoatmega328`) GitHub Actions CI',
    ],
    teamAndAttribution:
      'Firmware Architecture & PlatformIO CI by Ronald Rex C H; Hardware Assembly by Rahul P; Prototyping & Documentation by Rudra Kumar M.',
    technologies: [
      'Arduino Nano (ATmega328P)',
      'Embedded C++',
      'PlatformIO',
      'HC-SR04 Ultrasonic',
      'IR Flame Sensor',
      'SSD1306 OLED (I2C)',
    ],
    challenges: [
      'Filtering optical flashes and 30 cm chatter without slowing hazard response',
      'Ensuring disconnected ultrasonic sensors report NO ECHO instead of SAFE',
    ],
    verifiedResults: [
      'All 9 bench scenarios (IT-01 to IT-09: Arm, Intrusion, 250 ms Flame, Dual Hazard, Mute, Arm/Disarm, Hysteresis, Echo Timeout, EEPROM) passed on breadboard.',
      'PlatformIO `nanoatmega328` build passes: 729 / 2,048 B RAM (35.6%) and 21,660 / 30,720 B Flash (70.5%).',
      '830-point breadboard prototype assembled and photographed displaying live OLED output ("Luma Guard / Armed / Dist: 12.5 cm").',
    ],
    futureScope: [
      'Move from solderless breadboard wiring to a soldered carrier and rigid enclosure if extended.',
      'Add UART telemetry export or secondary thermal sensing after bench characterization.',
    ],
    evidenceAndReality:
      '830-point breadboard prototype bench-tested across IT-01 through IT-09 with live OLED output and passing PlatformIO CI. Academic workbench demonstrator only.',
    metrics: [
      { label: 'SRAM Footprint', value: '729 / 2,048 B (35.6%)', basis: 'ATmega328P PlatformIO build' },
      { label: 'Flash Footprint', value: '21,660 / 30,720 B (70.5%)', basis: 'Includes Adafruit GFX + SSD1306' },
      { label: 'Bench Scenarios', value: '9 / 9 Passed (IT-01..09)', basis: 'Physical 830-pt breadboard tests' },
      { label: 'Target Cycle Timing', value: '250 ms Flame · 800 ms Stale', basis: 'Non-blocking millis() scheduler' },
    ],
    subsystems: [
      {
        name: 'HC-SR04 Ultrasonic Ranging',
        interfaceOrModule: 'TRIG D2 · ECHO D3',
        detail: '25 ms echo timeout, 0.60/0.40 EMA smoothing, 30.0 cm trip / 33.0 cm clear hysteresis.',
        status: 'Hardware bench tested (IT-02, IT-07, IT-08)',
      },
      {
        name: 'IR Optical Flame Channel',
        interfaceOrModule: 'DO D9 · AO A0',
        detail: 'Triggers on DO LOW or AO <= 800 held >= 250 ms; clears after 1,200 ms hold at AO >= 850.',
        status: 'Hardware bench tested (IT-03, IT-04)',
      },
      {
        name: 'Operator Pushbutton & EEPROM',
        interfaceOrModule: 'D7 (INPUT_PULLUP) · Addr 0x0000',
        detail: '35 ms debounce, <2 s audio mute vs >=2 s ARM/DISARM toggle, 0xF17E hazard counter.',
        status: 'Hardware bench tested (IT-05, IT-06, IT-09)',
      },
      {
        name: 'Local OLED & Audio/Visual Outputs',
        interfaceOrModule: 'I2C 0x3C · D4/D5 LEDs · D6 Buzzer',
        detail: 'SSD1306 128x64 telemetry screen + Safe/Hazard LEDs + 2.4 kHz variable-cadence piezo.',
        status: 'Hardware bench tested (IT-01..IT-04)',
      },
    ],
    media: [
      {
        src: '/images/projects/lumaguard-breadboard-bench.jpg',
        alt: 'LumaGuard 830-point breadboard bench assembly with Arduino Nano, SSD1306 OLED, HC-SR04 ultrasonic sensor, IR flame module, LEDs, buzzer, and pushbutton',
        caption: 'Physical 830-point breadboard prototype displaying live SSD1306 OLED telemetry ("Luma Guard / Armed / Dist: 12.5 cm").',
        kind: 'bench-hardware',
      },
    ],
    mediaNote: 'Direct capture of the physical 830-point breadboard assembly operated on the laboratory bench.',
    repoUrl: 'https://github.com/RONALD-REX-7/LumaGuard',
    diagramNodes: [
      { label: 'Sensory Inputs', detail: 'HC-SR04 (D2/D3) + IR Flame (D9/A0) + Button (D7)' },
      { label: 'ATmega328P Engine', detail: '250 ms flame hold + 30/33 cm hysteresis + EEPROM' },
      { label: 'Operator Control', detail: 'Single-button <2 s mute / >=2 s arm state machine' },
      { label: 'Local Telemetry', detail: 'SSD1306 OLED (0x3C) + LEDs (D4/D5) + 2.4 kHz buzzer' },
    ],
  },
  {
    number: '3',
    slug: 'quartzsentry',
    title: 'QUARTZSENTRY',
    tagline: 'EV Battery Thermal Runaway Early-Warning Demonstrator (Runner-up, BIS World Standards Day 2026)',
    category: 'Battery Safety Simulation · Frontend Engineering',
    context: 'BIS World Standards Day 2026 (October 2026 · Runner-up) · Team METRYPHOR',
    maturityStage: 'Stage 3: Software Tested / Demonstrator',
    maturityBadgeType: 'software-tested',
    role: 'Simulation & Frontend Developer (Team METRYPHOR)',
    objective:
      'Model multimodal early precursors (dT/dt, EIS Nyquist curves, acoustic bursts, and off-gas VOCs) to address voltage masking and thermistor lag.',
    problemDefinition:
      'Standard BMS designs rely on pack voltage and surface thermistors, which often react only after internal exothermic venting or thermal runaway begins.',
    objectives: [
      'Simulate four precursor signals across a 16-cell Li-ion pack: GD-EIS (Rohm/Rct), acoustic RMS, H2/VOC ppm, and dT/dt.',
      'Implement a 4-tier severity state machine (Normal -> Advisory -> Warning -> Critical) with event logs.',
      'Separate software simulation clearly from unbuilt physical transducers and analog front-end (AFE) hardware.',
    ],
    architectureSummary:
      'Deterministic 100 ms in-memory engine (`src/simulation.ts`) modeling a 16-cell Li-ion pack for a React 19, TypeScript, Vite, and Recharts/SVG dashboard.',
    implementationHighlights: [
      'Simulation Core (`src/simulation.ts`): 100-sample rolling buffers for voltage, thermal drift, EIS (`eis_rohm` / `eis_rct`), acoustic RMS, H2 ppm, and fault injection.',
      'SVG Nyquist & Domain Plots (`src/views.tsx`): Real-time Warburg impedance shift and multi-channel sensor trajectories in-browser.',
      'Quality Gates: Oxlint static analysis, TypeScript build checks, and 6.16:1 WCAG 2.1 AA contrast.',
    ],
    technicalDecisions: [
      'Modeled Nyquist curves and dT/dt precursors deterministically in memory for repeatable competition demos.',
      'Documented a 6-subsystem Evidence Matrix clarifying that physical EIS circuits, gas sensors, acoustic transducers, and HV contactors remain unbuilt.',
    ],
    verifiedContributions: [
      'Built synthetic telemetry models, severity scoring, and Recharts/SVG plots in TypeScript, React, and Vite',
      'Earned Runner-up at BIS World Standards Day 2026 (Oct 2026) with Team METRYPHOR',
      'Configured Oxlint static checks and GitHub Actions CI',
    ],
    teamAndAttribution:
      'Team METRYPHOR entry for BIS World Standards Day 2026; simulation engine, severity UI, SVG Nyquist plots, and Oxlint CI by Ronald Rex C H.',
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts / SVG', 'Oxlint'],
    challenges: [
      'Displaying four precursor domains (thermal, EIS, acoustic, gas) clearly in one operator view',
      'Preventing software competition demos from being mistaken for physical BMS hardware',
    ],
    verifiedResults: [
      'Runner-up at Bureau of Indian Standards (BIS) World Standards Day 2026 (Oct 2026).',
      'Live demonstrator passes Oxlint + TypeScript/Vite CI with 6.16:1 WCAG 2.1 AA contrast.',
    ],
    futureScope: [
      'Integrate physical ultrasonic transducer and H2/VOC sensing front-end (repo Issue #2).',
      'Design and bench-characterize a physical frequency-sweep impedance AFE.',
    ],
    evidenceAndReality:
      'Live web demonstrator with passing CI and BIS Runner-up recognition. All 16-cell telemetry and Nyquist curves are synthetic; physical AFE and transducers remain unbuilt.',
    metrics: [
      { label: 'Recognition', value: 'Runner-up · Oct 2026', basis: 'BIS World Standards Day 2026' },
      { label: 'Simulated Pack Model', value: '16 Cells · 100 Hz / 100 ms', basis: 'Deterministic in-memory engine' },
      { label: 'Accessibility Ratio', value: '6.16:1 Contrast', basis: 'WCAG 2.1 AA verified in repo' },
      { label: 'Hardware Integration', value: 'Incomplete (Backlog)', basis: 'No physical EIS AFE or gas sensors' },
    ],
    subsystems: [
      {
        name: '16-Cell Synthetic Engine',
        interfaceOrModule: 'src/simulation.ts',
        detail: 'Simulates cell voltages, thermal drift, EIS Rohm/Rct, acoustic RMS, and H2/VOC ppm.',
        status: 'Stage 2-3: Software demonstrator',
      },
      {
        name: 'EIS Nyquist & Trend Views',
        interfaceOrModule: 'Recharts + Custom SVG',
        detail: 'Interactive Nyquist curve shift and 100-sample multi-channel time-series plots.',
        status: 'Stage 3: Software tested in CI',
      },
      {
        name: '4-Tier Risk State Machine',
        interfaceOrModule: 'Normal -> Advisory -> Warning -> Critical',
        detail: 'Fusion scoring and simulated contactor isolation audit log.',
        status: 'Software state engine only',
      },
      {
        name: 'Physical Transducers & EIS AFE',
        interfaceOrModule: 'Ultrasonic + Gas + Potentiostat',
        detail: 'Physical analog front-end, potentiostat sweep, and HV relays.',
        status: 'Stage 1: Planned / Incomplete',
      },
    ],
    media: [
      {
        src: '/images/projects/quartzsentry-dashboard.webp',
        alt: 'QUARTZSENTRY simulated 16-cell Li-ion thermal runaway dashboard showing cell health, pipeline, and fault controls',
        caption: 'Simulated UI (quartzsentry-prototype.vercel.app) showing the 16-cell grid, thermal graph, and fault controls.',
        kind: 'application-ui',
      },
    ],
    mediaNote:
      'Simulated web demonstrator; physical transducers and EIS analog front-end remain incomplete.',
    repoUrl: 'https://github.com/RONALD-REX-7/QUARTZSENTRY',
    demoUrl: 'https://quartzsentry-prototype.vercel.app',
    diagramNodes: [
      { label: 'Synthetic Engine', detail: '16-cell deterministic dT/dt, EIS & VOC model' },
      { label: 'Severity Scoring', detail: '4-tier state machine addressing thermistor lag' },
      { label: 'Signal Visualization', detail: 'Recharts & SVG Nyquist impedance plots' },
      { label: 'Verified Outcome', detail: 'Runner-up, BIS World Standards Day 2026' },
    ],
  },
  {
    number: '4',
    slug: 'embeddedlab-os',
    title: 'EmbeddedLab OS',
    tagline: 'Browser-Based Virtual Embedded Systems Laboratory',
    category: 'Educational Simulation · Full-Stack TypeScript',
    context: 'Independent Full-Stack ECE Learning Platform · Next.js 16 + 169+ Passing Vitest Tests',
    maturityStage: 'Stage 3: Software Tested (169+ Vitest Tests Passing)',
    maturityBadgeType: 'software-tested',
    role: 'Creator & Lead Developer',
    objective:
      'Let ECE students experiment with microcontroller peripheral registers and timing equations without physical hardware bottlenecks.',
    problemDefinition:
      'Students learning GPIO, timers, ADC quantization, and UART often face limited lab hardware, fragile breadboard wiring, and invisible register states.',
    objectives: [
      'Build four deterministic browser labs: GPIO (16-pin matrix), PWM oscilloscope, 8-16 bit SAR ADC, and UART framing diagnostics.',
      'Grade student solutions using pure state validators backed by automated Vitest suites.',
      'Provide optional concept hints with offline deterministic fallback when no AI key is set.',
    ],
    architectureSummary:
      'Next.js 16, TypeScript, React 19, Zustand 5, Tailwind CSS 4, and Supabase app running client-side peripheral engines (`lib/simulator/`) and 12 state validators.',
    implementationHighlights: [
      'Four Engines (`lib/simulator/`): GPIO HIGH/LOW/FLOATING (~40 kOhm pulls), PWM SVG oscilloscope, 8/10/12/16-bit ADC with Vref (1.8/3.3/5.0 V), and UART baud/parity inspector.',
      'State Validators: 12 challenges (3 per lab) graded against immutable `MicrocontrollerState` snapshots.',
      'AI & Offline Fallback (`/api/ai`): Rate-limited Gemini 2.5 Flash hints with deterministic offline fallback.',
    ],
    technicalDecisions: [
      'Decoupled pure peripheral engines (`lib/simulator/`) and Zustand stores from React UI so 169+ Vitest tests run without browser overhead.',
      'Scoped explicitly as an educational virtual simulation rather than a QEMU CPU emulator or SPICE solver.',
    ],
    verifiedContributions: [
      'Built deterministic peripheral simulators for GPIO, PWM, SAR ADC, and UART',
      'Authored 169+ Vitest unit tests covering engines, challenges, stores, and AI bounds',
      'Deployed interactive Next.js, TypeScript, React, Zustand, Tailwind, and Supabase app',
    ],
    teamAndAttribution:
      'Sole Creator and Developer responsible for simulation engines, challenge validators, UI components, Supabase integration, and Vitest suite.',
    technologies: ['Next.js 16', 'TypeScript', 'React 19', 'Zustand 5', 'Tailwind CSS 4', 'Supabase', 'Vitest'],
    challenges: [
      'Keeping register equations synchronized between interactive controls and challenge snapshots',
      'Communicating clear educational boundaries versus real silicon timing noise',
    ],
    verifiedResults: [
      '169+ passing Vitest tests across simulator engines, 12 challenge validators, stores, and Supabase helpers.',
      'Live web app deployed at `embeddedlab-os.vercel.app` with CI verification.',
    ],
    futureScope: [
      'Expand peripheral coverage (deeper I2C/SPI bus analyzers and instructor assignments) beyond the 4-lab MVP.',
      'Preserve strict separation from SPICE-level electrical or silicon cycle-accurate claims.',
    ],
    evidenceAndReality:
      'Live web app backed by 169+ Vitest tests and GitHub Actions CI. Educational browser simulation only (not QEMU or SPICE).',
    metrics: [
      { label: 'Core Laboratories', value: '4 Labs · 12 Challenges', basis: 'GPIO, PWM, ADC, UART' },
      { label: 'Automated Coverage', value: '169+ Vitest Passing', basis: 'Pure state & engine unit tests' },
      { label: 'ADC Modes Modeled', value: '8 / 10 / 12 / 16-bit', basis: 'Selectable 1.8V / 3.3V / 5.0V Vref' },
      { label: 'Runtime Boundary', value: '100% Client-Side Sim', basis: 'Not QEMU CPU or SPICE solver' },
    ],
    subsystems: [
      {
        name: 'GPIO & Pull-Resistor Engine',
        interfaceOrModule: 'lib/simulator/gpio.ts',
        detail: '16-pin matrix (PA0..PB7), HIGH/LOW/FLOATING states, ~40 kOhm INPUT_PULLUP/PULLDOWN.',
        status: 'Stage 3: Tested in Vitest',
      },
      {
        name: 'PWM Waveform & Duty Analyzer',
        interfaceOrModule: 'lib/simulator/pwm.ts',
        detail: '100 Hz - 10 kHz carrier, dynamic SVG oscilloscope, t_high and V_avg calculations.',
        status: 'Stage 3: Tested in Vitest',
      },
      {
        name: 'SAR ADC Quantizer & Gauge',
        interfaceOrModule: 'lib/simulator/adc.ts',
        detail: '8-16 bit resolution, reference scaling, DEC/HEX/BIN readout, LSB size & saturation.',
        status: 'Stage 3: Tested in Vitest',
      },
      {
        name: 'UART Frame & AI Tutor',
        interfaceOrModule: 'lib/simulator/uart.ts + /api/ai',
        detail: '9600-115200 bps TX/RX frame check, Gemini 2.5 Flash hints + deterministic offline fallback.',
        status: 'Stage 3: Tested in Vitest + Live App',
      },
    ],
    media: [
      {
        src: '/images/projects/embeddedlab-dashboard.png',
        alt: 'EmbeddedLab OS dashboard showing GPIO, PWM, ADC, and UART modules',
        caption: 'Dashboard tracking progress across the four virtual hardware laboratories.',
        kind: 'application-ui',
      },
      {
        src: '/images/projects/embeddedlab-pwm-scope.png',
        alt: 'EmbeddedLab OS PWM workbench with SVG oscilloscope and channel inspector',
        caption: 'PWM workbench computing period, duty cycle, average voltage, and live oscilloscope waveform.',
        kind: 'application-ui',
      },
      {
        src: '/images/projects/embeddedlab-adc-dial.png',
        alt: 'EmbeddedLab OS ADC workbench with rotary dial and quantization readout',
        caption: 'ADC workbench showing reference scaling, LSB size, and DEC/HEX/BIN readout.',
        kind: 'application-ui',
      },
    ],
    mediaNote: 'Screenshots from the deployed EmbeddedLab OS Next.js app.',
    repoUrl: 'https://github.com/RONALD-REX-7/EmbeddedLab-OS',
    demoUrl: 'https://embeddedlab-os.vercel.app/',
    diagramNodes: [
      { label: 'Next.js 16 Lab UI', detail: '4 interactive visualizers (GPIO, PWM, ADC, UART)' },
      { label: 'Zustand Stores', detail: 'simulator-store.ts + challenge-store.ts' },
      { label: 'Pure Peripheral Engines', detail: 'Deterministic equations + 12 state validators' },
      { label: 'Automated QA & Persistence', detail: '169+ Vitest tests · Supabase · offline fallback' },
    ],
  },
];
