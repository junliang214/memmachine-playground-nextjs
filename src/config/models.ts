// Model configuration - mirrors model_config.py

export const PROVIDER_MODEL_MAP = {
    openai: [
        "gpt-4.1-mini",
        "gpt-5",
        "gpt-5-mini",
        "gpt-5-nano",
    ],
    anthropic: [
        // "anthropic.claude-haiku-4-5-20251001-v1:0",
        // "anthropic.claude-sonnet-4-5-20250929-v1:0",
        // "anthropic.claude-opus-4-20250514-v1:0",
    ],
    google: [
        // "gemini-3-pro-preview",
        "gemini-2.5-pro",
        "gemini-2.5-flash",
    ],
} as const;

export type Provider = keyof typeof PROVIDER_MODEL_MAP;
export type ModelId = typeof PROVIDER_MODEL_MAP[Provider][number];

export const MODEL_TO_PROVIDER: Record<string, Provider> = Object.entries(
    PROVIDER_MODEL_MAP
).reduce((acc, [provider, models]) => {
    models.forEach((model) => {
        acc[model] = provider as Provider;
    });
    return acc;
}, {} as Record<string, Provider>);

export const MODEL_DISPLAY_NAMES: Record<string, string> = {
    "gpt-4.1-mini": "OpenAI - GPT-4.1 Mini",
    "gpt-5": "OpenAI - GPT-5",
    "gpt-5-mini": "OpenAI - GPT-5 Mini",
    "gpt-5-nano": "OpenAI - GPT-5 Nano",
    // "anthropic.claude-haiku-4-5-20251001-v1:0": "AWS Bedrock - Anthropic - Claude Haiku 4.5",
    // "anthropic.claude-sonnet-4-5-20250929-v1:0": "AWS Bedrock - Anthropic - Claude Sonnet 4.5",
    // "anthropic.claude-opus-4-20250514-v1:0": "AWS Bedrock - Anthropic - Claude Opus 4",
    //   "gemini-3-pro-preview": "Google - Gemini 3 Pro (Preview)",
    "gemini-2.5-pro": "Google - Gemini 2.5 Pro",
    "gemini-2.5-flash": "Google - Gemini 2.5 Flash",
};

export const MODEL_CHOICES = Object.values(PROVIDER_MODEL_MAP).flat();

export const DEFAULT_MODEL = MODEL_CHOICES[0] || "gpt-4.1-mini";

