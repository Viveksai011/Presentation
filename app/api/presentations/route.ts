import { NextRequest, NextResponse } from 'next/server';
import { getPresentationsCollection } from '@/lib/mongodb';
import { Presentation } from '@/types';

export async function GET() {
  try {
    const presentations = await getPresentationsCollection();
    const allPresentations = await presentations.find({}).sort({ updatedAt: -1 }).toArray();

    return NextResponse.json({
      presentations: allPresentations,
      success: true,
    });
  } catch (error) {
    console.error('Get presentations error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch presentations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, content, htmlContent } = await request.json();

    if (!title || !content || !htmlContent) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const presentations = await getPresentationsCollection();
    
    const newPresentation: Omit<Presentation, '_id'> = {
      id: `pres_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      content,
      htmlContent,
      versions: [{
        id: `v1_${Date.now()}`,
        name: 'Initial Version',
        content,
        htmlContent,
        createdAt: new Date(),
      }],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await presentations.insertOne(newPresentation);

    return NextResponse.json({
      presentation: { ...newPresentation, _id: result.insertedId },
      success: true,
    });
  } catch (error) {
    console.error('Create presentation error:', error);
    return NextResponse.json(
      { error: 'Failed to create presentation' },
      { status: 500 }
    );
  }
}