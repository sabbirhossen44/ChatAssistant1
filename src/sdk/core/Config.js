
const defaults = {
  title: 'Customer Support',
  subtitle: 'Online · Ready to help',
  logo: null,

  position: 'bottom-right',

  theme: {
    primaryColor: '#2563eb',
    textColor: '#ffffff',
  },


  api: {
    baseUrl: '',
    timeout: 15000,
    credentials: 'omit',
    methods: {
      sendMessage: 'POST',
    },
    endpoints: {
      conversations: '/v1/chat-app/conversations',
      messages: '/v1/chat-app/messages',
      sendMessage: '/v1/chat-app/messages',
    },
    headers: {},
  },


  socket: {
    url: 'https://helpdesktest.socket.csndev.com/',

    options: {
      reconnection: true,
      reconnectionAttempts: Infinity,
    },

    events: {
      receiveMessage: 'clientMessageReceived',
    },
  },

  user: null,
  data: {},
};

const validPositions = [
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
];

function mergeConfig(defaultConfig, newConfig) {
  const result = { ...defaultConfig };

  for (const key of Object.keys(newConfig)) {
    const value = newConfig[key];

    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      result[key] = mergeConfig(
        defaultConfig[key] || {},
        value
      );
    } else {
      result[key] = value;
    }
  }

  return result;
}

export function createConfig(config = {}) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('ChatAssistant configuration must be an object');
  }

  const result = mergeConfig(defaults, config);

  if (!validPositions.includes(result.position)) {
    throw new Error(`Invalid widget position: ${result.position}`);
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(result.theme.primaryColor)) {
    throw new Error('Invalid primaryColor. Use HEX color format.');
  }

  return result;
}
