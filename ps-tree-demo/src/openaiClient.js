import OpenAI from 'openai';

// flip this to experiment
export const USE_THINKING_MODEL = false;  // true ⇒ o4-mini

// pick the official model IDs
const MODEL = USE_THINKING_MODEL
  ? 'o4-mini'
  : 'gpt-4.1-mini';

function maskKey(key = '') {
  if (key.length <= 8) return '●●●●';
  return key.slice(0, 4) + '…' + key.slice(-4);
}

export async function chatCompletion(messages, promptType = 'chat') {
  // load & validate API key
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  console.log('API key present:', Boolean(apiKey), 'mask:', maskKey(apiKey));
  if (!apiKey) {
    console.error('Missing VITE_OPENAI_API_KEY in your .env');
    throw new Error('Missing API key');
  }

  // instantiate client (for production, do this on the server)
  const openai = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true,
  });

  // build params
  const params = {
    model: MODEL,
    messages,
    // temperature: 0.0,
    // you can add max_tokens, top_p, etc. here as needed
  };

  // log key request info
  console.log('→', {
    type: promptType,
    model: params.model,
    temp: params.temperature,
    msgs: messages.length,
  });

  try {
    const response = await openai.chat.completions.create(params);

    if (!response.choices?.length) {
      throw new Error('Empty response from API');
    }
    return response.choices[0].message;
  } catch (err) {
    console.error('OpenAI API error:', err);

    // Optionally: if (err instanceof OpenAIError) { … }
    switch (err.status) {
      case 400:
        if (err.message.includes('maximum context length')) {
          throw new Error('Conversation too long for the model');
        }
        break;
      case 401:
        throw new Error('Invalid or expired API key');
      case 429:
        throw new Error('Rate limit exceeded; please retry later');
    }
    throw new Error(`API error: ${err.message}`);
  }
}
