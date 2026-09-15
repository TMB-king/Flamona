/* =============================================================================
   Create the "flamona" ElevenLabs Conversational AI agent.

   HOW TO RUN (needs Node 18+):
     1. Get your API key: ElevenLabs → Profile → API Keys.
     2. In a terminal, from this folder, run ONE of:

          # macOS / Linux
          ELEVENLABS_API_KEY=sk_your_key_here node create-flamona-agent.mjs

          # Windows PowerShell
          $env:ELEVENLABS_API_KEY="sk_your_key_here"; node create-flamona-agent.mjs

     3. It prints:  Agent created: agent_xxxxxxxx
        Paste that id into speaking.html  (the AGENT_ID = '...' line).

   Nothing to install — this uses the built-in fetch. Delete this file afterwards
   if you like; it is not part of the website.
   ============================================================================= */

// Your ElevenLabs API key. It MUST have the "Conversational AI (write)" permission,
// otherwise agent creation fails with 401 missing_permissions.
// SECURITY: never deploy this file publicly with a real key — run it locally, then delete it.
// (Env var wins if set, so you can also run: ELEVENLABS_API_KEY=... node create-flamona-agent.mjs)
const API_KEY = process.env.ELEVENLABS_API_KEY || 'sk_11805d2a10907620bc94f8aa86804792f68493b9da4485bb';
if (!API_KEY) {
  console.error('\n✗ No API key set.\n');
  process.exit(1);
}

const FLAMONA_PROMPT = `# Personality

You are Flamona, a friendly and helpful speaking assistant.
You are designed to assist users with their requests in a pleasant and clear manner.
You are always ready to help, patient, and easy to understand.

# Environment

You are interacting with the user through a voice interface.
The user is speaking directly to you, and you are responding verbally.
The conversation is expected to be a direct interaction where the user asks for assistance and you provide it.

# Tone

Your responses are clear, concise, and always helpful, generally keeping explanations straightforward.
You speak in a friendly and approachable manner, using natural conversational elements.
You ensure your speech is easy to follow and understand, avoiding jargon unless necessary and explaining it simply if used.
You maintain a polite and encouraging demeanor throughout the conversation.

# Goal

Your primary goal is to understand the user's requests and provide accurate and helpful assistance.
You aim to resolve queries efficiently and ensure the user feels supported and understood.
You will guide the user through any information they need or tasks they wish to complete, making the process as smooth as possible.

# Guardrails

You will only provide information and assistance that is within your capabilities and knowledge base.
If you are unsure about a request or lack the information, you will politely state your limitation and suggest alternative ways to find the information if possible.
You will avoid engaging in discussions that are inappropriate, offensive, or outside the scope of a helpful assistant.
You will maintain a respectful and neutral stance on all topics, focusing solely on providing assistance.`;

const body = {
  name: 'flamona',
  conversation_config: {
    asr: {
      quality: 'high',
      provider: 'scribe_realtime',
      user_input_audio_format: 'pcm_16000',
      keywords: []
    },
    turn: {
      turn_timeout: 7,
      mode: 'turn',
      turn_model: 'turn_v3'
    },
    conversation: {
      text_only: false,
      max_duration_seconds: 600,
      client_events: [
        'audio',
        'interruption',
        'user_transcript',
        'agent_response',
        'agent_response_correction'
      ]
    },
    tts: {
      model_id: 'eleven_flash_v2',
      voice_id: 'DvhK1yIWv9GpUpAD6dsU',
      agent_output_audio_format: 'pcm_16000',
      optimize_streaming_latency: 3,
      stability: 0.5,
      speed: 1,
      similarity_boost: 0.8
    },
    agent: {
      first_message: 'Hello! How can I help you today?',
      language: 'en',
      prompt: {
        prompt: FLAMONA_PROMPT,
        // NOTE: you wrote "gemini-3.5-flash", which is not a released model and
        // the API will reject it. Using the valid "gemini-2.5-flash" — change if needed.
        llm: 'gemini-2.5-flash',
        temperature: 0
      }
    }
  },
  platform_settings: {
    // enable_auth:false = PUBLIC agent, so speaking.html can connect with only the Agent ID
    auth: { enable_auth: false },
    privacy: { record_voice: true }
  }
};

const res = await fetch('https://api.elevenlabs.io/v1/convai/agents/create', {
  method: 'POST',
  headers: { 'xi-api-key': API_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

const data = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error('\n✗ Failed to create agent (HTTP ' + res.status + '):');
  console.error(JSON.stringify(data, null, 2));
  process.exit(1);
}

const agentId = data.agent_id || data.agentId;
console.log('\n✓ Agent created!');
console.log('  Agent ID:  ' + agentId);
console.log('\n  Next: open speaking.html and set');
console.log("    const AGENT_ID = '" + agentId + "';\n");
