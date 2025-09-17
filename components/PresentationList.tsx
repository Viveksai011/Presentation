"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Presentation, 
  Search, 
  Calendar,
  Trash2,
  Edit,
  Eye,
  Copy,
  GitBranch
} from 'lucide-react';
import { toast } from 'sonner';

interface PresentationListProps {
  onPresentationSelected: (presentation: any) => void;
}

export default function PresentationList({ onPresentationSelected }: PresentationListProps) {
  const [presentations, setPresentations] = useState<any[]>([]);
  const [filteredPresentations, setFilteredPresentations] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPresentation, setSelectedPresentation] = useState<any>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ v1: string; v2: string }>({ v1: '', v2: '' });

  useEffect(() => {
    loadPresentations();
  }, []);

  useEffect(() => {
    filterAndSortPresentations();
  }, [presentations, searchTerm, sortBy]);

  const loadPresentations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/presentations');
      if (response.ok) {
        const data = await response.json();
        setPresentations(data.presentations || []);
      } else {
        throw new Error('Failed to load presentations');
      }
    } catch (error) {
      console.error('Load presentations error:', error);
      toast.error('Failed to load presentations');
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortPresentations = () => {
    let filtered = presentations.filter(p =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort presentations
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'createdAt':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updatedAt':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

    setFilteredPresentations(filtered);
  };

  const deletePresentation = async (presentationId: string) => {
    if (!confirm('Are you sure you want to delete this presentation?')) {
      return;
    }

    try {
      const response = await fetch(`/api/presentations/${presentationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPresentations(prev => prev.filter(p => p._id !== presentationId));
        toast.success('Presentation deleted successfully');
      } else {
        throw new Error('Failed to delete presentation');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete presentation');
    }
  };

  const duplicatePresentation = async (presentation: any) => {
    try {
      const response = await fetch('/api/presentations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `${presentation.title} (Copy)`,
          content: presentation.content,
          htmlContent: presentation.htmlContent,
        }),
      });

      if (response.ok) {
        toast.success('Presentation duplicated successfully');
        loadPresentations();
      } else {
        throw new Error('Failed to duplicate presentation');
      }
    } catch (error) {
      console.error('Duplicate error:', error);
      toast.error('Failed to duplicate presentation');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getVersionContent = (presentation: any, versionId: string) => {
    if (versionId === 'current') {
      return presentation.htmlContent;
    }
    const version = presentation.versions?.find((v: any) => v.id === versionId);
    return version?.htmlContent || '';
  };

  const getVersionName = (presentation: any, versionId: string) => {
    if (versionId === 'current') {
      return 'Current Version';
    }
    const version = presentation.versions?.find((v: any) => v.id === versionId);
    return version?.name || 'Unknown Version';
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading presentations...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Presentation className="w-5 h-5" />
            My Presentations ({filteredPresentations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search presentations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="updatedAt">Last Updated</SelectItem>
                <SelectItem value="createdAt">Date Created</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Presentations Grid */}
      {filteredPresentations.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Presentation className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No presentations found</h3>
            <p className="text-gray-600">
              {searchTerm 
                ? "Try adjusting your search terms or create a new presentation using voice chat."
                : "Create your first presentation using the voice chat feature."
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPresentations.map((presentation) => (
            <Card key={presentation._id} className="group hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">{presentation.title}</CardTitle>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onPresentationSelected(presentation)}
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => duplicatePresentation(presentation)}
                      className="h-8 w-8 p-0"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deletePresentation(presentation._id)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600 line-clamp-3">
                  {presentation.content}
                </p>
                
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  <span>Updated {formatDate(presentation.updatedAt)}</span>
                </div>

                {presentation.versions && presentation.versions.length > 0 && (
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-500">
                      {presentation.versions.length} version{presentation.versions.length !== 1 ? 's' : ''}
                    </span>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-6 px-2 text-xs ml-auto"
                          onClick={() => setSelectedPresentation(presentation)}
                        >
                          Compare
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Compare Versions - {presentation.title}</DialogTitle>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Version 1</label>
                              <Select value={compareVersions.v1} onValueChange={(v) => setCompareVersions(prev => ({ ...prev, v1: v }))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select version" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="current">Current Version</SelectItem>
                                  {presentation.versions?.map((version: any) => (
                                    <SelectItem key={version.id} value={version.id}>
                                      {version.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div>
                              <label className="text-sm font-medium">Version 2</label>
                              <Select value={compareVersions.v2} onValueChange={(v) => setCompareVersions(prev => ({ ...prev, v2: v }))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select version" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="current">Current Version</SelectItem>
                                  {presentation.versions?.map((version: any) => (
                                    <SelectItem key={version.id} value={version.id}>
                                      {version.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          {compareVersions.v1 && compareVersions.v2 && (
                            <div className="grid grid-cols-2 gap-4 h-96">
                              <div className="border rounded-lg overflow-hidden">
                                <div className="bg-gray-100 p-2 text-sm font-medium">
                                  {getVersionName(presentation, compareVersions.v1)}
                                </div>
                                <div 
                                  className="h-full overflow-auto p-4"
                                  dangerouslySetInnerHTML={{ 
                                    __html: getVersionContent(presentation, compareVersions.v1) 
                                  }}
                                />
                              </div>
                              
                              <div className="border rounded-lg overflow-hidden">
                                <div className="bg-gray-100 p-2 text-sm font-medium">
                                  {getVersionName(presentation, compareVersions.v2)}
                                </div>
                                <div 
                                  className="h-full overflow-auto p-4"
                                  dangerouslySetInnerHTML={{ 
                                    __html: getVersionContent(presentation, compareVersions.v2) 
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => onPresentationSelected(presentation)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}