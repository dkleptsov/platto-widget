# Embeddable Chat Widget with OpenAI Assistants API

## Overview
This is a chat widget application that uses OpenAI's Assistants API to provide real-time conversational AI. The widget can be embedded on any website and supports streaming responses via Server-Sent Events (SSE).

## Recent Changes
- **2025-10-14**: Added embeddable widget functionality
  - Created standalone widget build (`/widget.js` and `/widget.css`)
  - Added CORS support with `ALLOWED_ORIGINS` environment variable
  - Added `/embed-demo` page with integration instructions
  - Widget can now be embedded on external websites via script tag
- **2025-10-14**: Refactored to use single-endpoint streaming pattern following OpenAI best practices
  - Unified `/api/chat/message` endpoint now handles message creation and streaming in one request
  - Uses `openai.beta.threads.runs.stream()` for native streaming support
  - Removed deprecated `/api/chat/run` and `/api/chat/stream` endpoints
- **2025-10-07**: Updated to use a specific OpenAI Assistant ID from environment variables
- Added per-user thread persistence using unique user IDs in localStorage
- Implemented SSE streaming for real-time token-by-token responses

## User Preferences
- Design system: Utility-focused with Inter font family
- Primary color: Vibrant blue (#217 91% 60%) for assistant messages
- Language: Support for both English and Russian

## Project Architecture

### Backend (Express + TypeScript)
- **OpenAI Integration**: Uses a specific Assistant ID configured via `ASSISTANT_ID` environment variable
- **API Routes** (`server/routes.ts`):
  - `POST /api/chat/start` - Creates or retrieves a chat thread for a user
  - `POST /api/chat/message` - Adds user message and streams assistant response in one call
- **Streaming**: Uses `openai.beta.threads.runs.stream()` for native OpenAI streaming
- **Storage**: In-memory storage for chat threads and messages
- **OpenAI Model**: gpt-5 (released August 2025)

### Frontend (React + TypeScript)
- **ChatWidget Component**: Floating chat interface with:
  - Per-user thread persistence via unique user IDs in localStorage
  - Real-time streaming responses using Fetch API ReadableStream
  - Automatic thread recovery on server restart
  - Error handling with toast notifications
  - Dark mode support
- **Design**: Shadcn UI components with Tailwind CSS

### Configuration
Required environment variables:
- `OPENAI_API_KEY` - Your OpenAI API key
- `ASSISTANT_ID` - The specific OpenAI Assistant ID to use
- `SESSION_SECRET` - Session encryption secret
- `ALLOWED_ORIGINS` (optional) - Comma-separated list of allowed origins for CORS (e.g., `https://example.com,https://another-site.com`). Use `*` to allow all origins. If not set, all origins are allowed in development mode.

### How to Configure Assistant
1. Create an Assistant in OpenAI Dashboard: https://platform.openai.com/assistants
2. Configure the assistant with desired instructions and settings
3. Copy the Assistant ID (starts with "asst_")
4. Add it to Replit Secrets as `ASSISTANT_ID`

### Data Model
- **ChatThread**: Links session ID to OpenAI thread ID
- **ChatMessage**: Stores message history with role (user/assistant), content, and timestamp

## Technical Notes
- Uses OpenAI's native streaming with `runs.stream()` method
- Each user gets a unique ID stored in localStorage for thread persistence
- Frontend automatically recreates threads if server restarts (in-memory storage limitation)
- All API errors are surfaced to the user via toast notifications
- Optimistic UI updates are rolled back on errors
- Stream processing uses ReadableStream API for efficient chunk handling

## Embedding Widget on External Sites

The chat widget can be embedded on any external website. There are two methods:

### Method 1: Auto-initialization (Recommended)

Add this code to your website's `<head>` or before the closing `</body>` tag:

```html
<!-- Widget styles -->
<link rel="stylesheet" href="https://your-domain.replit.app/widget.css">

<!-- Widget script with auto-initialization -->
<script 
  src="https://your-domain.replit.app/widget.js" 
  data-api-url="https://your-domain.replit.app"
></script>
```

### Method 2: Manual Initialization

For more control over widget initialization:

```html
<!-- Widget styles -->
<link rel="stylesheet" href="https://your-domain.replit.app/widget.css">

<!-- Widget script -->
<script src="https://your-domain.replit.app/widget.js"></script>

<!-- Manual initialization -->
<script>
  window.initChatWidget({
    apiUrl: 'https://your-domain.replit.app',
    containerId: 'custom-chat-container' // optional
  });
</script>
```

### CORS Configuration

To allow the widget to work on external domains:

1. Go to Replit Secrets
2. Add a new secret: `ALLOWED_ORIGINS`
3. Set value to comma-separated list of allowed domains:
   ```
   https://example.com,https://another-site.com
   ```
4. To allow all domains (not recommended for production):
   ```
   *
   ```

### Building the Widget

The widget must be built before deployment:

```bash
npx vite build --config vite.widget.config.ts
```

This creates:
- `dist/widget/chat-widget.iife.js` - The widget JavaScript bundle
- `dist/widget/style.css` - The widget styles

These files are served at:
- `/widget.js`
- `/widget.css`

### Demo Page

Visit `/embed-demo` on your deployed application to see a live demonstration and get embedding instructions.
