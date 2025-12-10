'use client';

import { ChatProvider } from '@/contexts/ChatContext';
import { Sidebar } from '@/components/Sidebar';
import { ChatInterface } from '@/components/ChatInterface';
import { MemoryImport } from '@/components/MemoryImport';
import { Toaster } from '@/components/ui/toaster';

export default function Home() {
  return (
    <ChatProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <div className="p-4">
            <MemoryImport />
          </div>
          <ChatInterface />
        </div>
      </div>
      <Toaster />
    </ChatProvider>
  );
}
