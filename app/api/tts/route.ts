import { NextRequest, NextResponse } from 'next/server';
import { generateSpeech } from '@/lib/deepgram';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: 'No text provided' },
        { status: 400 }
      );
    }

    // Generate speech using Deepgram
    const audioBuffer = await generateSpeech(text);

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(audioBuffer);
        controller.close();
      }
    });

    // Return audio as response
    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('TTS error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate speech',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}