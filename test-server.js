const WebSocket = require('ws');

class TestMCPServer {
  constructor(port = 3000) {
    this.port = port;
    this.wss = null;
    this.clients = new Map();
    this.requestId = 0;
  }

  start() {
    this.wss = new WebSocket.Server({ port: this.port });
    
    this.wss.on('connection', (ws) => {
      console.log('Client connected');
      const clientId = Date.now();
      this.clients.set(clientId, ws);
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch (error) {
          console.error('Invalid JSON received:', error);
          this.sendError(ws, null, -32700, 'Parse error');
        }
      });
      
      ws.on('close', () => {
        console.log('Client disconnected');
        this.clients.delete(clientId);
      });
      
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
    
    console.log(`Test MCP Server running on ws://localhost:${this.port}`);
  }

  handleMessage(ws, message) {
    console.log('Received:', JSON.stringify(message, null, 2));
    
    if (message.method) {
      this.handleRequest(ws, message);
    }
  }

  async handleRequest(ws, request) {
    const { method, params, id } = request;
    
    try {
      let result;
      
      switch (method) {
        case 'initialize':
          result = await this.handleInitialize(params);
          break;
        case 'tools/list':
          result = await this.handleListTools();
          break;
        case 'tools/call':
          result = await this.handleCallTool(params);
          break;
        case 'resources/list':
          result = { resources: [] }; // No resources for this test server
          break;
        case 'prompts/list':
          result = { prompts: [] }; // No prompts for this test server
          break;
        default:
          this.sendError(ws, id, -32601, `Method not found: ${method}`);
          return;
      }
      
      this.sendResponse(ws, id, result);
    } catch (error) {
      console.error('Error handling request:', error);
      this.sendError(ws, id, -32603, error.message);
    }
  }

  async handleInitialize(params) {
    console.log('Initializing with client info:', params?.clientInfo);
    return {
      protocolVersion: '2024-11-05',
      capabilities: {
        tools: {},
        resources: {},
        prompts: {}
      },
      serverInfo: {
        name: 'Test MCP Server',
        version: '1.0.0'
      }
    };
  }

  async handleListTools() {
    return {
      tools: [
        {
          name: 'get_current_time',
          description: 'Get the current time for a specified location',
          inputSchema: {
            type: 'object',
            properties: {
              location: {
                type: 'string',
                description: 'Location to get time for (e.g., "New York", "Tokyo", "London")'
              },
              timezone: {
                type: 'string',
                description: 'Optional timezone (e.g., "America/New_York", "Asia/Tokyo")',
                default: 'UTC'
              }
            },
            required: ['location']
          }
        },
        {
          name: 'get_current_weather',
          description: 'Get the current weather for a specified location',
          inputSchema: {
            type: 'object',
            properties: {
              location: {
                type: 'string',
                description: 'Location to get weather for (e.g., "New York", "Tokyo", "London")'
              },
              units: {
                type: 'string',
                description: 'Temperature units',
                enum: ['celsius', 'fahrenheit'],
                default: 'celsius'
              }
            },
            required: ['location']
          }
        }
      ]
    };
  }

  async handleCallTool(params) {
    const { name, arguments: args } = params;
    
    switch (name) {
      case 'get_current_time':
        return await this.getCurrentTime(args);
      case 'get_current_weather':
        return await this.getCurrentWeather(args);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async getCurrentTime(args) {
    const { location, timezone = 'UTC' } = args || {};
    
    if (!location) {
      throw new Error('Location parameter is required');
    }
    
    // Simulate some processing time
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Get current time
    const now = new Date();
    
    // Mock timezone mapping (in reality you'd use a proper timezone library)
    const timezoneOffsets = {
      'UTC': 0,
      'America/New_York': -5,
      'America/Los_Angeles': -8,
      'Europe/London': 0,
      'Europe/Paris': 1,
      'Asia/Tokyo': 9,
      'Asia/Shanghai': 8,
      'Australia/Sydney': 11
    };
    
    // Try to determine timezone from location if not provided
    let actualTimezone = timezone;
    if (timezone === 'UTC') {
      const locationLower = location.toLowerCase();
      if (locationLower.includes('new york') || locationLower.includes('nyc')) {
        actualTimezone = 'America/New_York';
      } else if (locationLower.includes('los angeles') || locationLower.includes('la')) {
        actualTimezone = 'America/Los_Angeles';
      } else if (locationLower.includes('london')) {
        actualTimezone = 'Europe/London';
      } else if (locationLower.includes('paris')) {
        actualTimezone = 'Europe/Paris';
      } else if (locationLower.includes('tokyo')) {
        actualTimezone = 'Asia/Tokyo';
      } else if (locationLower.includes('shanghai') || locationLower.includes('beijing')) {
        actualTimezone = 'Asia/Shanghai';
      } else if (locationLower.includes('sydney')) {
        actualTimezone = 'Australia/Sydney';
      }
    }
    
    const offset = timezoneOffsets[actualTimezone] || 0;
    const localTime = new Date(now.getTime() + (offset * 60 * 60 * 1000));
    
    return {
      content: [
        {
          type: 'text',
          text: `Current time in ${location}:\n` +
                `Date: ${localTime.toDateString()}\n` +
                `Time: ${localTime.toTimeString()}\n` +
                `Timezone: ${actualTimezone} (UTC${offset >= 0 ? '+' : ''}${offset})\n` +
                `ISO: ${localTime.toISOString()}`
        }
      ]
    };
  }

  async getCurrentWeather(args) {
    const { location, units = 'celsius' } = args || {};
    
    if (!location) {
      throw new Error('Location parameter is required');
    }
    
    // Simulate some processing time
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Mock weather data (in reality you'd call a weather API)
    const weatherConditions = ['sunny', 'cloudy', 'rainy', 'partly cloudy', 'overcast'];
    const condition = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    
    // Generate mock temperature (in celsius)
    const baseTempC = Math.floor(Math.random() * 35) - 5; // -5 to 30°C
    const tempC = baseTempC;
    const tempF = Math.round((tempC * 9/5) + 32);
    
    const humidity = Math.floor(Math.random() * 60) + 30; // 30-90%
    const windSpeed = Math.floor(Math.random() * 20) + 5; // 5-25 km/h
    
    const displayTemp = units === 'fahrenheit' ? `${tempF}°F` : `${tempC}°C`;
    const altTemp = units === 'fahrenheit' ? `${tempC}°C` : `${tempF}°F`;
    
    return {
      content: [
        {
          type: 'text',
          text: `Current weather in ${location}:\n` +
                `Temperature: ${displayTemp} (${altTemp})\n` +
                `Condition: ${condition}\n` +
                `Humidity: ${humidity}%\n` +
                `Wind Speed: ${windSpeed} km/h\n` +
                `Last Updated: ${new Date().toLocaleString()}`
        }
      ]
    };
  }

  sendResponse(ws, id, result) {
    const response = {
      jsonrpc: '2.0',
      id,
      result
    };
    
    console.log('Sending response:', JSON.stringify(response, null, 2));
    ws.send(JSON.stringify(response));
  }

  sendError(ws, id, code, message, data = null) {
    const error = {
      jsonrpc: '2.0',
      id,
      error: {
        code,
        message,
        ...(data && { data })
      }
    };
    
    console.log('Sending error:', JSON.stringify(error, null, 2));
    ws.send(JSON.stringify(error));
  }

  stop() {
    if (this.wss) {
      this.wss.close();
      console.log('Server stopped');
    }
  }
}

// Start the server
const server = new TestMCPServer(3001);
server.start();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down server...');
  server.stop();
  process.exit(0);
});
