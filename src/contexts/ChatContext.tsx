'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Message, Sessions } from '@/types';

interface ChatContextType {
  sessions: Sessions;
  sessionOrder: string[];
  activeSessionId: string;
  history: Message[];
  memmachineEnabled: boolean;
  comparePersonas: boolean;
  showRationale: boolean;
  personaName: string;
  selectedModel: string;
  authenticatedUser: string | null;
  createSession: (sessionName?: string) => { success: boolean; name: string };
  renameSession: (currentName: string, newName: string) => boolean;
  deleteSession: (sessionName: string) => boolean;
  switchSession: (sessionName: string) => void;
  addMessage: (message: Message) => void;
  clearHistory: () => void;
  setMemmachineEnabled: (enabled: boolean) => void;
  setComparePersonas: (compare: boolean) => void;
  setShowRationale: (show: boolean) => void;
  setPersonaName: (name: string) => void;
  setSelectedModel: (model: string) => void;
  setAuthenticatedUser: (user: string | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

function generateSessionName(existingNames: string[], base: string = 'Session'): string {
  let idx = 1;
  while (true) {
    const candidate = `${base} ${idx}`;
    if (!existingNames.includes(candidate)) {
      return candidate;
    }
    idx++;
  }
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<Sessions>(() => {
    const defaultName = 'Session 1';
    return { [defaultName]: { history: [] } };
  });
  const [sessionOrder, setSessionOrder] = useState<string[]>(['Session 1']);
  const [activeSessionId, setActiveSessionId] = useState<string>('Session 1');
  const [memmachineEnabled, setMemmachineEnabled] = useState<boolean>(true);
  const [comparePersonas, setComparePersonas] = useState<boolean>(true);
  const [showRationale, setShowRationale] = useState<boolean>(false);
  const [personaName, setPersonaName] = useState<string>('Charlie');
  const [selectedModel, setSelectedModel] = useState<string>('gpt-4.1-mini');
  const [authenticatedUser, setAuthenticatedUser] = useState<string | null>(null);

  const history = sessions[activeSessionId]?.history || [];

  const createSession = useCallback(
    (sessionName?: string): { success: boolean; name: string } => {
      const candidate = sessionName?.trim() || generateSessionName(sessionOrder);

      if (sessions[candidate]) {
        return { success: false, name: candidate };
      }

      setSessions((prev) => ({
        ...prev,
        [candidate]: { history: [] },
      }));
      setSessionOrder((prev) => [...prev, candidate]);
      setActiveSessionId(candidate);

      return { success: true, name: candidate };
    },
    [sessions, sessionOrder]
  );

  const renameSession = useCallback(
    (currentName: string, newName: string): boolean => {
      const target = newName.trim();
      if (!target || target === currentName) {
        return false;
      }
      if (sessions[target]) {
        return false;
      }

      setSessions((prev) => {
        const newSessions = { ...prev };
        newSessions[target] = newSessions[currentName];
        delete newSessions[currentName];
        return newSessions;
      });

      setSessionOrder((prev) =>
        prev.map((name) => (name === currentName ? target : name))
      );

      if (activeSessionId === currentName) {
        setActiveSessionId(target);
      }

      return true;
    },
    [sessions, activeSessionId]
  );

  const deleteSession = useCallback(
    (sessionName: string): boolean => {
      if (!sessions[sessionName]) {
        return false;
      }
      if (sessionOrder.length <= 1) {
        return false;
      }

      setSessions((prev) => {
        const newSessions = { ...prev };
        delete newSessions[sessionName];
        return newSessions;
      });

      setSessionOrder((prev) => prev.filter((name) => name !== sessionName));

      if (activeSessionId === sessionName) {
        const newOrder = sessionOrder.filter((name) => name !== sessionName);
        setActiveSessionId(newOrder[newOrder.length - 1]);
      }

      return true;
    },
    [sessions, sessionOrder, activeSessionId]
  );

  const switchSession = useCallback((sessionName: string) => {
    setActiveSessionId(sessionName);
  }, []);

  const addMessage = useCallback(
    (message: Message) => {
      setSessions((prev) => ({
        ...prev,
        [activeSessionId]: {
          ...prev[activeSessionId],
          history: [...prev[activeSessionId].history, message],
        },
      }));
    },
    [activeSessionId]
  );

  const clearHistory = useCallback(() => {
    setSessions((prev) => ({
      ...prev,
      [activeSessionId]: {
        ...prev[activeSessionId],
        history: [],
      },
    }));
  }, [activeSessionId]);

  const value: ChatContextType = {
    sessions,
    sessionOrder,
    activeSessionId,
    history,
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
    addMessage,
    clearHistory,
    setMemmachineEnabled,
    setComparePersonas,
    setShowRationale,
    setPersonaName,
    setSelectedModel,
    setAuthenticatedUser,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}

