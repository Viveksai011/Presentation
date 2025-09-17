"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Save, 
  History,
  Copy,
  Download,
  Edit3
} from 'lucide-react';
import { toast } from 'sonner';

interface PresentationViewerProps {
  presentation: any;
}

export default function PresentationViewer({ presentation }: PresentationViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [versions, setVersions] = useState<any[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string>('current');
  const [newVersionName, setNewVersionName] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editableContent, setEditableContent] = useState('');

  useEffect(() => {
    if (presentation?.htmlContent) {
      parseSlides(presentation.htmlContent);
      setEditableContent(presentation.htmlContent);
    }
  }, [presentation]);

  const parseSlides = (htmlContent: string) => {
    // Extract individual slides from the HTML content
    const slideRegex = /<div class="slide"[^>]*>([\s\S]*?)<\/div>\s*(?=<div class="slide"|$)/g;
    const extractedSlides: string[] = [];
    let match;

    while ((match = slideRegex.exec(htmlContent)) !== null) {
      extractedSlides.push(match[0]);
    }

    if (extractedSlides.length === 0) {
      // Fallback: treat entire content as one slide
      extractedSlides.push(htmlContent);
    }

    setSlides(extractedSlides);
    setCurrentSlide(0);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const saveAsNewVersion = async () => {
    if (!newVersionName.trim()) {
      toast.error('Please enter a version name');
      return;
    }

    try {
      const response = await fetch(`/api/presentations/${presentation.id}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newVersionName,
          content: presentation.content,
          htmlContent: editableContent,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save version');
      }

      toast.success('Version saved successfully');
      setNewVersionName('');
      loadVersions();
    } catch (error) {
      console.error('Save version error:', error);
      toast.error('Failed to save version');
    }
  };

  const loadVersions = async () => {
    if (!presentation?.id) return;

    try {
      const response = await fetch(`/api/presentations/${presentation.id}`);
      if (response.ok) {
        const data = await response.json();
        setVersions(data.presentation.versions || []);
      }
    } catch (error) {
      console.error('Load versions error:', error);
    }
  };

  const switchVersion = (versionId: string) => {
    if (versionId === 'current') {
      parseSlides(presentation.htmlContent);
      setEditableContent(presentation.htmlContent);
    } else {
      const version = versions.find(v => v.id === versionId);
      if (version) {
        parseSlides(version.htmlContent);
        setEditableContent(version.htmlContent);
      }
    }
    setSelectedVersion(versionId);
  };

  const copyPresentationLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Presentation link copied to clipboard');
  };

  const downloadPresentation = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${presentation.title}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        .slide { display: none; }
        .slide.active { display: block; }
    </style>
</head>
<body>
    <div id="presentation">
        ${editableContent}
    </div>
    <div class="fixed bottom-4 right-4 space-x-2">
        <button onclick="prevSlide()" class="bg-blue-600 text-white px-4 py-2 rounded">Previous</button>
        <button onclick="nextSlide()" class="bg-blue-600 text-white px-4 py-2 rounded">Next</button>
    </div>
    <script>
        let currentSlide = 0;
        const slides = document.querySelectorAll('.slide');
        
        function showSlide(index) {
            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === index);
            });
        }
        
        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }
        
        function prevSlide() {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            showSlide(currentSlide);
        }
        
        // Initialize
        showSlide(0);
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
        });
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${presentation.title}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Presentation downloaded');
  };

  const applyChanges = () => {
    parseSlides(editableContent);
    setIsEditMode(false);
    toast.success('Changes applied');
  };

  if (!presentation) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-gray-600">No presentation selected</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Presentation Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{presentation.title}</CardTitle>
            <div className="flex items-center gap-2">
              {/* Version Selector */}
              <Select value={selectedVersion} onValueChange={switchVersion}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select version" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Current Version</SelectItem>
                  {versions.map((version) => (
                    <SelectItem key={version.id} value={version.id}>
                      {version.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" onClick={() => setIsEditMode(!isEditMode)}>
                <Edit3 className="w-4 h-4 mr-2" />
                {isEditMode ? 'View Mode' : 'Edit Mode'}
              </Button>

              <Button variant="outline" size="sm" onClick={copyPresentationLink}>
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </Button>

              <Button variant="outline" size="sm" onClick={downloadPresentation}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" onClick={loadVersions}>
                    <History className="w-4 h-4 mr-2" />
                    Versions
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Manage Versions</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="New version name"
                        value={newVersionName}
                        onChange={(e) => setNewVersionName(e.target.value)}
                      />
                      <Button onClick={saveAsNewVersion}>
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {versions.map((version) => (
                        <div key={version.id} className="flex items-center justify-between p-2 border rounded">
                          <div>
                            <p className="font-medium">{version.name}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(version.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => switchVersion(version.id)}
                          >
                            Load
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button onClick={toggleFullscreen} size="sm">
                <Maximize2 className="w-4 h-4 mr-2" />
                Fullscreen
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-600">
              Slide {currentSlide + 1} of {slides.length}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={prevSlide}
                disabled={slides.length <= 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={nextSlide}
                disabled={slides.length <= 1}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {isEditMode && (
            <div className="mb-4">
              <textarea
                value={editableContent}
                onChange={(e) => setEditableContent(e.target.value)}
                className="w-full h-40 p-3 border rounded-lg font-mono text-sm"
                placeholder="Edit HTML content..."
              />
              <div className="flex justify-end mt-2">
                <Button onClick={applyChanges} size="sm">
                  Apply Changes
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Presentation Display */}
      <Card className={isFullscreen ? 'fixed inset-0 z-50' : ''}>
        <CardContent className={`p-0 ${isFullscreen ? 'h-screen' : 'h-96'} overflow-hidden`}>
          {slides.length > 0 && (
            <div
              className="h-full w-full"
              dangerouslySetInnerHTML={{ __html: slides[currentSlide] }}
            />
          )}
          
          {isFullscreen && (
            <div className="fixed bottom-4 right-4 flex gap-2">
              <Button
                onClick={prevSlide}
                disabled={slides.length <= 1}
                className="bg-black/50 hover:bg-black/70 text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                onClick={nextSlide}
                disabled={slides.length <= 1}
                className="bg-black/50 hover:bg-black/70 text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                onClick={toggleFullscreen}
                className="bg-black/50 hover:bg-black/70 text-white"
              >
                Exit Fullscreen
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Slide Navigation */}
      {slides.length > 1 && !isFullscreen && (
        <div className="flex gap-2 justify-center">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}