# 🧠 MemMachine Playground - Next.js

**This is the official interactive playground for MemMachine (memmachine.ai) — the universal memory layer for AI agents**

A powerful playground for experimenting with various Large Language Models (LLMs) enhanced by MemMachine's persistent memory system. Compare conversations with and without memory to see how AI memory transforms your interactions.

This is a comprehensive Next.js port of the original Streamlit application, featuring all the same functionality with a modern React-based UI.

## ✨ Features

- **Multiple LLM Providers**: OpenAI (GPT-4, GPT-5), Google Gemini, AWS Bedrock (Anthropic Claude)
- **Persistent Memory**: AI remembers your conversations across sessions
- **Profile Memory**: Builds a personalized profile of you over time
- **Episodic Memory**: Remembers specific conversations and context
- **Secure Authentication**: Token-based authentication to protect your memories
- **Session Management**: Create and manage multiple conversation sessions
- **Side-by-Side Comparison**: Compare responses with and without memory
- **Memory Import**: Import conversations from ChatGPT or other sources
- **Typewriter Effect**: Animated text display for new messages
- **Modern UI**: Built with Next.js 15, React 18, and Tailwind CSS
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- API keys for your chosen LLM providers
- MemMachine server running (see [MemMachine GitHub](https://github.com/MemMachine/MemMachine))

### Installation

1. **Clone the repository**

```bash
cd memmachine-playground-nextjs
```

2. **Install dependencies**

```bash
npm install
# or
bun install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```env
# MemMachine Memory Server
MEMORY_SERVER_URL=http://your-memmachine-server-url
BACKEND_API_KEY=your-backend-api-key

# OpenAI API Key (for GPT models)
MODEL_API_KEY=your-openai-api-key

# AWS Credentials (for Bedrock/Anthropic models)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_DEFAULT_REGION=us-east-1

# Google API Key (for Gemini models)
GOOGLE_API_KEY=your-google-api-key
```

4. **Run the development server**

```bash
npm run dev
# or
bun dev
```

5. **Open your browser**

Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

### Basic Usage

1. **Choose a Model**
   - Select from the dropdown in the sidebar
   - Models include GPT-4, GPT-5, Claude, Gemini, and more

2. **Set Your Identity**
   - Choose a persona or enter your custom name
   - For HuggingFace Spaces deployment, authenticate with your HF token

3. **Start a Conversation**
   - Type your message in the chat input
   - The AI will respond using your memory context

4. **Compare with Memory**
   - Toggle "Compare with control persona" to see responses with/without memory
   - See how memory enhances the AI's understanding

### Advanced Features

- **Multiple Sessions**: Create different conversation sessions for different topics
- **Memory Import**: Import conversations from ChatGPT or other sources
- **Profile Management**: View and delete your AI profile when needed
- **Memory Search**: The AI searches your past conversations for relevant context

## 🏗️ Architecture

### Frontend
- **Framework**: Next.js 15 (App Router)
- **UI Library**: Radix UI + Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios

### Backend (API Routes)
- **Chat API**: `/api/chat` - Handles LLM completions
- **Memory API**: `/api/memory/*` - Manages MemMachine interactions
- **Auth API**: `/api/auth/validate-hf-token` - Validates HuggingFace tokens

### External Services
- **MemMachine Server**: Graph + vector memory storage
- **LLM Providers**: OpenAI, Google, AWS Bedrock

## 📁 Project Structure

```
memmachine-playground-nextjs/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── chat/         # LLM chat endpoint
│   │   │   ├── memory/       # Memory management
│   │   │   └── auth/         # Authentication
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Main page
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── ui/               # Shadcn UI components
│   │   ├── Sidebar.tsx       # Sidebar with settings
│   │   ├── ChatInterface.tsx # Main chat UI
│   │   ├── ChatMessage.tsx   # Message display
│   │   └── MemoryImport.tsx  # Memory import UI
│   ├── contexts/
│   │   └── ChatContext.tsx   # Global chat state
│   ├── hooks/
│   │   ├── useChat.ts        # Chat logic hook
│   │   └── use-toast.ts      # Toast notifications
│   ├── lib/
│   │   ├── gateway-client.ts # MemMachine API client
│   │   ├── llm-client.ts     # LLM provider clients
│   │   └── utils.ts          # Utility functions
│   ├── config/
│   │   └── models.ts         # Model configurations
│   └── types/
│       └── index.ts          # TypeScript types
├── public/
│   └── assets/               # Images and static files
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

## 🔒 Security & Privacy

- **Token Authentication**: HuggingFace tokens are used only for identification
- **Session-Only Storage**: Tokens are stored only in browser session
- **Isolated Memories**: Each user's memories are completely isolated
- **No Token Sharing**: Tokens are never shared or stored permanently
- **API Key Security**: All API keys are server-side only (never exposed to client)

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Docker

```bash
docker build -t memmachine-playground-nextjs .
docker run -p 3000:3000 --env-file .env.local memmachine-playground-nextjs
```

### HuggingFace Spaces

1. Create a new Space with Docker SDK
2. Push your code to the Space repository
3. Add secrets in Space settings
4. The app will auto-deploy

## 🆚 Differences from Streamlit Version

### Advantages
- **Better Performance**: React-based rendering is faster
- **More Interactive**: Smoother animations and transitions
- **Better Mobile Support**: Responsive design works better on mobile
- **Type Safety**: Full TypeScript support
- **Modern Stack**: Uses latest Next.js 15 features
- **Better Developer Experience**: Hot reload, better debugging

### Maintained Features
- All LLM providers (OpenAI, Anthropic, Google, DeepSeek)
- MemMachine integration
- Session management
- Memory import/export
- Side-by-side comparison
- Authentication
- Typewriter effect

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

Apache 2.0 - See LICENSE file for details

## 🆘 Troubleshooting

**Build errors?**
- Make sure you're using Node.js 18+
- Run `npm install` or `bun install` to ensure all dependencies are installed
- Check that your `.env.local` file is properly configured

**API errors?**
- Verify your API keys are correct
- Check that the MemMachine server is running and accessible
- Look at the browser console for detailed error messages

**Memory not working?**
- Ensure `MEMORY_SERVER_URL` points to your MemMachine server
- Check that the MemMachine server is properly configured
- Verify the `BACKEND_API_KEY` if your server requires authentication

## 📚 Resources

- [MemMachine GitHub](https://github.com/MemMachine/MemMachine)
- [MemMachine Website](https://memmachine.ai/)
- [Discord Community](https://discord.gg/usydANvKqD)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Powered by [MemMachine](https://github.com/memverge/memmachine)** 🧠
# memmachine-playground-nextjs
