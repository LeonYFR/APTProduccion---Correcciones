// ──────────────────────────────────────────────────────────
// CHAT.JS
// Chat interno local por canales, persistido en localStorage.
// ──────────────────────────────────────────────────────────

const CHAT_STORAGE_KEY = 'apt-chat';

const CHAT_CHANNELS = [
  { id: 'general', name: 'General', desc: 'Avisos y coordinación general', icon: 'icon-chat' },
  { id: 'produccion', name: 'Producción', desc: 'Seguimiento diario de fabricación', icon: 'icon-folder' },
  { id: 'lib1', name: 'Lib-1 Recepción', desc: 'Materiales recibidos y observaciones', icon: 'icon-folder' },
  { id: 'lib2', name: 'Lib-2 Soldadura', desc: 'Soldadura, métrica y liberaciones', icon: 'icon-cog' },
  { id: 'lib3', name: 'Lib-3 Ensamble', desc: 'Ensamble final y cierre', icon: 'icon-check' },
  { id: 'prioritarias', name: 'Órdenes prioritarias', desc: 'Pendientes urgentes', icon: 'icon-warning' }
];

let activeChatChannel = 'general';
let chatFiltersBound = false;

function getDefaultChatMessages() {
  return [
    {
      id: makeChatId(),
      channel: 'general',
      author: 'Sistema APT',
      role: 'Notificación',
      text: 'Canal listo para coordinación interna del equipo.',
      createdAt: new Date().toISOString(),
      system: true
    },
    {
      id: makeChatId(),
      channel: 'prioritarias',
      author: 'Sistema APT',
      role: 'Notificación',
      text: 'Usa este canal para órdenes urgentes o bloqueadas.',
      createdAt: new Date().toISOString(),
      system: true
    }
  ];
}

function makeChatId() {
  return `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadChatMessages() {
  try {
    const stored = localStorage.getItem(CHAT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : getDefaultChatMessages();
  } catch (error) {
    console.warn('No se pudo cargar el chat interno.', error);
    return getDefaultChatMessages();
  }
}

function saveChatMessages(messages) {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
}

function getChatUser() {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  const name = user?.name || 'Usuario APT';
  const initials = name.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2);
  return {
    name,
    role: user?.role || 'Equipo de producción',
    initials: initials || 'AP'
  };
}

function formatChatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getChatSearchTerm() {
  return document.getElementById('chat-search')?.value?.trim().toLowerCase() || '';
}

function getFilteredChatMessages(channelId) {
  const term = getChatSearchTerm();
  const messages = loadChatMessages().filter((message) => message.channel === channelId);
  if (!term) return messages;
  return messages.filter((message) => {
    const haystack = [message.author, message.role, message.text].join(' ').toLowerCase();
    return haystack.includes(term);
  });
}

function getChannelMessageCount(channelId) {
  return loadChatMessages().filter((message) => message.channel === channelId).length;
}

function bindChatFilters() {
  if (chatFiltersBound) return;
  const searchEl = document.getElementById('chat-search');
  if (!searchEl) return;
  searchEl.addEventListener('input', renderChat);
  chatFiltersBound = true;
}

function initChat() {
  if (!localStorage.getItem(CHAT_STORAGE_KEY)) {
    saveChatMessages(getDefaultChatMessages());
  }
  bindChatFilters();
  renderChat();
}

function selectChatChannel(channelId) {
  activeChatChannel = channelId;
  renderChat();
}

function renderChatChannels() {
  const list = document.getElementById('chat-channel-list');
  if (!list) return;

  const term = getChatSearchTerm();
  const filteredChannels = CHAT_CHANNELS.filter((channel) => {
    if (!term) return true;
    return `${channel.name} ${channel.desc}`.toLowerCase().includes(term) || getFilteredChatMessages(channel.id).length > 0;
  });

  list.innerHTML = filteredChannels.map((channel) => {
    const count = getChannelMessageCount(channel.id);
    const isActive = channel.id === activeChatChannel;
    return `<button class="chat-channel ${isActive ? 'active' : ''}" type="button" onclick="selectChatChannel('${channel.id}')">
      <span class="chat-channel-icon ${channel.icon}" aria-hidden="true"></span>
      <span class="chat-channel-copy">
        <span class="chat-channel-name">${escHtml(channel.name)}</span>
        <span class="chat-channel-desc">${escHtml(channel.desc)}</span>
      </span>
      <span class="chat-channel-count">${count}</span>
    </button>`;
  }).join('');
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const user = getChatUser();
  const messages = getFilteredChatMessages(activeChatChannel);

  if (!messages.length) {
    container.innerHTML = '<div class="chat-empty">No hay mensajes en este canal.</div>';
    return;
  }

  container.innerHTML = messages.map((message) => {
    const mine = message.author === user.name && !message.system;
    const initials = message.author.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2) || 'AP';
    return `<article class="chat-message ${mine ? 'mine' : ''}">
      <div class="chat-avatar">${escHtml(initials)}</div>
      <div class="chat-bubble">
        <div class="chat-message-top">
          <strong>${escHtml(message.author)}</strong>
          <span>${escHtml(message.role || '')}</span>
          <time>${formatChatTime(message.createdAt)}</time>
        </div>
        <div class="chat-message-text">${escHtml(message.text)}</div>
      </div>
    </article>`;
  }).join('');

  container.scrollTop = container.scrollHeight;
}

function renderChatDetails() {
  const channel = CHAT_CHANNELS.find((item) => item.id === activeChatChannel) || CHAT_CHANNELS[0];
  const messages = loadChatMessages().filter((message) => message.channel === activeChatChannel);
  const last = messages[messages.length - 1];

  const roomName = document.getElementById('chat-room-name');
  const roomMeta = document.getElementById('chat-room-meta');
  const detailChannel = document.getElementById('chat-detail-channel');
  const detailCount = document.getElementById('chat-detail-count');
  const detailLast = document.getElementById('chat-detail-last');

  if (roomName) roomName.textContent = channel.name;
  if (roomMeta) roomMeta.textContent = channel.desc;
  if (detailChannel) detailChannel.textContent = channel.name;
  if (detailCount) detailCount.textContent = messages.length;
  if (detailLast) detailLast.textContent = last ? formatChatTime(last.createdAt) : 'Sin mensajes';
}

function renderChatBadge() {
  const badge = document.getElementById('chatUnreadBadge');
  if (!badge) return;
  const user = getChatUser();
  const total = loadChatMessages().filter((message) => !message.system && message.author !== user.name).length;
  badge.textContent = total;
  badge.classList.toggle('hidden', total === 0);
}

function renderChat() {
  bindChatFilters();
  renderChatChannels();
  renderChatMessages();
  renderChatDetails();
  renderChatBadge();
}

function sendChatMessage(event) {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input?.value?.trim();
  if (!text) return;

  const user = getChatUser();
  const messages = loadChatMessages();
  messages.push({
    id: makeChatId(),
    channel: activeChatChannel,
    author: user.name,
    role: user.role,
    text,
    createdAt: new Date().toISOString()
  });
  saveChatMessages(messages);
  input.value = '';
  renderChat();
}

function insertChatSuggestion(text) {
  const input = document.getElementById('chat-input');
  if (!input) return;
  input.value = text;
  input.focus();
}

function clearCurrentChatChannel() {
  const channel = CHAT_CHANNELS.find((item) => item.id === activeChatChannel);
  const ok = confirm(`¿Limpiar mensajes de ${channel?.name || 'este canal'}?`);
  if (!ok) return;
  const messages = loadChatMessages().filter((message) => message.channel !== activeChatChannel);
  saveChatMessages(messages);
  renderChat();
}
