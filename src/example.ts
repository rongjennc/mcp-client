import MCPClient from './mcp-client';

async function main() {
  // Create a new MCP client instance
  const client = new MCPClient('ws://localhost:3000');

  // Set up event listeners
  client.on('connected', () => {
    console.log('Connected to MCP server');
  });

  client.on('disconnected', () => {
    console.log('Disconnected from MCP server');
  });

  client.on('error', (error) => {
    console.error('MCP Client Error:', error.message);
  });

  client.on('notification', (method, params) => {
    console.log(`Received notification: ${method}`, params);
  });

  try {
    // Connect to the server
    await client.connect();

    // Initialize the connection
    const initResult = await client.initialize({
      name: 'Example MCP Client',
      version: '1.0.0'
    });
    console.log('Initialization result:', initResult);

    // List available tools
    const tools = await client.listTools();
    console.log('Available tools:', tools);

    // List available resources
    const resources = await client.listResources();
    console.log('Available resources:', resources);

    // List available prompts
    const prompts = await client.listPrompts();
    console.log('Available prompts:', prompts);

    // Example: Call a tool (if available)
    if (tools.tools && tools.tools.length > 0) {
      const firstTool = tools.tools[0];
      console.log(`Calling tool: ${firstTool.name}`);
      
      try {
        const result = await client.callTool(firstTool.name, {});
        console.log('Tool result:', result);
      } catch (error) {
        console.error('Error calling tool:', error);
      }
    }

    // Example: Read a resource (if available)
    if (resources.resources && resources.resources.length > 0) {
      const firstResource = resources.resources[0];
      console.log(`Reading resource: ${firstResource.uri}`);
      
      try {
        const result = await client.readResource(firstResource.uri);
        console.log('Resource content:', result);
      } catch (error) {
        console.error('Error reading resource:', error);
      }
    }

    // Example: Get a prompt (if available)
    if (prompts.prompts && prompts.prompts.length > 0) {
      const firstPrompt = prompts.prompts[0];
      console.log(`Getting prompt: ${firstPrompt.name}`);
      
      try {
        const result = await client.getPrompt(firstPrompt.name);
        console.log('Prompt result:', result);
      } catch (error) {
        console.error('Error getting prompt:', error);
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    // Clean up
    await client.disconnect();
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}
