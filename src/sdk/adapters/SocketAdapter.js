
import { io } from 'socket.io-client';

export class SocketAdapter {
    constructor(config = {}) {
        this.config = {};
        this.socket = null;

        this.configure(config);
    }

    configure(config = {}) {
        this.config = {
            ...this.config,
            ...config,

            options: {
                ...this.config.options,
                ...config.options,
            },

            events: {
                ...this.config.events,
                ...config.events,
            },
        };

        return this;
    }

    connect(identifier) {
        if (!identifier) {
            throw new Error(
                'ChatAssistant: Socket identifier is required'
            );
        }

        if (!this.config.url) {
            throw new Error(
                'ChatAssistant: Socket URL is required'
            );
        }

        if (
            this.socket?.connected &&
            this.socket.io.opts.query?.user_id === identifier
        ) {
            return this.socket;
        }

        this.disconnect();

        this.socket = io(this.config.url, {
            ...this.config.options,

            query: {
                ...this.config.options?.query,
                user_id: identifier,
            },

            reconnection: true,
            reconnectionAttempts: Infinity,
        });

        this.socket.on('connect', () => {
            console.log('ChatAssistant: Socket connected');
        });

        this.socket.on('disconnect', (reason) => {
            console.log(
                'ChatAssistant: Socket disconnected',
                reason
            );
        });

        this.socket.on('connect_error', (error) => {
            console.error(
                'ChatAssistant: Socket connection error',
                error
            );
        });

        return this.socket;
    }

    on(eventName, callback) {
        if (!this.socket) {
            throw new Error(
                'ChatAssistant: Socket is not connected'
            );
        }

        this.socket.on(eventName, callback);

        return this;
    }

    off(eventName, callback) {
        this.socket?.off(eventName, callback);

        return this;
    }

    disconnect() {
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
        }
    }

    isConnected() {
        return Boolean(this.socket?.connected);
    }
}
