import MCPClient from '../src/mcp-client';

// Mock WebSocket
class MockWebSocket {
  public onopen: ((event: any) => void) | null = null;
  public onmessage: ((event: any) => void) | null = null;
  public onerror: ((event: any) => void) | null = null;
  public onclose: ((event: any) => void) | null = null;
  
  constructor(public url: string) {}
  
  send(data: string) {
    // Mock implementation
  }
  
  close() {
    if (this.onclose) {
      this.onclose({});
    }
  }
  
  on(event: string, handler: Function) {
    if (event === 'open') this.onopen = handler as any;
    if (event === 'message') this.onmessage = handler as any;
    if (event === 'error') this.onerror = handler as any;
    if (event === 'close') this.onclose = handler as any;
  }
}

// Mock the ws module
jest.mock('ws', () => ({
  WebSocket: MockWebSocket
}));

describe('MCPClient', () => {
  let client: MCPClient;
  
  beforeEach(() => {
    client = new MCPClient('ws://localhost:3000');
  });
  
  afterEach(() => {
    if (client.isConnected()) {
      client.disconnect();
    }
  });
  
  describe('constructor', () => {
    it('should create a client instance', () => {
      expect(client).toBeInstanceOf(MCPClient);
      expect(client.isConnected()).toBe(false);
    });
  });
  
  describe('connection', () => {
    it('should indicate not connected initially', () => {
      expect(client.isConnected()).toBe(false);
    });
    
    it('should throw error when making requests while disconnected', async () => {
      await expect(client.request('test')).rejects.toThrow('Client is not connected');
    });
    
    it('should throw error when sending notifications while disconnected', () => {
      expect(() => client.notify('test')).toThrow('Client is not connected');
    });
  });
  
  describe('methods', () => {
    it('should have all expected methods', () => {
      expect(typeof client.connect).toBe('function');
      expect(typeof client.disconnect).toBe('function');
      expect(typeof client.request).toBe('function');
      expect(typeof client.notify).toBe('function');
      expect(typeof client.initialize).toBe('function');
      expect(typeof client.listTools).toBe('function');
      expect(typeof client.callTool).toBe('function');
      expect(typeof client.listResources).toBe('function');
      expect(typeof client.readResource).toBe('function');
      expect(typeof client.listPrompts).toBe('function');
      expect(typeof client.getPrompt).toBe('function');
      expect(typeof client.isConnected).toBe('function');
    });
  });
});
