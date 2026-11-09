export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Role = "student" | "teacher" | "self_learner";

export interface User {
  id: number;
  email: string;
  display_name: string;
  initials: string;
  role: Role;
  avatar_color: string;
  preferred_difficulty: Difficulty;
  date_joined: string;
}

export interface Tokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}

export interface Subject {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  topic_count: number;
}

export interface SubjectBrief {
  id: number;
  name: string;
  slug: string;
  icon: string;
  accent: string;
}

export interface VisualizationBrief {
  key: string;
  name: string;
  engine: "2d" | "3d";
  accent: string;
}

export interface Topic {
  id: number;
  title: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  subject: SubjectBrief;
  visualization: VisualizationBrief | null;
  default_params: Record<string, unknown>;
  tags: string[];
  is_featured: boolean;
  estimated_minutes: number;
}

export interface LessonSection {
  heading: string;
  body: string;
  key_points: string[];
}

export interface VisualizationSpec {
  key: string;
  name: string;
  engine: "2d" | "3d";
  accent: string;
  params: Record<string, unknown>;
  caption: string;
}

export interface QuizQuestion {
  id: number;
  prompt: string;
  options: string[];
}

export interface QuizMeta {
  id: number;
  questions: QuizQuestion[];
  attempt_count: number;
  best_score: number | null;
  last_score: number | null;
}

export interface TutorMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface LessonListItem {
  id: number;
  title: string;
  subject_name: string;
  subject_slug: string;
  subject_accent: string;
  difficulty: Difficulty;
  summary: string;
  visualization_key: string;
  estimated_minutes: number;
  provider: "mock" | "openai" | "fallback";
  created_at: string;
  saved: boolean;
  best_score: number | null;
  quiz_id: number | null;
}

export interface LessonDetail extends LessonListItem {
  objectives: string[];
  prerequisites: string[];
  sections: LessonSection[];
  visualization: VisualizationSpec;
  visualization_caption: string;
  related_topics: string[];
  quiz: QuizMeta | null;
  messages: TutorMessage[];
  model_name: string;
  topic: number | null;
}

export interface QuizResultItem {
  question_id: number;
  chosen_index: number;
  correct_index: number;
  is_correct: boolean;
  explanation: string;
}

export interface QuizSubmission {
  attempt_id: number;
  score: number;
  total: number;
  percent: number;
  results: QuizResultItem[];
}

export interface ActivityDay {
  date: string;
  label: string;
  count: number;
}

export interface SubjectProgress {
  name: string;
  slug: string;
  accent: string;
  lessons: number;
  average_score: number;
}

export interface RecentActivity {
  lesson_id: number;
  title: string;
  subject: string;
  score: number | null;
  created_at: string;
}

export interface ProgressSummary {
  lessons: number;
  saved: number;
  quizzes_taken: number;
  average_score: number;
  best_score: number;
  streak_days: number;
  topics_explored: number;
  weekly_activity: ActivityDay[];
  subjects: SubjectProgress[];
  recent: RecentActivity[];
}

export interface TutorResponse {
  user_message: TutorMessage;
  assistant_message: TutorMessage;
  provider: "mock" | "openai";
}

export interface DemoCredentials {
  enabled: boolean;
  email: string;
  password: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
