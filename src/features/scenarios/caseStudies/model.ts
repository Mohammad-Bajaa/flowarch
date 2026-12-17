export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  cardSummary: string;
  context: string;
  role: string;
  problem: string;
  contribution: string;
  challenge: string;
  decisions: { title: string; description: string }[];
  outcomes: string[];
  scale: string;
  technologies: string[];
  contributionLabel?: string;
  problemTitle?: string;
  challengeTitle?: string;
  outcomeTitle?: string;
  stackTitle?: string;
  stackNote?: string;
  notes?: { title: string; description: string }[];
}
