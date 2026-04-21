# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is UIGen

AI-powered React component generator. Users describe components in a chat, Claude generates code into a virtual file system, and a live preview renders the result in an iframe. Works without an API key using a mock provider that returns static components.

## Commands

- `npm run setup` — install deps, generate Prisma client, run migrations (first-time setup)
- `npm run dev` — start dev server with Turbopack (requires `--require ./node-compat.cjs`)
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run test` — vitest (watch mode by default)
- `npx vitest run` — run tests once
- `npx vitest run src/path/to/file.test.ts` — run a single test file
- `npm run db:reset` — reset SQLite database

## Architecture

### Data flow: Chat → AI → Virtual FS → Preview

1. **ChatContext** (`src/lib/contexts/chat-context.tsx`) wraps `useChat` from `@ai-sdk/react`, sending messages to `/api/chat` along with the serialized virtual file system state.
2. **API route** (`src/app/api/chat/route.ts`) uses Vercel AI SDK's `streamText` with two tools: `str_replace_editor` and `file_manager`. The AI creates/edits files in a server-side `VirtualFileSystem` instance. On completion, project state is persisted to the DB for authenticated users.
3. **FileSystemContext** (`src/lib/contexts/file-system-context.tsx`) mirrors tool calls on the client side via `onToolCall`, keeping the client VFS in sync with what the AI did server-side.
4. **PreviewFrame** (`src/components/preview/PreviewFrame.tsx`) reads all files from the VFS, transforms JSX/TSX to JS via `@babel/standalone`, creates blob URLs and an import map, then renders the result in a sandboxed iframe. Third-party imports resolve via `esm.sh`.

### Virtual File System (`src/lib/file-system.ts`)

In-memory tree structure (`VirtualFileSystem` class) — no files are written to disk. Supports create, read, update, delete, rename, serialize/deserialize. Used both server-side (in the API route) and client-side (in React context). The `str_replace_editor` tool exposes view, create, str_replace, and insert commands against this VFS.

### AI Tools

- **str_replace_editor** (`src/lib/tools/str-replace.ts`) — view, create, str_replace, insert operations on virtual files
- **file_manager** (`src/lib/tools/file-manager.ts`) — rename and delete operations

### Provider / Mock system (`src/lib/provider.ts`)

If `ANTHROPIC_API_KEY` is not set, a `MockLanguageModel` is used that returns canned counter/form/card components. The real provider uses `claude-haiku-4-5`.

### Auth

JWT-based auth using `jose`, stored in httpOnly cookies. Session verification happens in middleware (`src/middleware.ts`). Anonymous users can use the app but projects aren't persisted.

### Database

SQLite via Prisma. Two models: `User` and `Project`. Project stores messages and VFS data as JSON strings. Prisma client output is in `src/generated/prisma`. The database schema is defined in `prisma/schema.prisma` — reference it anytime you need to understand the structure of data stored in the database.

### Routing

Next.js App Router. `/` redirects authenticated users to their latest project or creates one. `/[projectId]` is the main workspace. Anonymous users see the workspace without persistence.

## Key conventions

- Use comments sparingly. Only comment complex, non-obvious code.
- Path alias: `@/*` maps to `./src/*`
- Tests use vitest + jsdom + React Testing Library, colocated in `__tests__` directories
- UI components in `src/components/ui/` are shadcn/ui (Radix + Tailwind)
- Tailwind CSS v4
- The generation prompt (`src/lib/prompts/generation.tsx`) instructs the AI to always create a root `/App.jsx` and use `@/` import aliases in generated code
