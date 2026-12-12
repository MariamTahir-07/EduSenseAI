import type { EmotionalAnalysis, VideoCaptions } from "@/types";
import {
  EMOTIONAL_ANALYSIS_SYSTEM_PROMPT,
  SCENE_EXTRACTION_SYSTEM_PROMPT,
  CAPTION_STYLE_SYSTEM_PROMPT,
  buildAnalysisPrompt,
  buildSceneExtractionPrompt,
  buildCaptionStylingPrompt,
} from "./prompts";

const FIREWORKS_BASE_URL = "https://api.fireworks.ai/inference/v1";

interface FireworksMessage {
  role: "system" | "user" | "assistant";
  content: string | FireworksContentPart[];
}

interface FireworksContentPart {
  type: "text" | "image_url" | "video_url" | "audio_url";
  text?: string;
  image_url?: { url: string };
  video_url?: { url: string };
  audio_url?: { url: string };
}

interface FireworksResponse {
  choices: { message: { content: string; reasoning_content?: string } }[];
  error?: { message: string };
}

/** Get Fireworks API configuration from environment */
const getConfig = () => {
  const apiKey = process.env.FIREWORKS_API_KEY;
  if (!apiKey || apiKey === "your_fireworks_api_key_here") {
    return null;
  }
  return {
    apiKey,
    videoModel:
      process.env.FIREWORKS_VIDEO_DEPLOYMENT ||
      process.env.FIREWORKS_VIDEO_MODEL ||
      "accounts/fireworks/models/qwen3-omni-30b-a3b-instruct",
    visionModel:
      process.env.FIREWORKS_VISION_MODEL ||
      "accounts/fireworks/models/qwen2p5-vl-32b-instruct",
    textModel:
      process.env.FIREWORKS_TEXT_MODEL ||
      "accounts/fireworks/models/llama-v3p3-70b-instruct",
  };
};

interface FireworksErrorBody {
  error?: {
    message?: string;
    code?: string;
    type?: string;
  };
}

/** Parse Fireworks API errors into user-friendly messages */
const formatFireworksError = (status: number, body: string): string => {
  try {
    const parsed = JSON.parse(body) as FireworksErrorBody;
    const message = parsed.error?.message ?? body;

    if (
      status === 412 ||
      message.toLowerCase().includes("suspended") ||
      message.toLowerCase().includes("billing") ||
      message.toLowerCase().includes("spending limit")
    ) {
      return `Fireworks account is suspended or billing is inactive: ${message} Fix this at https://fireworks.ai/account/billing then restart the dev server.`;
    }

    if (status === 404 && message.toLowerCase().includes("not deployed")) {
      return `Fireworks model is not deployed or accessible: ${message} For video models, create a deployment at https://fireworks.ai/dashboard/deployments and set FIREWORKS_VIDEO_DEPLOYMENT in .env`;
    }

    return `Fireworks API error (${status}): ${message}`;
  } catch {
    return `Fireworks API error (${status}): ${body}`;
  }
};

/** Check whether the Fireworks account can access the API */
export const checkFireworksAccount = async (): Promise<{
  ok: boolean;
  message: string;
}> => {
  const config = getConfig();
  if (!config) {
    return {
      ok: false,
      message: "FIREWORKS_API_KEY is not set in .env",
    };
  }

  const response = await fetch(`${FIREWORKS_BASE_URL}/models?limit=1`, {
    headers: { Authorization: `Bearer ${config.apiKey}` },
  });

  if (!response.ok) {
    const body = await response.text();
    return { ok: false, message: formatFireworksError(response.status, body) };
  }

  return { ok: true, message: "Fireworks account is active." };
};

