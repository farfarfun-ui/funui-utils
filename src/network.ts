/**
 * 异步复制到剪贴板：优先使用 Clipboard API，在非 HTTPS/权限受限或弹窗焦点陷阱中自动回退到 textarea + execCommand
 */
export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback to execCommand below
    }
  }

  if (typeof document === "undefined") {
    throw new Error("复制失败");
  }

  const focused = document.activeElement as HTMLElement | null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
  const container = focused?.closest('[role="dialog"]') ?? document.body;
  container.appendChild(textarea);
  try {
    textarea.select();
    if (!document.execCommand("copy")) {
      throw new Error("复制失败");
    }
  } finally {
    textarea.remove();
    focused?.focus({ preventScroll: true });
  }
}

/**
 * 解析 HTTP Content-Disposition 响应头中的文件名（优先 RFC 5987 filename*=UTF-8''...，兼容普通 filename=...）
 */
export function parseContentDispositionFilename(
  disposition?: string | null
): string | null {
  if (!disposition) return null;

  const utf8Matches = /filename\*=?UTF-8''([^;]+)/i.exec(disposition);
  if (utf8Matches?.[1]) {
    try {
      return decodeURIComponent(utf8Matches[1].trim());
    } catch {
      // Fall through to standard filename extraction
    }
  }

  const normalMatches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i.exec(
    disposition
  );
  if (normalMatches?.[1]) {
    const cleaned = normalMatches[1].trim().replace(/^['"]|['"]$/g, "");
    try {
      return decodeURIComponent(cleaned);
    } catch {
      return cleaned;
    }
  }

  return null;
}

export interface WebSocketReconnectOptions {
  reconnectMaxCount?: number;
  delay?: number;
}

export interface WebSocketHeartbeatOptions {
  message?: string;
  interval?: number;
}

export interface WebSocketClientOptions {
  autoReconnect?: boolean | WebSocketReconnectOptions;
  heartbeat?: boolean | WebSocketHeartbeatOptions;
  query?: Record<string, string | number | boolean | undefined | null>;
  openCallback?: (socket: WebSocket) => void;
  closeCallback?: (socket: WebSocket) => void;
  errorCallback?: (socket: WebSocket) => void;
  beforeReconnect?: () => Promise<void> | void;
  autoConnect?: boolean;
}

/**
 * 通用 WebSocket 客户端：支持 URL 查询参数拼接、心跳保活、断线自动重连与可选重连前钩子
 */
export class WebSocketClient {
  url: string;
  socketOpen = false;
  socket: WebSocket | null = null;
  reconnectCount = 0;
  private delayTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private readonly autoReconnect: boolean | WebSocketReconnectOptions;
  private readonly heartbeat: boolean | WebSocketHeartbeatOptions;
  private readonly openCallback?: (socket: WebSocket) => void;
  private readonly closeCallback?: (socket: WebSocket) => void;
  private readonly errorCallback?: (socket: WebSocket) => void;
  private readonly beforeReconnect?: () => Promise<void> | void;
  private messageHandler: ((data: any) => void) | null = null;

  constructor(url: string, options: WebSocketClientOptions = {}) {
    const {
      autoReconnect = true,
      query = {},
      heartbeat = true,
      openCallback,
      closeCallback,
      errorCallback,
      beforeReconnect,
      autoConnect = true
    } = options;

    this.autoReconnect = autoReconnect;
    this.heartbeat = heartbeat;
    this.openCallback = openCallback;
    this.closeCallback = closeCallback;
    this.errorCallback = errorCallback;
    this.beforeReconnect = beforeReconnect;

    const search = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null) search.append(k, String(v));
    });
    const qs = search.toString();
    this.url = qs ? `${url}${url.includes("?") ? "&" : "?"}${qs}` : url;

    if (autoConnect) {
      this.connect();
    }
  }

  connect(): void {
    this.close();
    this.socket = new WebSocket(this.url);
    this.socketOpen = true;
    this.bindLifecycle();
    if (this.messageHandler) {
      this.bindMessage(this.messageHandler);
    }
  }

  private bindLifecycle(): void {
    if (!this.socket) return;
    const sock = this.socket;
    sock.onopen = () => {
      this.reconnectCount = 0;
      this.openCallback?.(sock);
      if (this.heartbeat) {
        this.startHeartbeat();
      }
    };
    sock.onerror = () => {
      this.errorCallback?.(sock);
    };
    sock.onclose = () => {
      this.closeCallback?.(sock);
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      if (!this.socketOpen || !this.autoReconnect) return;
      const delayMs =
        typeof this.autoReconnect === "object"
          ? (this.autoReconnect.delay ?? 3000)
          : 3000;
      this.delayTimer = setTimeout(async () => {
        try {
          await this.beforeReconnect?.();
        } catch {
          // Allow reconnect attempt even if pre-hook fails
        }
        this.reconnectHandle();
      }, delayMs);
    };
  }

  startHeartbeat(): void {
    const msg =
      typeof this.heartbeat === "object" && this.heartbeat.message
        ? this.heartbeat.message
        : JSON.stringify({ action: "ping" });
    const intervalMs =
      typeof this.heartbeat === "object" && this.heartbeat.interval
        ? this.heartbeat.interval
        : 10000;
    this.send(msg);
    this.heartbeatTimer = setInterval(() => {
      this.send(msg);
    }, intervalMs);
  }

  reconnectHandle(): void {
    if (!this.socketOpen) return;
    this.socketOpen = false;
    const maxCount =
      typeof this.autoReconnect === "object"
        ? (this.autoReconnect.reconnectMaxCount ?? 1000)
        : 1000;
    if (this.autoReconnect && this.reconnectCount < maxCount) {
      this.reconnectCount++;
      this.connect();
    }
  }

  close(): void {
    this.socketOpen = false;
    if (this.delayTimer) {
      clearTimeout(this.delayTimer);
      this.delayTimer = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.socket) {
      this.socket.onclose = null;
      this.socket.onerror = null;
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.close();
      this.socket = null;
    }
  }

  onMessage(callback: (...data: any[]) => any): void {
    this.messageHandler = callback;
    this.bindMessage(callback);
  }

  private bindMessage(callback: (...data: any[]) => any): void {
    if (!this.socket) return;
    this.socket.onmessage = event => {
      try {
        callback(JSON.parse(event.data));
      } catch {
        callback(event);
      }
    };
  }

  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    if (!this.socket) return;
    const retryMs =
      typeof this.autoReconnect === "object"
        ? (this.autoReconnect.delay ?? 3000)
        : 3000;
    if (this.socket.readyState === this.socket.OPEN) {
      this.socket.send(data);
    } else if (this.socket.readyState === this.socket.CONNECTING) {
      this.delayTimer = setTimeout(() => {
        this.socket?.send(data);
      }, retryMs);
    } else {
      this.connect();
      this.delayTimer = setTimeout(() => {
        this.socket?.send(data);
      }, retryMs);
    }
  }
}
