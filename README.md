# Chrome Extension Template

A production-ready Chrome Extension template with React, TypeScript, Tailwind CSS, and Webpack, configured for Manifest V3.

## Quick Start

```bash
npm install
npm run dev    # Watch mode for development
npm run build  # Production build
```

Load the extension in Chrome:
1. Navigate to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist` folder

## Architecture

```
src/
├── background/     # Service worker (central message hub)
├── content/        # Scripts injected into web pages
├── popup/          # React UI (extension icon click)
├── shared/         # Types and utilities shared across contexts
├── assets/         # Icons and static files
└── manifest.json   # Extension configuration
```

### Communication Flow

```
┌─────────────┐     messages     ┌─────────────────────┐     messages     ┌─────────────┐
│   Popup     │ ───────────────► │  Background Service │ ◄─────────────── │   Content   │
│   (React)   │ ◄─────────────── │       Worker        │ ─────────────────►│   Script    │
└─────────────┘                  └─────────────────────┘                  └─────────────┘
                                          │
                                          │ chrome.tabs API
                                          ▼
                                 ┌─────────────────────┐
                                 │    Browser APIs     │
                                 └─────────────────────┘
```

## Design Decisions

### Why Manifest V3?

Manifest V2 is deprecated and new extensions must use V3. Key differences:
- Background pages → Service workers (non-persistent)
- `chrome.browserAction` → `chrome.action`
- Remote code execution is prohibited
- More restrictive Content Security Policy

### Why Webpack over Vite/esbuild?

Chrome extensions have multiple entry points (background, content, popup) that need different handling. Webpack's mature plugin ecosystem (CopyPlugin, HtmlWebpackPlugin) handles this reliably. Vite's dev server model doesn't align well with extension development where you load from disk.

### Why separate directories per context?

Each context (background, content, popup) runs in isolation with different capabilities:
- **Background**: No DOM, full Chrome API access, service worker lifecycle
- **Content**: Page DOM access, isolated JS context, limited Chrome APIs
- **Popup**: Own DOM, full Chrome API access, short-lived

Separating them makes the boundaries explicit and prevents accidental imports of browser APIs in the wrong context.

### Why typed messages?

The `shared/messages.ts` file uses TypeScript discriminated unions. This ensures:
- Exhaustive handling of all message types
- Type-safe payloads and responses
- Compile-time errors when adding new message types without handlers

### Why `return true` in message listeners?

Chrome's message passing closes the channel immediately unless you signal async intent. Returning `true` from `onMessage` keeps the channel open for `sendResponse` to work with async operations.

## Manifest V3 Quirks

### Service Worker Lifecycle

Background service workers are terminated when idle. Never store state in variables:

```typescript
// ❌ Will be lost when worker restarts
let counter = 0;

// ✅ Persists across restarts
await chrome.storage.local.set({ counter: 0 });
```

### Content Script Injection Timing

Content scripts don't automatically inject into already-open tabs. After installing/updating, either:
- Reload the target tabs
- Use `chrome.scripting.executeScript` to inject programmatically

### Source Maps in Service Workers

Source maps have limited support in service workers. The `cheap-module-source-map` devtool works for content scripts and popup, but background debugging may show minified code.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Build with watch mode and source maps |
| `npm run build` | Production build (minified, no source maps) |
| `npm run clean` | Remove the dist folder |

## Customisation

### Adding a New Message Type

1. Add the type to `shared/messages.ts`:

```typescript
export interface MyNewMessage extends BaseMessage {
  type: "MY_NEW_MESSAGE";
  payload: { /* ... */ };
}

export type ExtensionMessage = /* ... */ | MyNewMessage;
```

2. Handle it in `background/index.ts`:

```typescript
case "MY_NEW_MESSAGE": {
  // Handle message
  return { success: true, /* ... */ };
}
```

### Adding Permissions

Update `manifest.json` and reference the [Chrome permissions documentation](https://developer.chrome.com/docs/extensions/mv3/declare_permissions/).

### Targeting Specific Sites

Modify `content_scripts.matches` in `manifest.json`:

```json
"content_scripts": [{
  "matches": ["https://example.com/*"],
  "js": ["content/index.js"]
}]
```
