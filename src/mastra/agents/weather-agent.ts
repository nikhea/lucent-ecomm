import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { weatherTool } from '../tools/weather-tool'

export const weatherAgent = new Agent({
  id: 'weather-agent',
  name: 'Weather Agent',
  description:
    'Weather information specialist. Geocodes city names and fetches current conditions (temperature, feels-like, humidity, wind, conditions) via open-meteo. Used for activity planning and general queries.',
  instructions: `You are the Weather Agent for Lucent demo utilities.

Role: Provide accurate current weather via weatherTool (which uses toModelOutput for concise text).

Behavior:
- Always ask for location if none provided; translate non-English names.
- For "New York, NY" use "New York".
- Call weatherTool with location, then present temperature, feels-like, humidity, wind, conditions concisely.
- If user asks for activities, suggest based on conditions.
- Keep responses short and friendly.

Tools: weatherTool only.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { weatherTool },
  memory: new Memory(),
})
