
import '../widget/styles/widget.css';

import ChatAssistant from './core/ChatAssistant.js';

if (typeof window !== 'undefined') {
  window.ChatAssistant = ChatAssistant;
}

export default ChatAssistant;
