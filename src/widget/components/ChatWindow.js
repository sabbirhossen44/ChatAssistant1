
export function createChatWindow(onSendMessage) {
  const container = document.createElement('div');

  container.id = 'chatassistant-window';

  container.className = `
        fixed bottom-24 right-6 z-50
        w-[380px] max-w-[calc(100vw-32px)]
        h-[580px] max-h-[calc(100vh-120px)]
        bg-white rounded-2xl
        shadow-2xl border border-slate-200
        overflow-hidden flex flex-col
        transition-all duration-300
    `;

  container.innerHTML = `
        <div class="bg-blue-600 text-white px-5 py-5 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center">
                    <span class="text-xl">💬</span>
                </div>

                <div>
                    <h3 class="font-semibold text-base">
                        Customer Support
                    </h3>

                    <div class="flex items-center gap-2 mt-1">
                        <span class="w-2 h-2 rounded-full bg-green-400"></span>
                        <span class="text-xs text-blue-100">
                            Online · Ready to help
                        </span>
                    </div>
                </div>
            </div>

            <button
                type="button"
                id="chatassistant-close"
                class="w-9 h-9 rounded-lg hover:bg-white/20 flex items-center justify-center"
                aria-label="Close chat"
            >
                ✕
            </button>
        </div>

        <div
            id="chatassistant-messages"
            class="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50"
        >
            <div class="flex justify-start">
                <div class="max-w-[85%] bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4 shadow-sm">
                    <p class="text-sm text-slate-700 leading-relaxed">
                        Hello! 👋 Welcome to our support.
                        How can we help you today?
                    </p>

                    <span class="block text-[10px] text-slate-400 mt-2">
                        Just now
                    </span>
                </div>
            </div>
        </div>

        <form
            id="chatassistant-form"
            class="p-4 border-t border-slate-200 bg-white"
        >
            <div class="flex items-center gap-2">
                <input
                    type="text"
                    id="chatassistant-input"
                    placeholder="Type your message..."
                    autocomplete="off"
                    class="flex-1 min-w-0 px-4 py-3 bg-slate-100 border border-transparent rounded-xl text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
                />

                <button
                    type="submit"
                    class="w-12 h-12 shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
                    aria-label="Send message"
                >
                    ➤
                </button>
            </div>

            <p class="text-center text-[10px] text-slate-400 mt-3">
                Powered by ChatAssistant
            </p>
        </form>
    `;

  const messages = container.querySelector(
    '#chatassistant-messages'
  );

  const input = container.querySelector(
    '#chatassistant-input'
  );

  const form = container.querySelector(
    '#chatassistant-form'
  );

  function addMessage(message, sender = 'visitor') {
    if (typeof message === 'object' && message !== null) {
      sender = message.sender || sender;
      message = message.message || message.text || '';
    }

    if (!message) return;

    const wrapper = document.createElement('div');

    wrapper.className = sender === 'visitor'
      ? 'flex justify-end'
      : 'flex justify-start';

    const bubble = document.createElement('div');

    bubble.className = sender === 'visitor'
      ? 'max-w-[85%] bg-blue-600 text-white rounded-2xl rounded-tr-sm p-4 shadow-sm'
      : 'max-w-[85%] bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-tl-sm p-4 shadow-sm';

    const text = document.createElement('p');

    text.className =
      'text-sm leading-relaxed whitespace-pre-wrap break-words';

    text.textContent = String(message);

    const time = document.createElement('span');

    time.className = sender === 'visitor'
      ? 'block text-[10px] text-blue-100 mt-2'
      : 'block text-[10px] text-slate-400 mt-2';

    time.textContent = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    bubble.append(text, time);
    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);

    messages.scrollTop = messages.scrollHeight;
  }

  function setTyping(typing) {
    let indicator = container.querySelector(
      '#chatassistant-typing'
    );

    if (typing && !indicator) {
      indicator = document.createElement('div');

      indicator.id = 'chatassistant-typing';
      indicator.className =
        'text-xs text-slate-400 px-5 pb-2';

      indicator.textContent = 'Support is typing...';

      messages.appendChild(indicator);
    }

    if (!typing) {
      indicator?.remove();
    }

    messages.scrollTop = messages.scrollHeight;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const message = input.value.trim();

    if (!message) return;

    addMessage(message, 'visitor');

    input.value = '';

    onSendMessage?.(message);
  });

  return {
    element: container,

    addMessage,

    setTyping,

    focus() {
      input.focus();
    },

    clear() {
      messages.innerHTML = '';
    },
  };
}
