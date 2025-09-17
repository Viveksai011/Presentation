"use client";

import { useState } from 'react';
import VoiceChat from '@/components/VoiceChat';
import PresentationViewer from '@/components/PresentationViewer';
import PresentationList from '@/components/PresentationList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mic, Presentation, FolderOpen } from 'lucide-react';

export default function Home() {
  const [currentPresentation, setCurrentPresentation] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('voice');

  const handlePresentationGenerated = (presentation: any) => {
    setCurrentPresentation(presentation);
    setActiveTab('presentation');
  };

  const handlePresentationSelected = (presentation: any) => {
    setCurrentPresentation(presentation);
    setActiveTab('presentation');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto p-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Voice Presentation Builder
          </h1>
          <p className="text-gray-600 text-lg">
            Create presentations using AI and voice interaction
          </p>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="voice" className="flex items-center gap-2">
              <Mic className="w-4 h-4" />
              Voice Chat
            </TabsTrigger>
            <TabsTrigger value="presentation" className="flex items-center gap-2">
              <Presentation className="w-4 h-4" />
              Presentation
            </TabsTrigger>
            <TabsTrigger value="presentations" className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              My Presentations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="space-y-4">
            <VoiceChat onPresentationGenerated={handlePresentationGenerated} />
          </TabsContent>

          <TabsContent value="presentation" className="space-y-4">
            {currentPresentation ? (
              <PresentationViewer presentation={currentPresentation} />
            ) : (
              <div className="text-center py-12">
                <Presentation className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">
                  No presentation selected. Create one using voice chat or select from your presentations.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="presentations" className="space-y-4">
            <PresentationList onPresentationSelected={handlePresentationSelected} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}