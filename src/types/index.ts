/** Emotional categories supported by EduSense AI */
export type EmotionCategory =
  | "Happy"
  | "Curious"
  | "Confident"
  | "Calm"
  | "Focused"
  | "Anxious"
  | "Fearful"
  | "Withdrawn"
  | "Overwhelmed"
  | "Confused"
  | "Shy"
  | "Avoidant"
  | "Socially Isolated";

export type RiskLevel = "low" | "moderate" | "elevated" | "high";

export type CommunicationStyle =
  | "verbal"
  | "non-verbal"
  | "mixed"
  | "minimal";

/** Track 2: Four caption styles required by hackathon */
export interface VideoCaptions {
  formal: string;
  sarcastic: string;
  humorousTech: string;
  humorousNonTech: string;
}

/** Core AI analysis response structure */
export interface EmotionalAnalysis {
  dominant_emotion: EmotionCategory;
  confidence: number;
  observed_behaviours: string[];
  possible_learning_barriers: string[];
  teacher_recommendations: string[];
  parent_recommendations: string[];
  communication_style: CommunicationStyle;
  risk_level: RiskLevel;
  positive_strengths: string[];
  activities: string[];
  /** Scene summary before styling */
  scene_summary?: string;
  /** Track 2 caption styles */
  captions?: VideoCaptions;
  /** Bonus: simple language explanation */
  simple_explanation?: string;
  /** Bonus: professional language explanation */
  professional_explanation?: string;
  /** Bonus: weekly improvement plan */
  weekly_plan?: string[];
  /** Bonus: lesson adaptations for teachers */
  lesson_adaptations?: string[];
  /** Behaviour timeline entries */
  behaviour_timeline?: BehaviourTimelineEntry[];
  /** Facial expression observations */
  facial_expressions?: string[];
  /** Body language observations */
  body_language?: string[];
  /** Classroom interaction notes */
  classroom_interaction?: string[];
  /** Speech/transcript summary */
  speech_summary?: string;
}

export interface BehaviourTimelineEntry {
  timestamp: string;
  behaviour: string;
  emotion: EmotionCategory;
  confidence: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  grade: string;
  school: string;
  knownConcerns: string[];
  avatarColor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisReport {
  id: string;
  childId: string;
  childName: string;
  videoFileName: string;
  videoDuration: number;
  analysis: EmotionalAnalysis;
  createdAt: string;
  thumbnail?: string;
  /** True when results are static demo data, not from live AI analysis */
  isDemo?: boolean;
}

export interface ProgressMetrics {
  weeklyTrend: { date: string; emotion: string; confidence: number }[];
  monthlyTrend: { week: string; avgConfidence: number; participation: number }[];
  emotionHistory: { date: string; emotion: EmotionCategory }[];
  emotionDistribution: { emotion: string; count: number }[];
  frequentBehaviours: { behaviour: string; count: number }[];
  strengthProfile: { strength: string; score: number }[];
  confidenceGrowth: { date: string; confidence: number }[];
  participationScores: { date: string; score: number }[];
}

export interface UploadProgress {
  stage: "uploading" | "extracting" | "transcribing" | "analyzing" | "styling" | "saving" | "complete" | "error";
  progress: number;
  message: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning";
  read: boolean;
  createdAt: string;
}

export interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  voiceSummary: boolean;
  autoSave: boolean;
}
