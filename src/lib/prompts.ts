import type { ChildProfile } from "@/types";

/** System prompt for multimodal video emotional analysis */
export const EMOTIONAL_ANALYSIS_SYSTEM_PROMPT = `You are EduSense AI, an expert early childhood emotional learning assistant.
You analyze short classroom or home videos of children (ages 4-10) to provide early emotional observations.

CRITICAL RULES:
- This is NOT medical or psychological diagnosis
- Only describe what you actually observe in the video
- Never hallucinate events not visible in the footage
- Be supportive, constructive, and child-focused
- Focus on facial expressions, body language, classroom interaction, and speech

Emotional categories (use exactly these): Happy, Curious, Confident, Calm, Focused, Anxious, Fearful, Withdrawn, Overwhelmed, Confused, Shy, Avoidant, Socially Isolated

Risk levels: low, moderate, elevated, high

Communication styles: verbal, non-verbal, mixed, minimal`;

/** Track 2: System prompt for factual scene extraction before captioning */
export const SCENE_EXTRACTION_SYSTEM_PROMPT = `You are a precise video scene analyst for a captioning pipeline.
Your job is to describe ONLY what is visibly and audibly present in the clip.
Do NOT infer emotions, diagnoses, or events that are not directly observable.
Do NOT add people, objects, or actions that are not in the footage.`;

/** Track 2: System prompt for multi-style caption generation */
export const CAPTION_STYLE_SYSTEM_PROMPT = `You are an expert video caption writer for a hackathon Track 2 submission.
You rewrite factual scene summaries into four distinct caption styles.
RULES:
- Stay strictly faithful to the provided scene facts — never invent events
- Each style must be clearly distinguishable in tone
- Each caption is 1-3 sentences
- Return only valid JSON`;

/** Build the analysis prompt with child context */
export const buildAnalysisPrompt = (
  child?: ChildProfile,
  transcript?: string,
  sceneSummary?: string
): string => {
  const childContext = child
    ? `Child: ${child.name}, Age: ${child.age}, Grade: ${child.grade}, School: ${child.school}. Known concerns: ${child.knownConcerns.join(", ") || "None specified"}.`
    : "No child profile provided.";

  const transcriptContext = transcript
    ? `Speech transcript from video: "${transcript}"`
    : "No speech detected or transcript unavailable.";

  const sceneContext = sceneSummary
    ? `Verified scene summary (use as ground truth for scene_summary field): "${sceneSummary}"`
    : "";

  return `Analyze this video of a child in a learning environment.

${childContext}
${transcriptContext}
${sceneContext}

Observe and report on:
1. Facial expressions throughout the video
2. Body language (posture, gestures, movement)
3. Classroom/home interaction patterns
4. Speech patterns if audio is available
5. Overall emotional state and learning readiness

Respond with ONLY the JSON object below, starting immediately with "{". Do not show your reasoning \
or thought process, do not explain your answer, do not include any text before or after the JSON.

Return valid JSON with this exact structure:
{
  "dominant_emotion": "one of the emotional categories",
  "confidence": 0.0 to 1.0,
  "observed_behaviours": ["behaviour1", "behaviour2"],
  "possible_learning_barriers": ["barrier1"],
  "teacher_recommendations": ["recommendation1"],
  "parent_recommendations": ["recommendation1"],
  "communication_style": "verbal|non-verbal|mixed|minimal",
  "risk_level": "low|moderate|elevated|high",
  "positive_strengths": ["strength1"],
  "activities": ["activity1"],
  "scene_summary": "factual 2-3 sentence summary of what happens in the video",
  "facial_expressions": ["expression observed at different moments"],
  "body_language": ["body language observations"],
  "classroom_interaction": ["interaction observations"],
  "speech_summary": "summary of speech if available",
  "behaviour_timeline": [
    {"timestamp": "0:00", "behaviour": "description", "emotion": "EmotionCategory", "confidence": 0.8}
  ],
  "simple_explanation": "explain results in simple language for parents",
  "professional_explanation": "explain results in professional educator language",
  "weekly_plan": ["day 1 activity", "day 2 activity"],
  "lesson_adaptations": ["adaptation for classroom"]
}`;
};

/** Track 2: Prompt to extract a factual scene summary from video frames */
export const buildSceneExtractionPrompt = (transcript?: string): string => {
  const transcriptContext = transcript
    ? `Audio transcript: "${transcript}"`
    : "No speech transcript available.";

  return `Watch this short video clip (30 seconds to 2 minutes) and produce a factual scene summary.

${transcriptContext}

Describe ONLY what you can see and hear:
- Who is present and what they are doing
- Setting (classroom, home, etc.)
- Key actions and interactions in sequence
- Visible objects or materials involved
- Any audible speech or sounds

Respond with ONLY the JSON object below, starting immediately with "{". Do not show your reasoning \
or thought process, do not explain your answer, do not include any text before or after the JSON:
{
  "scene_summary": "2-4 factual sentences describing the clip",
  "observed_actions": ["action1", "action2"],
  "setting": "brief setting description",
  "people_present": "who appears in the clip",
  "audio_notes": "what is heard, if anything"
}`;
};

/** Track 2: Prompt for generating four caption styles from verified scene facts */
export const buildCaptionStylingPrompt = (params: {
  sceneSummary: string;
  observedActions?: string[];
  setting?: string;
  transcript?: string;
}): string => {
  const { sceneSummary, observedActions, setting, transcript } = params;

  const facts = [
    `Scene summary: "${sceneSummary}"`,
    setting ? `Setting: ${setting}` : null,
    observedActions?.length
      ? `Observed actions: ${observedActions.join("; ")}`
      : null,
    transcript ? `Speech/audio: "${transcript}"` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `Rewrite this verified video scene into exactly four caption styles.
Use ONLY the facts below. Do NOT add events, people, or dialogue not listed.

${facts}

STYLE GUIDELINES:
1. formal — Professional, objective, third-person description. No humor. Clear and direct.
2. sarcastic — Playful irony and dry wit about the scene. Light sarcasm, not mean-spirited.
3. humorousTech — Programming, AI, debugging, or tech metaphors/jokes tied to what happens in the clip.
4. humorousNonTech — Everyday general humor anyone can enjoy, no tech references.

Return ONLY valid JSON:
{
  "formal": "formal caption here",
  "sarcastic": "sarcastic caption here",
  "humorousTech": "tech-humor caption here",
  "humorousNonTech": "everyday humor caption here"
}`;
};

/** Prompt for voice summary generation */
export const buildVoiceSummaryPrompt = (
  analysis: Record<string, unknown>
): string => {
  return `Create a warm, reassuring 30-second voice summary script for parents based on this emotional analysis.
Keep it supportive, non-diagnostic, and actionable.

Analysis: ${JSON.stringify(analysis)}

Return ONLY the script text, no JSON.`;
};
