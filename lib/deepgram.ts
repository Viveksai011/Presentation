import { createClient } from '@deepgram/sdk';

if (!process.env.DEEPGRAM_API_KEY) {
  throw new Error('DEEPGRAM_API_KEY is not configured');
}

export const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

// Speech-to-Text configuration
export const STT_CONFIG = {
  model: 'nova-2',
  language: 'en-US',
  punctuate: true,
  diarize: false,
  smart_format: true,
  interim_results: true,
};

// Text-to-Speech configuration  
export const TTS_CONFIG = {
  model: 'aura-asteria-en',
  encoding: 'wav',
  container: 'wav',
};

export async function transcribeAudio(audioBuffer: Buffer): Promise<string> {
  try {
    const response = await deepgram.listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        model: STT_CONFIG.model,
        language: STT_CONFIG.language,
        punctuate: STT_CONFIG.punctuate,
        smart_format: STT_CONFIG.smart_format,
      }
    );

    console.log('Deepgram response:', response);

    const transcript = response.result?.channels[0]?.alternatives[0]?.transcript;
    return transcript || '';
  } catch (error) {
    console.error('Transcription error:', error);
    throw new Error('Failed to transcribe audio');
  }
}

export async function generateSpeech(text: string): Promise<Buffer> {
  try {
    const response = await deepgram.speak.request(
      { text },
      {
        model: TTS_CONFIG.model,
        encoding: TTS_CONFIG.encoding as any,
        container: TTS_CONFIG.container as any,
      }
    );

    const stream = await response.getStream();
    if (!stream) {
      throw new Error('No audio stream received');
    }

    const chunks: Uint8Array[] = [];
    const reader = stream.getReader();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }

    return Buffer.from(result);
  } catch (error) {
    console.error('Text-to-speech error:', error);
    throw new Error('Failed to generate speech');
  }
}