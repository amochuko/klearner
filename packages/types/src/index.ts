export type WordCategory = "food" | "animal" | "plant" | "place";

export interface Word {
  id: string;
  text: string;
  meaning: string;
  audioUrl: string;
  imageUrl: string;
  category: WordCategory;
  level: "easy" | "medium" | "hard";
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  words: Word[];
}

export interface UserProgress {
  userId: string;
  completedLesson: string[];
  xp: number;
  level: "beginner" | "intermediate" | "advanced";
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isPremium: boolean;
}

export interface Match {
  id: string;
  hostUserId: string;
  status: "waiting" | "running" | "finished" | "cancelled";
  maxPlayers: number;
  category: string;
  level: number;
  createdAt: string | null;
  startedAt: string | null;
  endedAt: string | null;
}
