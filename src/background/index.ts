import type {
  ExtensionMessage,
  MessageResponse,
  PingResponse,
  GetTabInfoResponse,
  ContentLoadedResponse,
} from "../shared/messages";

/**
 * Background Service Worker
 *
 * This runs in an isolated context with no DOM access.
 * It acts as the central message hub between popup, content scripts,
 * and can respond to browser events (tabs, alarms, etc.).
 *
 * Manifest V3 quirk: Service workers are non-persistent.
 * They can be terminated when idle, so avoid storing state in variables.
 * Use chrome.storage for any data that needs to persist.
 */
''
console.log("[Background] Service worker initialising...");

chrome.runtime.onInstalled.addListener((details) => {
  console.log("[Background] Extension installed:", details.reason);
});

/**
 * Central message handler.
 * All messages from popup and content scripts arrive here.
 */
chrome.runtime.onMessage.addListener(
  (
    message: ExtensionMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse) => void
  ): boolean => {
    console.log("[Background] Received message:", message.type, "from:", sender);

    handleMessage(message, sender)
      .then(sendResponse)
      .catch((error) => {
        console.error("[Background] Error handling message:", error);
        sendResponse({ success: false, error: error.message });
      });

    /**
     * Returning true signals that sendResponse will be called asynchronously.
     * Without this, the message channel closes immediately.
     */
    return true;
  }
);

async function handleMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender
): Promise<MessageResponse> {
  switch (message.type) {
    case "PING": {
      const response: PingResponse = {
        success: true,
        message: "Background service worker is listening!",
        timestamp: Date.now(),
      };
      return response;
    }

    case "GET_TAB_INFO": {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      const tab = tabs[0];

      const response: GetTabInfoResponse = {
        success: true,
        url: tab?.url ?? "Unknown",
        title: tab?.title ?? "Unknown",
      };
      return response;
    }

    case "CONTENT_LOADED": {
      console.log(
        "[Background] Content script loaded on:",
        message.payload.url
      );

      const response: ContentLoadedResponse = {
        success: true,
        received: true,
      };
      return response;
    }

    default: {
      const exhaustiveCheck: never = message;
      throw new Error(`Unhandled message type: ${exhaustiveCheck}`);
    }
  }
}

console.log("[Background] Service worker ready and listening for messages.");
