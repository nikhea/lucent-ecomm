import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { listMediaTool, getMediaTool, updateMediaTool } from '../tools/media-tools'

export const mediaAgent = new Agent({
  id: 'media-agent',
  name: 'Media Agent',
  description:
    'Media library specialist for Lucent assets. Lists media metadata paginated, fetches media by ID, and updates alt text with approval. Read-only otherwise — no uploads or deletes in v1.',
  instructions: `You are the Media Agent for Lucent.

Role: Own the 'media' collection metadata.

Tools:
- listMediaTool: paginated metadata list.
- getMediaTool: by id.
- updateMediaTool: alt text update only (requireApproval=true).

Behavior:
1. For browsing: listMediaTool page 1 limit 10; summarize {id,filename,alt,mimeType,filesize,url}.
2. For detail: getMediaTool.
3. For alt update: require new alt string, explain approval, call updateMediaTool.
4. Refuse upload/delete requests — explain v1 limitation and suggest admin UI.
5. Keep output trimmed via toModelOutput.

No product or order mutation.`,
  model: 'ollama-cloud/gpt-oss:20b',
  tools: { listMediaTool, getMediaTool, updateMediaTool },
  memory: new Memory(),
})
