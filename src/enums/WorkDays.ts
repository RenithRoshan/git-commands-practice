export type WorkDay = {
  value: number;
  text: string;
  description: string;
  dayOfWeek: number;
};

export const WorkDays: WorkDay[] = [
  { value: 1, text: "A", description: "Monday", dayOfWeek: 1 },
  { value: 2, text: "B", description: "Tuesday", dayOfWeek: 2 },
  { value: 4, text: "C", description: "Wednesday", dayOfWeek: 3 },
  { value: 8, text: "D", description: "Thursday", dayOfWeek: 4 },
  { value: 16, text: "E", description: "Friday", dayOfWeek: 5 },
  { value: 32, text: "F", description: "Saturday", dayOfWeek: 6 },
  { value: 64, text: "G", description: "Sunday", dayOfWeek: 0 },
];
