import { EventEmitter } from 'events';
import { WebSocket } from 'ws';

export interface MCPServer {
  name: string;
  command: string[];
  env?: Record<string, string>;
}

export interface MCPRequest {
  jsonrpc: string;
  id: string | number;
  method: string;
  params?: any;
}

export interface MCPResponse {
  jsonrpc: string;
  id: string | number;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export interface MCPNotification {
  jsonrpc: string;
  method: string;
  params?: any;
}

export class MCPClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private connected = false;
  private requestId = 0;
  private pendingRequests = new Map<string | number, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }>();

  constructor(private serverUrl: string) {
    super();
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.serverUrl);

      this.ws.on('open', () => {
        this.connected = true;
        this.emit('connected');
        resolve();
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(message);
        } catch (error) {
          this.emit('error', new Error(`Invalid JSON received: ${error}`));
        }
      });

      this.ws.on('error', (error) => {
        this.emit('error', error);
        reject(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        this.emit('disconnected');
      });
    });
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.connected = false;
    }
  }

  async request(method: string, params?: any): Promise<any> {
    if (!this.connected || !this.ws) {
      throw new Error('Client is not connected');
    }

    const id = ++this.requestId;
    const request: MCPRequest = {
      jsonrpc: '2.0',
      id,
      method,
      params
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });
      
      this.ws!.send(JSON.stringify(request), (error) => {
        if (error) {
          this.pendingRequests.delete(id);
          reject(error);
        }
      });

      // Set timeout for request
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error(`Request timeout for method: ${method}`));
        }
      }, 10000);
    });
  }

  notify(method: string, params?: any): void {
    if (!this.connected || !this.ws) {
      throw new Error('Client is not connected');
    }

    const notification: MCPNotification = {
      jsonrpc: '2.0',
      method,
      params
    };

    this.ws.send(JSON.stringify(notification));
  }

  private handleMessage(message: MCPResponse | MCPNotification): void {
    // Handle responses
    if ('id' in message) {
      const response = message as MCPResponse;
      const pending = this.pendingRequests.get(response.id);
      
      if (pending) {
        this.pendingRequests.delete(response.id);
        
        if (response.error) {
          pending.reject(new Error(`MCP Error ${response.error.code}: ${response.error.message}`));
        } else {
          pending.resolve(response.result);
        }
      }
    } else {
      // Handle notifications
      const notification = message as MCPNotification;
      this.emit('notification', notification.method, notification.params);
    }
  }

  // Common MCP methods
  async initialize(clientInfo: { name: string; version: string }): Promise<any> {
    return this.request('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {
        roots: {
          listChanged: true
        },
        sampling: {}
      },
      clientInfo
    });
  }

  async listTools(): Promise<any> {
    return this.request('tools/list');
  }

  async callTool(name: string, arguments_: any): Promise<any> {
    return this.request('tools/call', {
      name,
      arguments: arguments_
    });
  }

  async listResources(): Promise<any> {
    return this.request('resources/list');
  }

  async readResource(uri: string): Promise<any> {
    return this.request('resources/read', { uri });
  }

  async listPrompts(): Promise<any> {
    return this.request('prompts/list');
  }

  async getPrompt(name: string, arguments_?: any): Promise<any> {
    return this.request('prompts/get', {
      name,
      arguments: arguments_
    });
  }

  isConnected(): boolean {
    return this.connected;
  }
}

export default MCPClient;
