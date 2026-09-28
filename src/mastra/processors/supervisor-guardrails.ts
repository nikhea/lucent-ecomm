import {
  BatchPartsProcessor,
  ModerationProcessor,
  PIIDetector,
  PromptInjectionDetector,
  SystemPromptScrubber,
  TokenLimiterProcessor,
  UnicodeNormalizer,
} from '@mastra/core/processors'

export const GUARDRAIL_MODEL = 'ollama-cloud/gpt-oss:20b' as const

export const supervisorInputProcessors = [
  new UnicodeNormalizer({ stripControlChars: true, collapseWhitespace: true, trim: true }),
  new TokenLimiterProcessor({ limit: 120000 }),
  new PromptInjectionDetector({
    model: GUARDRAIL_MODEL,
    threshold: 0.85,
    strategy: 'block' as const,
    detectionTypes: ['injection', 'jailbreak', 'system-override'],
  }),
  new ModerationProcessor({
    model: GUARDRAIL_MODEL,
    threshold: 0.7,
    strategy: 'block' as const,
    categories: ['hate', 'harassment', 'violence', 'self-harm'],
  }),
  new PIIDetector({
    model: GUARDRAIL_MODEL,
    threshold: 0.6,
    strategy: 'redact' as const,
    redactionMethod: 'mask' as const,
    detectionTypes: ['email', 'phone', 'credit-card', 'ssn', 'api-key', 'ip-address'],
  }),
]

export const supervisorOutputProcessors = [
  new BatchPartsProcessor({ batchSize: 5, maxWaitTime: 100, emitOnNonText: true }),
  new TokenLimiterProcessor({ limit: 4000, strategy: 'truncate' as const }),
  new SystemPromptScrubber({
    model: GUARDRAIL_MODEL,
    strategy: 'redact' as const,
    redactionMethod: 'placeholder' as const,
    placeholderText: '[REDACTED]',
  }),
  new ModerationProcessor({
    model: GUARDRAIL_MODEL,
    threshold: 0.7,
    strategy: 'block' as const,
  }),
  new PIIDetector({
    model: GUARDRAIL_MODEL,
    threshold: 0.6,
    strategy: 'redact' as const,
    redactionMethod: 'mask' as const,
    detectionTypes: ['email', 'phone', 'credit-card', 'ssn'],
  }),
]
