export interface Question {
  id: string;
  type: 'choice' | 'text' | 'self';
  prompt: string;
  options?: string[];
  answers: string[];
  explanation: string;
  rule: string;
  example: string;
  passage?: string;
  audioText?: string;
  rubric?: string[];
  maxWords?: number;
  requiredWord?: string;
}
export interface Section {
  id: string;
  title: string;
  topic: string;
  summary: string;
  formula: string;
  examples: string[];
  sourceParts: string;
  variations: Record<'A' | 'B' | 'C', Question[]>;
}
export interface PracticeTest {
  id: string;
  title: string;
  description: string;
  sections: Section[];
}
