import { NextRequest, NextResponse } from 'next/server';
import { generateResponse } from '@/lib/gemini';
import { getConversationsCollection } from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'No message provided' },
        { status: 400 }
      );
    }

    // Generate AI response
    const aiResponse = await generateResponse(message, conversationHistory);

    // Store conversation in database
    try {
      const conversations = await getConversationsCollection();
      await conversations.insertOne({
        userMessage: message,
        aiResponse: aiResponse.text,
        isPresentation: aiResponse.isPresentation || false,
        title: aiResponse.title || null,
        htmlContent: aiResponse.htmlContent || null,
        timestamp: new Date(),
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // Continue even if database fails
    }

    return NextResponse.json({
      response: aiResponse.text,
      isPresentation: aiResponse.isPresentation || false,
      htmlContent: aiResponse.htmlContent || null,
      title: aiResponse.title || null,
      success: true,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process message',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}