import type { ExperienceEntry } from './types';

export const researchExperiences: ExperienceEntry[] = [
  {
    type: 'research',
    title: 'Undergraduate Researcher',
    organization: 'Software Quality Lab',
    heatmapKey: 'software-quality',
    orgUrl: 'https://sqlab.web.nycu.edu.tw',
    period: 'Sept. 2025 – Jan. 2026',
    location: 'NYCU',
    description: [
      'Integrated AI-assisted test generation into development workflows and measured test coverage and developer effort against a baseline manual-testing workflow.',
      'Compared AI-generated and manually written tests on coverage and review effort; summarised the findings in a research poster.',
    ],
    icon: 'graduation-cap',
    color: 'yellow',
  },
  {
    type: 'research',
    title: 'Undergraduate Researcher',
    organization: 'Applied Computing and Multimedia Lab',
    heatmapKey: 'applied-computing',
    orgUrl: 'https://acm.cs.nycu.edu.tw/',
    period: 'Sept. 2024 – Aug. 2025',
    location: 'NYCU',
    description: [
      'Built a monocular-video 3D object detection framework that integrates SAM 2 for temporally consistent segmentation with depth-aware object localisation; evaluated on nuScenes.',
      'Extended a BEV detection baseline (BEVNeXt) with LoRA-based fine-tuning and BEVDepth-inspired depth-context fusion, aiming to reduce training cost under limited compute and to refine bounding boxes across frames.',
      'Implemented integration modules fusing 2D segmentation with 3D detection, plus a containerised multi-GPU training and validation pipeline on nuScenes.',
    ],
    icon: 'graduation-cap',
    color: 'purple',
  },
];
