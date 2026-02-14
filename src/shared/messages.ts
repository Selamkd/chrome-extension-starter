/**
 * Defines all message types that can be sent between extension contexts.
 * Using a discriminated union pattern ensures exhaustive handling.
 */

export type MessageType = "PING" | "GET_TAB_INFO" | "CONTENT_LOADED";

interface BaseMessage {
  type: MessageType;
}

export interface PingMessage extends BaseMessage {
  type: "PING";
}

export interface GetTabInfoMessage extends BaseMessage {
  type: "GET_TAB_INFO";
}

export interface ContentLoadedMessage extends BaseMessage {
  type: "CONTENT_LOADED";
  payload: {
    url: string;
    title: string;
  };
}

export type ExtensionMessage =
  | PingMessage
  | GetTabInfoMessage
  | ContentLoadedMessage;

/**
 * Response types corresponding to each message.
 */
export interface PingResponse {
  success: true;
  message: string;
  timestamp: number;
}

export interface GetTabInfoResponse {
  success: true;
  url: string;
  title: string;
}

export interface ContentLoadedResponse {
  success: true;
  received: boolean;
}

export type MessageResponse =
  | PingResponse
  | GetTabInfoResponse
  | ContentLoadedResponse
  | { success: false; error: string };
