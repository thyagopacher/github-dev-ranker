
export enum SeniorityLevel {
  JUNIOR = 'Junior',
  PLENO = 'Pleno',
  SENIOR = 'Senior'
}

export interface SkillScore {
  name: string;
  score: number; // 0 to 100
  description: string;
}

export interface ComplexityMetrics {
  fileSeparation: number; // 0 to 100
  testCoverage: number; // 0 to 100
  modularization: number; // 0 to 100
  spaghettiWarning: string[]; // List of files that are too big
}

export interface AnalysisResult {
  overallScore: number;
  seniority: SeniorityLevel;
  primaryExpertise: string;
  languages: SkillScore[];
  databases: SkillScore[];
  infrastructure: SkillScore[];
  architecture: SkillScore[];
  complexity: ComplexityMetrics; // New: Detailed code quality metrics
  summary: string;
  recommendations: string[];
}
