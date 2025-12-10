'use client';

import React, { useState } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

export function MemoryImport() {
  const { personaName } = useChatContext();
  const { toast } = useToast();
  const [memoriesText, setMemoriesText] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.type === 'application/json') {
        try {
          const jsonData = JSON.parse(content);
          setMemoriesText(JSON.stringify(jsonData, null, 2));
        } catch (error) {
          toast({
            title: 'Error',
            description: 'Failed to parse JSON file',
            variant: 'destructive',
          });
        }
      } else {
        setMemoriesText(content);
      }
      toast({
        title: 'Success',
        description: 'File loaded successfully!',
      });
    };
    reader.readAsText(file);
  };

  const handlePreview = () => {
    if (!memoriesText.trim()) {
      toast({
        title: 'Warning',
        description: 'Please paste or upload some memories first.',
        variant: 'destructive',
      });
      return;
    }
    setPreviewText(memoriesText);
  };

  const handleIngest = async () => {
    if (!memoriesText.trim()) {
      toast({
        title: 'Warning',
        description: 'Please paste or upload some memories first.',
        variant: 'destructive',
      });
      return;
    }

    if (!personaName || personaName.toLowerCase() === 'control') {
      toast({
        title: 'Warning',
        description: 'Please authenticate or select a persona to ingest memories.',
        variant: 'destructive',
      });
      return;
    }

    setIsIngesting(true);
    try {
      await axios.post('/api/memory/ingest', {
        userId: personaName,
        memoriesText: memoriesText,
      });

      toast({
        title: 'Success',
        description:
          '✅ Memories successfully ingested into MemMachine! They are now part of your memory system.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: '❌ Failed to ingest memories. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsIngesting(false);
    }
  };

  const handleClear = () => {
    setMemoriesText('');
    setPreviewText('');
  };

  return (
    <div className="mb-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="w-full">
            📋 Load Previous Memories (Import from ChatGPT, etc.)
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Card className="p-4 mt-2 space-y-4">
            <p className="text-sm font-semibold">
              Paste your conversation history or memories from external sources (e.g.,
              ChatGPT, other AI chats)
            </p>

            <Textarea
              value={memoriesText}
              onChange={(e) => setMemoriesText(e.target.value)}
              placeholder="Example:&#10;User: What is machine learning?&#10;Assistant: Machine learning is...&#10;&#10;User: Can you explain neural networks?&#10;Assistant: Neural networks are..."
              className="min-h-[200px]"
            />

            <div>
              <label
                htmlFor="file-upload"
                className="block text-sm font-medium mb-2"
              >
                Or upload a text file
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".txt,.md,.json"
                onChange={handleFileUpload}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handlePreview} className="flex-1">
                👁️ Preview
              </Button>
              <Button
                onClick={handleIngest}
                disabled={isIngesting}
                className="flex-1"
              >
                {isIngesting ? 'Ingesting...' : '💉 Ingest into MemMachine'}
              </Button>
            </div>

            {previewText && (
              <Card className="p-4 bg-muted">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold">Memories Preview</h4>
                  <Button variant="ghost" size="sm" onClick={handleClear}>
                    🗑️ Clear
                  </Button>
                </div>
                <Textarea
                  value={previewText.substring(0, 2000)}
                  disabled
                  className="min-h-[200px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Total length: {previewText.length} characters
                </p>
              </Card>
            )}
          </Card>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

