// Gateway client for MemMachine API - mirrors gateway_client.py

const MEMMACHINE_PORT = process.env.MEMORY_SERVER_URL || '';
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || '';

const PROMPT = `You are a helpful AI assistant. Use the provided context and profile information to answer the user's question accurately and helpfully.

<CURRENT_DATE>
{current_date}
</CURRENT_DATE>

Instructions:
- Use the PROFILE and CONTEXT data provided to answer the user's question
- Be conversational and helpful in your responses
- If you don't have enough information to answer completely, say so and suggest what additional information might be helpful
- If the context contains relevant information, use it to provide a comprehensive answer
- If no relevant context is available, let the user know and offer to help in other ways
- Be concise but thorough in your responses
- Use markdown formatting when appropriate to make your response clear and readable

Data Guidelines:
- Don't invent information that isn't in the provided context
- If information is missing or unclear, acknowledge this
- Prioritize the most recent and relevant information when available
- If there are conflicting pieces of information, mention this and explain the differences

Response Format:
- Directly answer the user's question, without showing your thought process
- Provide supporting details from the context when available
- Use bullet points or numbered lists when appropriate
- End with any relevant follow-up questions or suggestions`;

export async function ingestAndRewrite(
  userId: string,
  query: string
): Promise<string> {
  console.log('entered ingestAndRewrite');
  
  const headers: Record<string, string> = {
    'user-id': userId,
    'group-id': userId,
    'session-id': userId,
    'agent-id': 'agent',
    'Content-Type': 'application/json',
  };

  if (BACKEND_API_KEY) {
    headers['x-api-key'] = BACKEND_API_KEY;
  }

  // Ingest the query as a memory
  await fetch(`${MEMMACHINE_PORT}/v1/memories`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      producer: userId,
      produced_for: 'agent',
      episode_content: query,
    }),
  });

  // Search for relevant memories
  const resp = await fetch(`${MEMMACHINE_PORT}/v1/memories/search`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query }),
  });

  if (!resp.ok) {
    throw new Error(`Memory search failed: ${resp.statusText}`);
  }

  const contextData = await resp.text();
  const currentDate = new Date().toISOString().split('T')[0];
  const promptWithDate = PROMPT.replace('{current_date}', currentDate);

  return `${promptWithDate}\n\n${contextData}\n\nUser Query: ${query}`;
}

export async function getMemories(userId: string): Promise<any> {
  const headers: Record<string, string> = {
    'user-id': userId,
    'group-id': userId,
    'session-id': userId,
    'agent-id': 'agent',
  };

  if (BACKEND_API_KEY) {
    headers['x-api-key'] = BACKEND_API_KEY;
  }

  try {
    const resp = await fetch(`${MEMMACHINE_PORT}/v1/memories`, {
      method: 'GET',
      headers,
    });

    if (!resp.ok) {
      throw new Error(`Failed to fetch memories: ${resp.statusText}`);
    }

    return await resp.json();
  } catch (error) {
    console.error('Error fetching memories:', error);
    return {};
  }
}

export async function ingestMemories(
  userId: string,
  memoriesText: string
): Promise<boolean> {
  const headers: Record<string, string> = {
    'user-id': userId,
    'group-id': userId,
    'session-id': userId,
    'agent-id': 'agent',
    'Content-Type': 'application/json',
  };

  if (BACKEND_API_KEY) {
    headers['x-api-key'] = BACKEND_API_KEY;
  }

  try {
    const resp = await fetch(`${MEMMACHINE_PORT}/v1/memories`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        producer: userId,
        produced_for: 'agent',
        episode_content: memoriesText,
      }),
    });

    if (!resp.ok) {
      throw new Error(`Failed to ingest memories: ${resp.statusText}`);
    }

    return true;
  } catch (error) {
    console.error('Error ingesting memories:', error);
    return false;
  }
}

export async function deleteProfile(userId: string): Promise<boolean> {
  const headers: Record<string, string> = {
    'user-id': userId,
    'group-id': userId,
    'session-id': userId,
    'agent-id': 'agent',
    'Content-Type': 'application/json',
  };

  if (BACKEND_API_KEY) {
    headers['x-api-key'] = BACKEND_API_KEY;
  }

  try {
    await fetch(`${MEMMACHINE_PORT}/v1/memories`, {
      method: 'DELETE',
      headers,
      body: JSON.stringify({}),
    });

    return true;
  } catch (error) {
    console.error('Error deleting profile:', error);
    return false;
  }
}

