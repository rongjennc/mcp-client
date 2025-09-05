# MCP Client

A TypeScript client library for the Model Context Protocol (MCP). This library provides an easy-to-use interface for connecting to and interacting with MCP servers.

## Features

- **WebSocket Transport**: Connect to MCP servers via WebSocket
- **Full MCP Protocol Support**: Implements the complete MCP specification
- **TypeScript**: Full type safety and IntelliSense support
- **Event-Driven**: Built on EventEmitter for reactive programming
- **Promise-Based**: Modern async/await API
- **Comprehensive Methods**: Support for tools, resources, prompts, and more

## Installation

```bash
npm install mcp-client
```

## Quick Start

```typescript
import MCPClient from 'mcp-client';

const client = new MCPClient('ws://localhost:3000');

// Set up event listeners
client.on('connected', () => {
  console.log('Connected to MCP server');
});

client.on('error', (error) => {
  console.error('MCP Client Error:', error.message);
});

async function main() {
  try {
    // Connect to the server
    await client.connect();

    // Initialize the connection
    await client.initialize({
      name: 'My MCP Client',
      version: '1.0.0'
    });

    // List available tools
    const tools = await client.listTools();
    console.log('Available tools:', tools);

    // Call a tool
    if (tools.tools.length > 0) {
      const result = await client.callTool(tools.tools[0].name, {
        // tool arguments
      });
      console.log('Tool result:', result);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.disconnect();
  }
}

main();
```

## API Reference

### Constructor

```typescript
new MCPClient(serverUrl: string)
```

Creates a new MCP client instance.

- `serverUrl`: The WebSocket URL of the MCP server

### Connection Methods

#### `connect(): Promise<void>`

Establishes a WebSocket connection to the MCP server.

#### `disconnect(): Promise<void>`

Closes the connection to the MCP server.

#### `isConnected(): boolean`

Returns whether the client is currently connected.

### Core MCP Methods

#### `initialize(clientInfo: { name: string; version: string }): Promise<any>`

Initializes the MCP connection with client information.

#### `request(method: string, params?: any): Promise<any>`

Sends a JSON-RPC request to the server.

#### `notify(method: string, params?: any): void`

Sends a JSON-RPC notification to the server.

### Tool Methods

#### `listTools(): Promise<any>`

Lists all available tools on the server.

#### `callTool(name: string, arguments: any): Promise<any>`

Calls a specific tool with the provided arguments.

### Resource Methods

#### `listResources(): Promise<any>`

Lists all available resources on the server.

#### `readResource(uri: string): Promise<any>`

Reads the content of a specific resource.

### Prompt Methods

#### `listPrompts(): Promise<any>`

Lists all available prompts on the server.

#### `getPrompt(name: string, arguments?: any): Promise<any>`

Gets a specific prompt with optional arguments.

## Events

The MCP client extends EventEmitter and emits the following events:

- `connected`: Emitted when the WebSocket connection is established
- `disconnected`: Emitted when the WebSocket connection is closed
- `error`: Emitted when an error occurs
- `notification`: Emitted when a notification is received from the server

```typescript
client.on('notification', (method, params) => {
  console.log(`Received notification: ${method}`, params);
});
```

## Error Handling

The client provides comprehensive error handling:

```typescript
try {
  await client.connect();
} catch (error) {
  if (error.message.includes('ECONNREFUSED')) {
    console.error('Cannot connect to MCP server. Is it running?');
  } else {
    console.error('Connection error:', error.message);
  }
}
```

## Development

### Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd mcp-client

# Install dependencies
npm install

# Build the project
npm run build
```

### Scripts

- `npm run build`: Compile TypeScript to JavaScript
- `npm run dev`: Watch for changes and rebuild
- `npm run example`: Run the example client
- `npm test`: Run tests
- `npm run lint`: Lint the code

### Testing

```bash
npm test
```

## Protocol Support

This client implements the Model Context Protocol specification, supporting:

- **JSON-RPC 2.0**: All communication follows the JSON-RPC standard
- **Bidirectional Communication**: Support for both requests and notifications
- **Tool Calling**: Execute tools provided by MCP servers
- **Resource Access**: Read resources exposed by servers
- **Prompt Templates**: Use prompt templates with parameters
- **Capability Negotiation**: Automatic capability discovery and negotiation

## Examples

See the `src/example.ts` file for a comprehensive example of how to use the client.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License. See LICENSE file for details.

## Related

- [Model Context Protocol Specification](https://spec.modelcontextprotocol.io/)
- [MCP Servers](https://github.com/modelcontextprotocol/servers)
