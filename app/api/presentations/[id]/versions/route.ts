import { NextRequest, NextResponse } from 'next/server';
import { getPresentationsCollection } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { name, content, htmlContent } = await request.json();
    const presentationId = params.id;

    if (!name || !content || !htmlContent) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const presentations = await getPresentationsCollection();
    
    const newVersion = {
      id: `v${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name,
      content,
      htmlContent,
      createdAt: new Date(),
    };

    const result = await presentations.updateOne(
      { _id: new ObjectId(presentationId) },
      { 
        $push: { versions: newVersion },
        $set: { updatedAt: new Date() }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Presentation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      version: newVersion,
      success: true,
    });
  } catch (error) {
    console.error('Create version error:', error);
    return NextResponse.json(
      { error: 'Failed to create version' },
      { status: 500 }
    );
  }
}