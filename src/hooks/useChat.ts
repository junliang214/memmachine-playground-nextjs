'use client';

import { useState } from 'react';
import axios from 'axios';
import { Message } from '@/types';

interface UseChatOptions {
  onSuccess?: (message: Message) => void;
  onError?: (error: string) => void;
}

export function useChat(options?: UseChatOptions) {
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (
    userMessage: string,
    model: string,
    personaName: string,
    history: Message[],
    memmachineEnabled: boolean,
    showRationale: boolean,
    comparePersonas: boolean
  ) => {
    setIsLoading(true);

    try {
      // Add user message to history first
      const userMsg: Message = { role: 'user', content: userMessage };
      options?.onSuccess?.(userMsg);

      if (comparePersonas && memmachineEnabled) {
        // Get response with memory
        const rewrittenMsgResp = await axios.post('/api/memory/ingest-and-rewrite', {
          userId: personaName,
          query: userMessage,
        });

        const rewrittenMsg = rewrittenMsgResp.data.rewrittenMessage;
        if (showRationale) {
          const rationalePrompt =
            " At the beginning of your response, please say the following in ITALIC: 'Persona Rationale: ' followed by 1 sentence about how your reasoning for how the persona traits influenced this response, also in italics. Begin your answer on the next line.";
          rewrittenMsg.concat(rationalePrompt);
        }

        const cleanedHistory = cleanHistory(history, personaName);
        const messagesWithMemory = [
          ...cleanedHistory,
          { role: 'user', content: rewrittenMsg },
        ];

        const chatRespMemory = await axios.post('/api/chat', {
          messages: messagesWithMemory,
          model,
          persona: personaName,
        });

        // Get control response (no memory)
        const rewrittenMsgControl = userMessage;
        const rationaleControl = showRationale
          ? " At the beginning of your response, please say the following in ITALIC: 'Persona Rationale: No personalization applied.'. Begin your answer on the next line."
          : '';

        const cleanedHistoryControl = cleanHistory(history, 'Control');
        const messagesControl = [
          ...cleanedHistoryControl,
          { role: 'user', content: rewrittenMsgControl + rationaleControl },
        ];

        const chatRespControl = await axios.post('/api/chat', {
          messages: messagesControl,
          model,
          persona: 'Arnold',
        });

        const allAnswers: Record<string, string> = {
          [personaName]: chatRespMemory.data.text,
          Control: chatRespControl.data.text,
        };

        const assistantMsg: Message = {
          role: 'assistant_all',
          axis: 'role',
          content: allAnswers,
          is_new: true,
        };

        options?.onSuccess?.(assistantMsg);
      } else {
        // Single response (with or without memory)
        let rewrittenMsg = userMessage;

        if (memmachineEnabled && personaName.toLowerCase() !== 'control') {
          const rewrittenMsgResp = await axios.post('/api/memory/ingest-and-rewrite', {
            userId: personaName,
            query: userMessage,
          });
          rewrittenMsg = rewrittenMsgResp.data.rewrittenMessage;
        }

        if (showRationale) {
          if (memmachineEnabled && personaName.toLowerCase() !== 'control') {
            rewrittenMsg +=
              " At the beginning of your response, please say the following in ITALIC: 'Persona Rationale: ' followed by 1 sentence about how your reasoning for how the persona traits influenced this response, also in italics. Begin your answer on the next line.";
          } else {
            rewrittenMsg +=
              " At the beginning of your response, please say the following in ITALIC: 'Persona Rationale: No personalization applied.'. Begin your answer on the next line.";
          }
        }

        const cleanedHistory = cleanHistory(history, personaName);
        const messages = [...cleanedHistory, { role: 'user', content: rewrittenMsg }];

        const chatResp = await axios.post('/api/chat', {
          messages,
          model,
          persona: personaName,
        });

        const assistantMsg: Message = {
          role: 'assistant',
          persona: personaName,
          content: chatResp.data.text,
          is_new: true,
        };

        options?.onSuccess?.(assistantMsg);
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      const errorMessage =
        error.response?.data?.error || error.message || 'Failed to send message';
      options?.onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return { sendMessage, isLoading };
}

function cleanHistory(history: Message[], persona: string): Array<{ role: string; content: string }> {
  const out: Array<{ role: string; content: string }> = [];

  for (const turn of history) {
    if (turn.role === 'user') {
      out.push({ role: 'user', content: turn.content as string });
    } else if (turn.role === 'assistant' && turn.persona === persona) {
      out.push({ role: 'assistant', content: turn.content as string });
    }
  }

  // Enforce alternating roles
  const cleaned: Array<{ role: string; content: string }> = [];
  let lastRole: string | null = null;

  for (const msg of out) {
    if (msg.role !== lastRole) {
      cleaned.push(msg);
      lastRole = msg.role;
    }
  }

  return cleaned;
}