/** Call Fireworks Chat Completions API */
export const callFireworks = async (
  model: string,
  messages: FireworksMessage[],
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> => {
  const config = getConfig();
  if (!config) {
    throw new Error("FIREWORKS_API_KEY not configured");
  }

  const response = await fetch(`${FIREWORKS_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.3,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(formatFireworksError(response.status, errorText));
  }

  const data = (await response.json()) as FireworksResponse;
  if (data.error) {
    throw new Error(data.error.message);
  }

  const message = data.choices[0]?.message;
  return message?.content || message?.reasoning_content || "";
};

/** Parse JSON from LLM response, handling markdown code blocks */
export const parseJsonFromResponse = <T>(content: string): T => {
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) ?? [
    null,
    content,
  ];
  const jsonStr = (jsonMatch[1] ?? content).trim();
  return JSON.parse(jsonStr) as T;
};

/** Track 2: Extract factual scene summary from video/frames before captioning */
export const extractSceneSummary = async (params: {
  videoBase64?: string;
  frames?: string[];
  transcript?: string;
}): Promise<{
  scene_summary: string;
  observed_actions?: string[];
  setting?: string;
  people_present?: string;
  audio_notes?: string;
}> => {
  const config = getConfig();
  if (!config) {
    return {
      scene_summary:
        "A young child sits in a classroom setting, initially appearing hesitant but gradually becoming more engaged during a group learning activity.",
      observed_actions: [
        "Observing surroundings",
        "Hesitating before participating",
        "Engaging in group activity",
      ],
      setting: "Classroom learning environment",
      people_present: "One child and teacher/peers",
      audio_notes: "Limited classroom speech",
    };
  }

  const contentParts: FireworksContentPart[] = [];

  // Prefer frames when available: matches the model selection below (which
  // picks visionModel whenever frames exist) and avoids sending a video_url
  // to a model that only supports image inputs.
  if (params.frames?.length) {
    for (const frame of params.frames.slice(0, 8)) {
      contentParts.push({
        type: "image_url",
        image_url: { url: frame },
      });
    }
  } else if (params.videoBase64) {
    contentParts.push({
      type: "video_url",
      video_url: {
        url: `data:video/mp4;base64,${params.videoBase64}`,
      },
    });
  }

  contentParts.push({
    type: "text",
    text: buildSceneExtractionPrompt(params.transcript),
  });

  const model =
    params.videoBase64 && !params.frames?.length
      ? config.videoModel
      : config.visionModel;

  const response = await callFireworks(
    model,
    [
      { role: "system", content: SCENE_EXTRACTION_SYSTEM_PROMPT },
      { role: "user", content: contentParts },
    ],
    { maxTokens: 3000, temperature: 0.1 }
  );

  return parseJsonFromResponse<{
    scene_summary: string;
    observed_actions?: string[];
    setting?: string;
    people_present?: string;
    audio_notes?: string;
  }>(response);
};

/** Analyze video using Fireworks multimodal model */
export const analyzeVideoWithFireworks = async (params: {
  videoBase64?: string;
  frames?: string[];
  transcript?: string;
  childContext?: {
    name: string;
    age: number;
    grade: string;
    school: string;
    knownConcerns: string[];
  };
}): Promise<EmotionalAnalysis> => {
  const config = getConfig();
  if (!config) {
    return generateDemoAnalysis();
  }

  const accountStatus = await checkFireworksAccount();
  if (!accountStatus.ok) {
    throw new Error(accountStatus.message);
  }

  const sceneData = await extractSceneSummary(params);

  const childProfile = params.childContext
    ? {
        id: "temp",
        name: params.childContext.name,
        age: params.childContext.age,
        grade: params.childContext.grade,
        school: params.childContext.school,
        knownConcerns: params.childContext.knownConcerns,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    : undefined;

  const prompt = buildAnalysisPrompt(
    childProfile,
    params.transcript,
    sceneData.scene_summary
  );
  const contentParts: FireworksContentPart[] = [];

  if (params.frames && params.frames.length > 0) {
    for (const frame of params.frames.slice(0, 8)) {
      contentParts.push({
        type: "image_url",
        image_url: { url: frame },
      });
    }
  } else if (params.videoBase64) {
    contentParts.push({
      type: "video_url",
      video_url: {
        url: `data:video/mp4;base64,${params.videoBase64}`,
      },
    });
  }

  contentParts.push({ type: "text", text: prompt });

  const messages: FireworksMessage[] = [
    { role: "system", content: EMOTIONAL_ANALYSIS_SYSTEM_PROMPT },
    { role: "user", content: contentParts },
  ];

  try {
    const model =
      params.videoBase64 && !params.frames?.length
        ? config.videoModel
        : config.visionModel;

    // Caption styling only needs sceneData (already available), not the main
    // analysis result, so run both Fireworks calls concurrently instead of
    // waiting on the full analysis first — cuts one call's latency off the
    // total wait.
    const [response, captions] = await Promise.all([
      callFireworks(model, messages, { maxTokens: 8000, temperature: 0.2 }),
      generateCaptionStyles({
        sceneSummary: sceneData.scene_summary,
        observedActions: sceneData.observed_actions,
        setting: sceneData.setting,
        transcript: params.transcript,
      }),
    ]);

    const analysis = parseJsonFromResponse<EmotionalAnalysis>(response);
    analysis.scene_summary = sceneData.scene_summary;
    analysis.captions = captions;

    return analysis;
  } catch (error) {
    if (params.frames && params.frames.length > 0 && params.videoBase64) {
      const frameMessages: FireworksMessage[] = [
        { role: "system", content: EMOTIONAL_ANALYSIS_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            ...params.frames.slice(0, 8).map((frame) => ({
              type: "image_url" as const,
              image_url: { url: frame },
            })),
            { type: "text" as const, text: prompt },
          ],
        },
      ];

      const response = await callFireworks(config.visionModel, frameMessages);
      const analysis = parseJsonFromResponse<EmotionalAnalysis>(response);

      analysis.scene_summary = sceneData.scene_summary;
      analysis.captions = await generateCaptionStyles({
        sceneSummary: sceneData.scene_summary,
        observedActions: sceneData.observed_actions,
        setting: sceneData.setting,
        transcript: params.transcript,
      });

      return analysis;
    }

    throw error;
  }
};

/** Track 2: Generate four caption styles using Fireworks text model */
export const generateCaptionStyles = async (params: {
  sceneSummary: string;
  observedActions?: string[];
  setting?: string;
  transcript?: string;
}): Promise<VideoCaptions> => {
  const config = getConfig();
  if (!config) {
    return {
      formal: `The child is observed in a learning environment, displaying engagement with educational materials. ${params.sceneSummary}`,
      sarcastic: `Oh wonderful, another riveting session of "will they or won't they" participate. ${params.sceneSummary}`,
      humorousTech: `Running emotional_analysis.exe on this human child process... Result: still compiling. ${params.sceneSummary}`,
      humorousNonTech: `Kids being kids, doing kid things, probably wondering when snack time is. ${params.sceneSummary}`,
    };
  }

  const prompt = buildCaptionStylingPrompt(params);
  const response = await callFireworks(
    config.textModel,
    [
      { role: "system", content: CAPTION_STYLE_SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    { temperature: 0.75, maxTokens: 2500 }
  );

  return parseJsonFromResponse<VideoCaptions>(response);
};

/** Generate demo analysis when API key is not configured */
export const generateDemoAnalysis = (): EmotionalAnalysis => {
  return {
    dominant_emotion: "Curious",
    confidence: 0.82,
    observed_behaviours: [
      "Looking around the classroom attentively",
      "Hesitating before raising hand",
      "Fidgeting with pencil when called on",
      "Smiling when receiving positive feedback",
      "Leaning forward during group activity",
    ],
    possible_learning_barriers: [
      "Mild social anxiety in group settings",
      "Needs extra processing time for verbal instructions",
      "Sensitivity to being called on unexpectedly",
    ],
    teacher_recommendations: [
      "Avoid calling the child unexpectedly — give a gentle heads-up first",
      "Praise effort instead of grades to build confidence",
      "Use small group activities to reduce performance pressure",
      "Pair with supportive classmates during collaborative tasks",
      "Allow transition time between activities",
      "Encourage participation gently without forcing",
    ],
    parent_recommendations: [
      "Practice role-playing school situations at home",
      "Establish a morning confidence routine before school",
      "Use positive reinforcement for small brave moments",
      "Do daily emotional check-ins at bedtime",
      "Read together to build comfort with language",
      "Celebrate small achievements without comparing siblings",
    ],
    communication_style: "mixed",
    risk_level: "low",
    positive_strengths: [
      "Shows genuine curiosity about new topics",
      "Responds well to encouragement",
      "Demonstrates empathy toward peers",
      "Creative problem-solving abilities",
      "Good listening skills when comfortable",
    ],
    activities: [
      "Drawing emotions — art-based emotional expression",
      "Storytelling circles in small groups",
      "Breathing exercises before challenging tasks",
      "Memory games to build cognitive confidence",
      "Puzzle solving for problem-solving skills",
      "Mindfulness activities for emotional regulation",
    ],
    scene_summary:
      "A young child sits in a classroom setting, initially appearing hesitant but gradually becoming more engaged during a group learning activity. The child observes peers, participates when encouraged, and shows positive reactions to teacher feedback.",
    captions: {
      formal:
        "The child demonstrates initial reservation in a classroom environment, gradually transitioning to active engagement during collaborative learning activities. Observable behaviours include attentive observation, measured participation, and positive response to instructional feedback.",
      sarcastic:
        "Ah yes, the classic 'I'll participate... eventually' strategy. This child has clearly mastered the art of evaluating the room before committing to any social risks. Bold move — waiting to see if anyone else raises their hand first.",
      humorousTech:
        "Child.processEmotion() returned 'curious' with 82% confidence after running social_anxiety.exe in the background. Successfully deployed incremental participation patch v2.1 when positive reinforcement API was called. No segmentation faults detected.",
      humorousNonTech:
        "So there's this kid in class who's doing that thing we all do — pretending to be very interested in their pencil until they figure out if it's safe to join in. Spoiler alert: they eventually do, and they actually seem to enjoy it!",
    },
    simple_explanation:
      "Your child seems a bit shy at first but warms up nicely when they feel safe. They are curious about learning and respond well to kind encouragement. A little extra patience and gentle support will help them shine.",
    professional_explanation:
      "The observed child presents with situational hesitancy characteristic of early social-emotional development. Engagement patterns suggest adequate cognitive readiness with mild performance anxiety in whole-group contexts. Recommended differentiated support includes anticipatory scaffolding and positive behaviour reinforcement.",
    weekly_plan: [
      "Monday: Emotion drawing activity — draw how school felt today",
      "Tuesday: Role-play raising hand in class at home",
      "Wednesday: Breathing exercise practice (5 minutes)",
      "Thursday: Read a story about classroom confidence together",
      "Friday: Celebrate one brave moment from the week",
      "Weekend: Play a cooperative board game with family",
    ],
    lesson_adaptations: [
      "Provide think-pair-share before whole-class responses",
      "Use visual timers for transition warnings",
      "Offer choice between written and verbal responses",
      "Create a 'safe partner' system for group work",
    ],
    behaviour_timeline: [
      {
        timestamp: "0:00",
        behaviour: "Sitting quietly, observing surroundings",
        emotion: "Shy",
        confidence: 0.75,
      },
      {
        timestamp: "0:15",
        behaviour: "Making eye contact with teacher",
        emotion: "Curious",
        confidence: 0.7,
      },
      {
        timestamp: "0:30",
        behaviour: "Hesitating, then raising hand",
        emotion: "Anxious",
        confidence: 0.8,
      },
      {
        timestamp: "0:45",
        behaviour: "Smiling after positive feedback",
        emotion: "Happy",
        confidence: 0.85,
      },
      {
        timestamp: "1:00",
        behaviour: "Actively participating in group task",
        emotion: "Confident",
        confidence: 0.78,
      },
    ],
    facial_expressions: [
      "Wide-eyed observation at start",
      "Slight smile when teacher approaches",
      "Brief tension before participation",
      "Bright smile after encouragement",
    ],
    body_language: [
      "Upright but slightly rigid posture initially",
      "Relaxed shoulders after warm-up activity",
      "Forward lean indicating growing interest",
      "Open gestures during group collaboration",
    ],
    classroom_interaction: [
      "Watched peers before engaging",
      "Responded to teacher's direct invitation",
      "Collaborated with nearby classmate",
      "Shared materials willingly in group task",
    ],
    speech_summary:
      "Limited verbal participation initially; spoke quietly when called upon; voice became more confident during paired activity.",
  };
};

/** Demo analysis tailored to the uploaded clip metadata (when API unavailable) */
export const generateDemoAnalysisForClip = (params: {
  fileName: string;
  durationSeconds: number;
  childName?: string;
}): EmotionalAnalysis => {
  const base = generateDemoAnalysis();
  const child = params.childName ?? "the child";
  const durationLabel =
    params.durationSeconds >= 60
      ? `${Math.floor(params.durationSeconds / 60)}m ${Math.round(params.durationSeconds % 60)}s`
      : `${Math.round(params.durationSeconds)}s`;

  const sceneSummary = `In this ${durationLabel} clip ("${params.fileName}"), ${child} appears in a learning setting, observing the environment before gradually joining an activity with peers or a caregiver.`;

  return {
    ...base,
    scene_summary: sceneSummary,
    captions: {
      formal: `The uploaded ${durationLabel} recording ("${params.fileName}") shows ${child} in a structured learning environment, transitioning from observation to measured participation.`,
      sarcastic: `Ah yes, "${params.fileName}" — another ${durationLabel} masterclass in "let me watch first and think about joining later." Classic move, honestly.`,
      humorousTech: `Processing "${params.fileName}" (${durationLabel}) through vision_pipeline v2… Child.detectEngagement() returned true after initial idle timeout. Deploying participation hotfix.`,
      humorousNonTech: `So in this ${durationLabel} video, ${child} does that thing every kid does — scopes out the room first, then slowly decides it's safe to jump in. Relatable content.`,
    },
    simple_explanation: `This ${durationLabel} clip of ${child} suggests curiosity with a cautious start. The demo report is shown because Fireworks billing is inactive — restore billing for live AI analysis.`,
  };
};

/** Check if Fireworks API is configured */
export const isFireworksConfigured = (): boolean => {
  return getConfig() !== null;
};
