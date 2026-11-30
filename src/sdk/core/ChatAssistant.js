
import { createConfig } from './Config.js';

import { createChatLauncher } from '../../widget/components/ChatLauncher.js';
import { createChatWindow } from '../../widget/components/ChatWindow.js';
import { ApiAdapter } from '../adapters/ApiAdapter.js';
import { SocketAdapter } from '../adapters/SocketAdapter.js';

class ChatAssistantSDK {
  constructor() {
    this.config = null;
    this.root = null;
    this.launcher = null;
    this.chat = null;
    this.initialized = false;
    this.api = null;
    this.socket = null;
    this.messageListener = null;
    this.authToken = null;
  }

  init(config = {}) {
    if (this.initialized) {
      return this.update(config);
    }

    this.config = createConfig(config);

    this.root = document.createElement('div');
    this.root.id = 'chatassistant-root';
    this.api = new ApiAdapter(this.config.api);
    this.socket = new SocketAdapter(this.config.socket);

    document.body.appendChild(this.root);

    this.launcher = createChatLauncher(() => this.open());

    this.chat = createChatWindow((message) => {
      if (!this.config.api.baseUrl) {
        console.warn(
          'ChatAssistant: API is not configured yet.'
        );
        return;
      }

      this.sendMessage({ message }).catch((error) => {
        console.error('Message sending failed:', error);
      });
    });

    this.chat.element.hidden = true;

    this.root.append(
      this.launcher,
      this.chat.element
    );

    this.chat.element
      .querySelector('#chatassistant-close')
      .addEventListener('click', () => this.close());

    document.getElementById('open-chat')
      ?.addEventListener('click', () => this.open());

    this.initialized = true;

    this.applyConfig();

    console.log('ChatAssistant initialized successfully');

    return this;
  }

  getToken() {
    return this.authToken;
  }

  async signupAffiliate(payload = {}) {
    if (!this.api) {
      throw new Error('ChatAssistant is not initialized');
    }

    const response = await this.api.signupAffiliate(payload);

    const token = response?.data?.data?.access_token?.token;

    if (!token) {
      throw new Error(
        'ChatAssistant: Access token not found in signup response'
      );
    }

    this.authToken = token;

    console.log('ChatAssistant: Authentication successful');

    return this.loadMessages();
  }

  connectSocket(identifier, callback) {
    if (!this.socket) {
      throw new Error('ChatAssistant is not initialized');
    }

    const socket = this.socket.connect(identifier);

    const eventName = this.config.socket.events.receiveMessage;

    if (callback && eventName) {
      socket.on(eventName, callback);
    }

    return socket;
  }

  open() {
    if (!this.initialized) return;

    this.chat.element.hidden = false;
    this.launcher.hidden = true;

    this.chat.focus();
  }

  close() {
    if (!this.initialized) return;

    this.chat.element.hidden = true;
    this.launcher.hidden = false;
  }

  toggle() {
    if (!this.initialized) return;

    if (this.chat.element.hidden) {
      this.open();
    } else {
      this.close();
    }
  }

  update(newConfig = {}) {
    if (!this.initialized) {
      return this.init(newConfig);
    }

    this.config = createConfig({
      ...this.config,
      ...newConfig,

      api: {
        ...this.config.api,
        ...newConfig.api,
      },

      socket: {
        ...this.config.socket,
        ...newConfig.socket,
      },

      chat: {
        ...this.config.chat,
        ...newConfig.chat,
      },
    });

    this.api.configure(this.config.api);
    this.socket.configure(this.config.socket);

    this.applyConfig();

    console.log('ChatAssistant configuration updated');
    console.log('API Base URL:', this.config.api.baseUrl);

    return this;
  }

  setUser(user) {
    if (!this.initialized) return;

    this.config.user = user;

    return this;
  }

  setData(data) {
    if (!this.initialized) return;

    this.config.data = {
      ...this.config.data,
      ...data,
    };

    return this;
  }

