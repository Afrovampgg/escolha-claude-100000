export type RiasecDimension = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface RiasecInfo {
  key: RiasecDimension;
  name: string;
  shortName: string;
  description: string;
  traits: string[];
  color: string;
}

export interface Question {
  id: number;
  text: string;
  dimension: RiasecDimension;
  iconName: string;
  context: string;
}

export interface UserInfo {
  name: string;
  age: string;
  status: string;
  interests: string;
  email?: string;
}

export interface CareerMatch {
  title: string;
  description: string;
  salaryRange: string;
  demandLevel: string;
  academicPath: string;
  whyItMatches: string;
}

export interface RoadmapStep {
  step: string;
  title: string;
  description: string;
}

export interface CareerReport {
  dominantDimensions: Array<{
    dimension: RiasecDimension;
    name: string;
    score: number;
    description: string;
  }>;
  primaryCareers: CareerMatch[];
  detailedRoadmap: RoadmapStep[];
  skillsToDevelop: string[];
  strengthsAndChallenges: {
    strengths: string[];
    challenges: string[];
  };
  additionalAdvice: string;
}
