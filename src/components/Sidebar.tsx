'use client';

import React, { useState } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { MODEL_CHOICES, MODEL_DISPLAY_NAMES } from '@/config/models';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';

export function Sidebar() {
  const {
    sessionOrder,
    activeSessionId,
    memmachineEnabled,
    comparePersonas,
    showRationale,
    personaName,
    selectedModel,
    authenticatedUser,
    createSession,
    renameSession,
    deleteSession,
    switchSession,
    clearHistory,
    setMemmachineEnabled,
    setComparePersonas,
    setShowRationale,
    setPersonaName,
    setSelectedModel,
    setAuthenticatedUser,
  } = useChatContext();

  const { toast } = useToast();
  const [newSessionName, setNewSessionName] = useState('');
  const [renameInputs, setRenameInputs] = useState<Record<string, string>>({});
  const [hfToken, setHfToken] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [customPersona, setCustomPersona] = useState('');

  const handleCreateSession = () => {
    const { success, name } = createSession(newSessionName);
    if (success) {
      toast({
        title: 'Success',
        description: `Session '${name}' created.`,
      });
      setNewSessionName('');
    } else {
      toast({
        title: 'Warning',
        description: `Session '${name}' already exists.`,
        variant: 'destructive',
      });
    }
  };

  const handleRenameSession = (currentName: string) => {
    const newName = renameInputs[currentName] || '';
    if (!newName.trim()) {
      toast({
        title: 'Warning',
        description: 'Enter a session name to rename.',
        variant: 'destructive',
      });
      return;
    }

    if (newName === currentName) {
      toast({
        title: 'Info',
        description: 'Session name unchanged.',
      });
      return;
    }

    const success = renameSession(currentName, newName);
    if (success) {
      toast({
        title: 'Success',
        description: `Session renamed to '${newName}'.`,
      });
      setRenameInputs((prev) => {
        const newInputs = { ...prev };
        delete newInputs[currentName];
        return newInputs;
      });
    } else {
      toast({
        title: 'Error',
        description: `Session '${newName}' already exists or rename failed.`,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSession = (sessionName: string) => {
    const success = deleteSession(sessionName);
    if (success) {
      toast({
        title: 'Success',
        description: `Session '${sessionName}' deleted.`,
      });
    } else {
      toast({
        title: 'Warning',
        description: 'Cannot delete the last remaining session.',
        variant: 'destructive',
      });
    }
  };

  const handleAuthenticate = async () => {
    if (!hfToken.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your access token',
        variant: 'destructive',
      });
      return;
    }

    setIsAuthenticating(true);
    try {
      const resp = await axios.post('/api/auth/validate-hf-token', {
        token: hfToken.trim(),
      });

      if (resp.data.isValid && resp.data.username) {
        setAuthenticatedUser(resp.data.username);
        setPersonaName(resp.data.username);
        toast({
          title: 'Success',
          description: `Authenticated as ${resp.data.username}`,
        });
      } else {
        toast({
          title: 'Error',
          description: resp.data.error || 'Invalid token',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Authentication failed',
        variant: 'destructive',
      });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = () => {
    setAuthenticatedUser(null);
    setPersonaName('Charlie');
    setHfToken('');
    toast({
      title: 'Success',
      description: 'Signed out successfully',
    });
  };

  const handleDeleteProfile = async () => {
    try {
      await axios.post('/api/memory/delete-profile', {
        userId: personaName,
      });
      clearHistory();
      toast({
        title: 'Success',
        description: `Profile for '${personaName}' deleted.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to delete profile for '${personaName}'.`,
        variant: 'destructive',
      });
    }
  };

  // Check if we're on HF Spaces (simulated - in real app would check env)
  const isHfSpace = false; // Set to true if deploying to HF Spaces

  return (
    <div className="w-80 h-screen bg-background border-r border-border p-4 overflow-y-auto">
      {/* Sessions Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Sessions</h3>
        <div className="space-y-2">
          {sessionOrder.map((sessionName) => {
            const isActive = sessionName === activeSessionId;
            return (
              <div key={sessionName} className="flex items-center gap-2">
                <Button
                  variant={isActive ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => switchSession(sessionName)}
                >
                  {sessionName}
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm">
                      ⋯
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64">
                    <div className="space-y-3">
                      <h4 className="font-semibold">Actions for {sessionName}</h4>
                      <div>
                        <Label htmlFor={`rename-${sessionName}`}>Rename session</Label>
                        <Input
                          id={`rename-${sessionName}`}
                          value={renameInputs[sessionName] || sessionName}
                          onChange={(e) =>
                            setRenameInputs((prev) => ({
                              ...prev,
                              [sessionName]: e.target.value,
                            }))
                          }
                        />
                        <Button
                          className="w-full mt-2"
                          onClick={() => handleRenameSession(sessionName)}
                        >
                          Rename
                        </Button>
                      </div>
                      <Separator />
                      <Button
                        variant="destructive"
                        className="w-full"
                        onClick={() => handleDeleteSession(sessionName)}
                      >
                        Delete session
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            );
          })}
        </div>

        <div className="mt-4 space-y-2">
          <Input
            placeholder="Leave blank for automatic name"
            value={newSessionName}
            onChange={(e) => setNewSessionName(e.target.value)}
          />
          <Button className="w-full" onClick={handleCreateSession}>
            Create session
          </Button>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Model Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Choose Model</h3>
        <Select value={selectedModel} onValueChange={setSelectedModel}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MODEL_CHOICES.map((model) => (
              <SelectItem key={model} value={model}>
                {MODEL_DISPLAY_NAMES[model]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator className="my-4" />

      {/* User Identity */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">User Identity</h3>

        {isHfSpace && !authenticatedUser ? (
          <div className="space-y-3">
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
              <p className="text-sm font-semibold">🔐 Authentication Required</p>
              <p className="text-xs mt-1">
                To protect your memories, please authenticate with your Hugging Face
                account.
              </p>
            </div>
            <Input
              type="password"
              placeholder="hf_xxxxxxxxxxxxxxxxxxxxx"
              value={hfToken}
              onChange={(e) => setHfToken(e.target.value)}
            />
            <Button
              className="w-full"
              onClick={handleAuthenticate}
              disabled={isAuthenticating}
            >
              {isAuthenticating ? 'Authenticating...' : 'Authenticate'}
            </Button>
            <p className="text-xs text-muted-foreground">
              💡 <strong>Privacy Note:</strong> Your token is used only for
              authentication. It is not stored or shared anywhere.
            </p>
          </div>
        ) : authenticatedUser ? (
          <div className="space-y-3">
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-500 rounded">
              <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                🔐 Authenticated as: <strong>{authenticatedUser}</strong>
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Your memories are secured to your account only.
            </p>
            <Button variant="outline" className="w-full" onClick={handleSignOut}>
              🔓 Sign Out
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Select
              value={customPersona ? 'custom' : personaName}
              onValueChange={(value) => {
                if (value === 'custom') {
                  setCustomPersona('');
                } else {
                  setPersonaName(value);
                  setCustomPersona('');
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Charlie">Charlie</SelectItem>
                <SelectItem value="Jing">Jing</SelectItem>
                <SelectItem value="Charles">Charles</SelectItem>
                <SelectItem value="Control">Control</SelectItem>
                <SelectItem value="custom">Custom...</SelectItem>
              </SelectContent>
            </Select>
            {customPersona !== undefined && (
              <Input
                placeholder="Or enter your name"
                value={customPersona}
                onChange={(e) => {
                  setCustomPersona(e.target.value);
                  if (e.target.value.trim()) {
                    setPersonaName(e.target.value.trim());
                  }
                }}
              />
            )}
          </div>
        )}
      </div>

      <Separator className="my-4" />

      {/* Memory Settings */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="memmachine-enabled"
            checked={memmachineEnabled}
            onCheckedChange={(checked) => setMemmachineEnabled(checked === true)}
          />
          <Label htmlFor="memmachine-enabled" className="text-sm">
            Enable MemMachine
          </Label>
        </div>

        {memmachineEnabled && (
          <>
            <div className="p-4 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg text-white">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">⚖️</span>
                <div>
                  <div className="font-semibold text-sm">
                    Side-by-Side Comparison with Control Persona
                  </div>
                  <div className="text-xs opacity-90">
                    Compare MemMachine responses vs Control Persona (no memory)
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="compare-personas"
                checked={comparePersonas}
                onCheckedChange={(checked) => setComparePersonas(checked === true)}
              />
              <Label htmlFor="compare-personas" className="text-sm">
                🔄 Compare with control persona
              </Label>
            </div>
          </>
        )}

        <div className="flex items-center space-x-2">
          <Checkbox
            id="show-rationale"
            checked={showRationale}
            onCheckedChange={(checked) => setShowRationale(checked === true)}
          />
          <Label htmlFor="show-rationale" className="text-sm">
            Show Persona Rationale
          </Label>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button variant="outline" className="w-full" onClick={clearHistory}>
          Clear chat
        </Button>
        <Button variant="destructive" className="w-full" onClick={handleDeleteProfile}>
          Delete Profile
        </Button>
      </div>
    </div>
  );
}

