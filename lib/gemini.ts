import { GoogleGenerativeAI } from '@google/generative-ai';

if (!process.env.GOOGLE_GEMINI_API_KEY) {
  throw new Error('GOOGLE_GEMINI_API_KEY is not configured');
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

export async function generateResponse(prompt: string, conversationHistory: string[] = []) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Build context from conversation history
    const context = conversationHistory.length > 0 
      ? `Previous conversation:\n${conversationHistory.join('\n')}\n\nCurrent message: ${prompt}`
      : prompt;

    // Enhanced prompt for presentation generation
    const enhancedPrompt = `
You are an AI assistant that helps create presentations and answers questions. 

When the user asks for a presentation or mentions creating slides about a topic, respond with:
1. A brief text response acknowledging the request
2. Then create a structured HTML presentation using the format below

For regular conversations, just provide helpful text responses.

If creating a presentation, use this exact HTML structure with Tailwind CSS classes:

<div class="presentation-container">
  <div class="slide" data-slide="1">
    <div class="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-8">
      <div class="text-center text-white">
        <h1 class="text-6xl font-bold mb-6">[Title]</h1>
        <p class="text-2xl opacity-80">[Subtitle]</p>
      </div>
    </div>
  </div>
  
  <div class="slide" data-slide="2">
    <div class="min-h-screen bg-white p-12">
      <h2 class="text-4xl font-bold text-gray-800 mb-8">[Section Title]</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <ul class="space-y-4 text-xl text-gray-700">
            <li class="flex items-start">
              <span class="text-blue-600 mr-3">•</span>
              [Point 1]
            </li>
            <li class="flex items-start">
              <span class="text-blue-600 mr-3">•</span>
              [Point 2]
            </li>
          </ul>
        </div>
        <div class="bg-gray-100 p-6 rounded-lg">
          <p class="text-gray-700">[Additional content]</p>
        </div>
      </div>
    </div>
  </div>
</div>

User message: ${context}
`;

    const result = await model.generateContent(enhancedPrompt);
    const response = await result.response;
    const text = response.text();

    // Check if this is a presentation response
    const isPresentation = text.includes('<div class="presentation-container">');
    
    if (isPresentation) {
      // Extract HTML content
      const htmlMatch = text.match(/<div class="presentation-container">[\s\S]*?<\/div>/);
      const htmlContent = htmlMatch ? htmlMatch[0] : '';
      
      // Extract title from the response or HTML
      const titleMatch = text.match(/<h1[^>]*>([^<]+)<\/h1>/) || 
                         text.match(/title[:"]\s*([^"\n]+)/i);
      const title = titleMatch ? titleMatch[1].replace(/\[|\]/g, '') : 'Generated Presentation';
      
      // Clean text response (remove HTML)
      const textResponse = text.replace(/<div class="presentation-container">[\s\S]*?<\/div>/, '').trim();
      
      return {
        text: textResponse || `I've created a presentation about "${title}" for you.`,
        isPresentation: true,
        htmlContent,
        title,
      };
    }

    return {
      text,
      isPresentation: false,
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate AI response');
  }
}

export async function generatePresentationContent(topic: string, slideCount: number = 5) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = `Create a ${slideCount}-slide presentation about "${topic}". 
    Return ONLY the HTML structure using Tailwind CSS classes. 
    Make it visually appealing with gradients, proper spacing, and modern design.
    
    Structure each slide as:
    <div class="slide" data-slide="[number]">
      <div class="min-h-screen [background-classes] p-8 flex flex-col justify-center">
        [slide content with proper Tailwind styling]
      </div>
    </div>
    
    Vary the backgrounds and layouts for visual interest.
    Include title slide, content slides, and conclusion.
    Use proper typography hierarchy and spacing.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Presentation generation error:', error);
    throw new Error('Failed to generate presentation');
  }
}