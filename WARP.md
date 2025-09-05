# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a TypeScript client library for the **Model Context Protocol (MCP)** - a standardized protocol for AI assistants to connect to external data sources and tools. The library provides a WebSocket-based client that implements the full MCP specification using JSON-RPC 2.0.

## Core Architecture

### Main Components

- **MCPClient**: The primary client class that extends EventEmitter
  - Manages WebSocket connections to MCP servers
  - Implements JSON-RPC 2.0 request/response pattern with timeout handling
  - Provides methods for MCP protocol operations (tools, resources, prompts)
  - Handles bidirectional communication (requests and notifications)

### Key Interfaces

- **MCPRequest/MCPResponse**: JSON-RPC 2.0 message structures
- **MCPNotification**: Server-to-client notifications
- **MCPServer**: Server configuration interface

### Protocol Implementation

The client implements MCP protocol version 2024-11-05 with these capabilities:
- **Tools**: Execute functions provided by MCP servers (`tools/list`, `tools/call`)
- **Resources**: Access data exposed by servers (`resources/list`, `resources/read`)
- **Prompts**: Use templated prompts with parameters (`prompts/list`, `prompts/get`)
- **Bidirectional Communication**: Handle server notifications and client requests
- **Capability Negotiation**: Automatic discovery during initialization

## Development Commands

### Building and Development
```bash
npm run build          # Compile TypeScript to JavaScript
npm run dev            # Watch mode - rebuild on changes
npm run clean          # Remove dist directory
```

### Testing
```bash
npm test               # Run all tests with Jest
npm run test:watch     # Run tests in watch mode
```

### Running Examples
```bash
npm run example        # Run example client with ts-node
npm start              # Run compiled example from dist/
```

### Code Quality
```bash
npm run lint           # Lint source code with ESLint
npm run lint:fix       # Auto-fix linting issues
```

### Testing Individual Components

To test specific functionality:
```bash
# Test a specific file
npx jest tests/mcp-client.test.ts

# Test with coverage
npx jest --coverage

# Run tests matching a pattern
npx jest --testNamePattern="connection"
```

## Key Development Patterns

### WebSocket Connection Management
The client uses a promise-based approach for connection handling with proper event cleanup. The connection state is managed through EventEmitter patterns.

### Request/Response Correlation
Uses incremental request IDs with a Map-based pending request tracker. Each request has a 10-second timeout to prevent hanging operations.

### Error Handling Strategy
- Connection errors are propagated through EventEmitter events
- JSON-RPC errors are converted to JavaScript Error objects
- Network timeouts are handled with automatic cleanup

### Event-Driven Architecture
The client emits these key events:
- `connected` - WebSocket connection established
- `disconnected` - Connection closed
- `error` - Any error occurred
- `notification` - Server sent a notification

## Testing Approach

Tests use Jest with ts-jest preset and mock the WebSocket dependency. The test structure focuses on:
- Connection state management
- Method availability verification
- Error scenarios for disconnected states

## Library Distribution

The library is configured for npm publishing with:
- CommonJS output (ES2020 target)
- TypeScript declarations included
- Source maps for debugging
- Only `dist/`, `README.md`, and `LICENSE` files published

## Protocol Compliance

This implementation follows the [Model Context Protocol Specification](https://spec.modelcontextprotocol.io/) and maintains compatibility with MCP servers by:
- Strict adherence to JSON-RPC 2.0 format
- Proper capability negotiation during initialization
- Standard method naming conventions for MCP operations
