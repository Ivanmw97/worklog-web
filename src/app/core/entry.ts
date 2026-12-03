export interface Entry {
  date: string | null;
  project: string;
  description: string;
  commits: string[];
  hours: number;
  amount: number | null;
}