  applyConfig() {
    const { position, theme, title, subtitle, logo } = this.config;

    const launcher = this.launcher;
    const chatWindow = this.chat.element;

    const isLeft = position.endsWith('left');
    const isTop = position.startsWith('top');

    const applyPosition = (element, offset) => {
      element.style.top = isTop ? `${offset}px` : 'auto';
      element.style.bottom = isTop ? 'auto' : `${offset}px`;

      element.style.left = isLeft ? `${offset}px` : 'auto';
      element.style.right = isLeft ? 'auto' : `${offset}px`;

      element.style[isLeft ? 'left' : 'right'] = `${offset}px`;

      element.style[isTop ? 'top' : 'bottom'] = `${offset}px`;
    };

    applyPosition(launcher, 24);
    applyPosition(chatWindow, 96);

    launcher.style.backgroundColor = theme.primaryColor;

    const header = chatWindow.querySelector(
      '#chatassistant-close'
    )?.parentElement;

    if (header) {
      header.style.backgroundColor = theme.primaryColor;
    }

    const titleElement = chatWindow.querySelector(
      '.font-semibold.text-base'
    );

    if (titleElement) {
      titleElement.textContent = title;
    }

    const subtitleElement = chatWindow.querySelector(
      '.text-xs.text-blue-100'
    );

    if (subtitleElement) {
      subtitleElement.textContent = subtitle;
    }

    const logoContainer = chatWindow.querySelector(
      '.w-11.h-11'
    );

    if (logoContainer && logo) {
      const image = document.createElement('img');

      image.src = logo;
      image.alt = `${title} logo`;
      image.className = 'w-full h-full rounded-full object-cover';

      logoContainer.replaceChildren(image);
    }
  }

  destroy() {
    if (!this.initialized) return;

    if (this.messageListener) {
      this.socket?.off(
        this.config.socket.events.receiveMessage,
        this.messageListener
      );

      this.messageListener = null;
    }

    this.socket?.disconnect();

    this.root?.remove();

    this.root = null;
    this.launcher = null;
    this.chat = null;
    this.config = null;
    this.initialized = false;
    this.api = null;
    this.socket = null;
    this.authToken = null;

    console.log('ChatAssistant destroyed');
  }

  async getConversations(params = {}) {
    if (!this.api) {
      throw new Error('ChatAssistant is not initialized');
    }

    return this.api.getConversations(params);
  }

  async getMessages(conversationId, params = {}) {
    if (!this.api) {
      throw new Error('ChatAssistant is not initialized');
    }

    return this.api.getMessages(conversationId, params);
  }

  async sendMessage(payload = {}) {
    if (!this.api) {
      throw new Error('ChatAssistant is not initialized');
    }

    return this.api.sendMessage({
      ...payload,
      user: this.config.user,
      data: this.config.data,
    });
  }


  async loadMessages(params = {}) {
    if (!this.api || !this.socket) {
      throw new Error('ChatAssistant is not initialized');
    }

    const type = this.config.chat?.type || 'affiliate';

    // 1. Load message history
    const response = await this.api.getChatMessages({
      type,
      ...params,
    });

    const data = response?.data?.data;

    if (!data) {
      throw new Error('Invalid chat messages API response');
    }

    const history = data.messages || [];

    // 2. Render message history
    history.forEach((message) => {
      this.chat.addMessage({
        message: message.message,
        sender: message.is_received ? 'bot' : 'visitor',
      });
    });

    // 3. Get socket identifier
    const identifier = data.socket_identifier;

    if (!identifier) {
      throw new Error('Socket identifier not found in API response');
    }

    // 4. Connect Socket.IO
    this.socket.connect(identifier);

    // 5. Listen for incoming events
    this.listenForMessages();

    return history;
  }

  listenForMessages() {
    const eventName = this.config.socket.events.receiveMessage;

    if (!eventName || !this.socket?.socket) {
      return;
    }

    if (this.messageListener) {
      this.socket.off(eventName, this.messageListener);
    }

    this.messageListener = (event) => {
      if (!event || event.branch_id) return;

      if (event.kind === 'writing') {
        this.chat.setTyping(true);
        return;
      }

      if (event.kind === 'stopped') {
        this.chat.setTyping(false);
        return;
      }

      if (event.kind === 'message' && !event.from_client) {
        this.chat.setTyping(false);

        this.chat.addMessage({
          message: event.message,
          sender: 'bot',
        });
      }
    };

    this.socket.on(eventName, this.messageListener);
  }

}

const ChatAssistant = new ChatAssistantSDK();

export default ChatAssistant;
