'use client';

import React, { useState, useEffect } from 'react';
import { Message } from '@/types';
import { Card } from '@/components/ui/card';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (message.is_new && typeof message.content === 'string') {
      setIsTyping(true);
      const words = message.content.split(' ');
      let currentIndex = 0;

      const interval = setInterval(() => {
        if (currentIndex < words.length) {
          setDisplayedText((prev) =>
            prev ? `${prev} ${words[currentIndex]}` : words[currentIndex]
          );
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(interval);
        }
      }, 20);

      return () => clearInterval(interval);
    } else if (typeof message.content === 'string') {
      setDisplayedText(message.content);
    }
  }, [message]);

  if (message.role === 'user') {
    return (
      <div className="flex justify-end mb-4">
        <Card className="max-w-[80%] p-4 bg-primary text-primary-foreground">
          <p className="whitespace-pre-wrap">{message.content as string}</p>
        </Card>
      </div>
    );
  }

  if (message.role === 'assistant') {
    return (
      <div className="flex justify-start mb-4">
        <Card className="max-w-[80%] p-4 bg-muted">
          <p className="whitespace-pre-wrap">
            {isTyping ? displayedText : (message.content as string)}
          </p>
        </Card>
      </div>
    );
  }

  if (message.role === 'assistant_all' && typeof message.content === 'object') {
    const contentItems = Object.entries(message.content);
    
    if (contentItems.length >= 2) {
      const [personaLabel, personaResponse] = contentItems[0];
      const [controlLabel, controlResponse] = contentItems[1];

      return (
        <div className="mb-6">
          <div className="bg-gradient-to-r from-purple-500 to-purple-700 text-white p-3 rounded-t-lg flex items-center gap-2">
            <span className="text-xl">⚖️</span>
            <span className="font-semibold">Side-by-Side Comparison</span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-b-lg">
            <div>
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 p-3 rounded-lg border-l-4 border-purple-500 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🧠</span>
                  <strong className="text-purple-700 dark:text-purple-300">
                    {personaLabel}
                  </strong>
                </div>
              </div>
              <Card className="p-4">
                <TypewriterText text={personaResponse} isNew={message.is_new} />
              </Card>
            </div>
            <div>
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800/30 dark:to-gray-700/30 p-3 rounded-lg border-l-4 border-gray-500 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚪</span>
                  <strong className="text-gray-700 dark:text-gray-300">
                    {controlLabel}
                  </strong>
                </div>
              </div>
              <Card className="p-4">
                <TypewriterText text={controlResponse} isNew={message.is_new} />
              </Card>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mb-4 space-y-4">
        {contentItems.map(([label, response]) => (
          <div key={label}>
            <h4 className="font-semibold mb-2">{label}</h4>
            <Card className="p-4 bg-muted">
              <TypewriterText text={response} isNew={message.is_new} />
            </Card>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function TypewriterText({ text, isNew }: { text: string; isNew?: boolean }) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (isNew) {
      setIsTyping(true);
      const words = text.split(' ');
      let currentIndex = 0;

      const interval = setInterval(() => {
        if (currentIndex < words.length) {
          setDisplayedText((prev) =>
            prev ? `${prev} ${words[currentIndex]}` : words[currentIndex]
          );
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(interval);
        }
      }, 20);

      return () => clearInterval(interval);
    } else {
      setDisplayedText(text);
    }
  }, [text, isNew]);

  return <p className="whitespace-pre-wrap">{isTyping ? displayedText : text}</p>;
}

