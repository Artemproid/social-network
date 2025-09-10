import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Button, Card, Alert, Spinner, Badge, ButtonGroup } from 'react-bootstrap';
import MessageList from './MessageList';
import OnlineUsers from './OnlineUsers';
import PremiumSubscription from '../Payment/PremiumSubscription';
import ASCIIArtGenerator from '../ASCIIArt/ASCIIArtGenerator';
import MessageTypeSelector from './MessageTypeSelector';
import { MessageType } from './MessageFactory';
import chatService from '../../services/chat.service';
import messageService from '../../services/message.service';
import userService from '../../services/user.service';
import websocketService from '../../services/websocket.service';
import { useAuth } from '../../hooks/useAuth';
import { uploadMedia } from '../../services/api.service';
import './Chat.css';
import ChatHeaderBadge from './ChatHeaderBadge';
import { Modal } from 'react-bootstrap';

function ChatBox() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [currentChat, setCurrentChat] = useState(null);
  const [chatPartner, setChatPartner] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [showOnlineUsers, setShowOnlineUsers] = useState(false);
  
  const [isPremium, setIsPremium] = useState(false);
  const [selectedMessageType, setSelectedMessageType] = useState(MessageType.REGULAR);

  const [notif, setNotif] = useState({ visible: false, text: '', variant: 'success' });
  const notifTimeoutRef = useRef(null);

  const [containerHeight, setContainerHeight] = useState(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const inputSectionRef = useRef(null);

  const [editModal, setEditModal] = useState({ show: false, message: null, content: '' });
  
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);
  const currentChatRef = useRef(null);
  const currentUserRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const voiceInputRef = useRef(null);

  useEffect(() => { currentChatRef.current = currentChat; }, [currentChat]);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  useEffect(() => {
    return () => {
      if (notifTimeoutRef.current) clearTimeout(notifTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const updateContainerHeight = () => {
      const headerEl = document.querySelector('nav.navbar');
      const headerH = headerEl ? headerEl.offsetHeight : 0;
      const h = Math.max(0, window.innerHeight - headerH);
      setContainerHeight(h);
    };
    updateContainerHeight();
    window.addEventListener('resize', updateContainerHeight);
    return () => window.removeEventListener('resize', updateContainerHeight);
  }, []);

  useEffect(() => {
    const updateFooterHeight = () => {
      if (inputSectionRef.current) {
        setFooterHeight(inputSectionRef.current.offsetHeight);
      }
    };
    updateFooterHeight();
    window.addEventListener('resize', updateFooterHeight);
    return () => window.removeEventListener('resize', updateFooterHeight);
  }, []);

  useEffect(() => {
    if (inputSectionRef.current) {
      setFooterHeight(inputSectionRef.current.offsetHeight);
    }
  }, [newMessage, sending, isConnected, isPremium]);

  const isPrivateChat = !!userId;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) websocketService.connect(token);

    const handleConnected = () => setIsConnected(true);
    const handleDisconnected = () => setIsConnected(false);
    const handleNewMessage = (data) => {
      if (data.chat_id === currentChatRef.current?.id) {
        setMessages((prev) => {
          const exists = prev.find((m) => m.id === data.message.id);
          if (exists) return prev;
          return [...prev, data.message];
        });
        setTimeout(scrollToBottom, 100);
      }
    };
    const handleTypingUpdate = (data) => { if (data.chat_id === currentChatRef.current?.id) setTypingUsers(data.typing_users.filter(id => id !== currentUserRef.current?.id)); };
    const handleUserStatus = (data) => { setOnlineUsers((prev) => data.status === 'online' ? [...new Set([...prev, data.user_id])] : prev.filter(id => id !== data.user_id)); };
    const handleOnlineUsers = (data) => setOnlineUsers(data.users);

    websocketService.on('connected', handleConnected);
    websocketService.on('disconnected', handleDisconnected);
    websocketService.on('new_message', handleNewMessage);
    websocketService.on('typing_update', handleTypingUpdate);
    websocketService.on('user_status', handleUserStatus);
    websocketService.on('online_users', handleOnlineUsers);

    return () => {
      websocketService.off('connected', handleConnected);
      websocketService.off('disconnected', handleDisconnected);
      websocketService.off('new_message', handleNewMessage);
      websocketService.off('typing_update', handleTypingUpdate);
      websocketService.off('user_status', handleUserStatus);
      websocketService.off('online_users', handleOnlineUsers);
    };
  }, []);

  useEffect(() => { loadChat(); }, [userId]);

  useEffect(() => {
    if (!currentChat) return;
    const tryJoinChat = () => {
      if (websocketService.isConnected()) {
        websocketService.joinChat(currentChat.id);
        websocketService.getOnlineUsers();
      } else setTimeout(tryJoinChat, 500);
    };
    tryJoinChat();
    return () => { if (websocketService.isConnected()) websocketService.leaveChat(currentChat.id); };
  }, [currentChat]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); };

  const loadChat = async () => {
    try {
      setLoading(true); setError('');
      let chat;
      if (isPrivateChat) {
        chat = await chatService.getOrCreatePrivateChat(userId);
        const partner = await userService.getUser(userId); setChatPartner(partner);
        const msgs = await messageService.getPrivateMessages(userId); setMessages(msgs);
      } else {
        chat = await chatService.getPublicChat(); setChatPartner(null);
        const msgs = await messageService.getMessages(); setMessages(msgs);
      }
      setCurrentChat(chat);
    } catch (err) { console.error('Error loading chat:', err); setError('Ошибка при загрузке чата'); } finally { setLoading(false); }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentChat) return;
    try {
      setSending(true); setError('');
      if (websocketService.isConnected()) websocketService.stopTyping(currentChat.id);
      await messageService.sendMessage(newMessage.trim(), currentChat.id, selectedMessageType);
      setNewMessage('');
    } catch (err) { console.error('Error sending message:', err); setError('Ошибка при отправке сообщения'); } finally { setSending(false); }
  };

  const handleInputChange = (e) => {
    const value = e.target.value; setNewMessage(value);
    const textarea = e.target; textarea.style.height = 'auto'; textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    if (currentChat && websocketService.isConnected()) {
      if (value.trim()) {
        websocketService.startTyping(currentChat.id);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => websocketService.stopTyping(currentChat.id), 2000);
      } else {
        websocketService.stopTyping(currentChat.id);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const getChatTitle = () => isPrivateChat && chatPartner ? `Чат с ${chatPartner.username}` : 'Общий чат';
  const getChatSubtitle = () => isPrivateChat && chatPartner ? `${chatPartner.email} • ${onlineUsers.includes(parseInt(userId)) ? 'Онлайн' : 'Офлайн'}` : `Чат для всех пользователей • ${onlineUsers.length} онлайн`;
  const getTypingText = () => typingUsers.length === 0 ? '' : typingUsers.length === 1 ? 'печатает...' : typingUsers.length === 2 ? 'печатают...' : `${typingUsers.length} печатают...`;

  const handleUpload = async (type, file) => {
    if (!currentChat || !file) return;
    try { setSending(true); const { url } = await uploadMedia(type, file); await messageService.sendMessage(url, currentChat.id, type); } catch (err) { console.error('Upload/send error:', err); setError('Ошибка загрузки файла'); } finally { setSending(false); }
  };

  const handleEditMessage = async (message) => {
    setEditModal({ show: true, message, content: message.content });
  };

  const handleSaveEdit = async () => {
    if (!editModal.content.trim() || editModal.content === editModal.message.content) {
      setEditModal({ show: false, message: null, content: '' });
      return;
    }
    try {
      const updated = await messageService.editMessage(editModal.message.id, editModal.content.trim(), currentChat.id);
      setMessages((prev) => prev.map((m) => (m.id === editModal.message.id ? { ...m, content: updated.content } : m)));
      showNotification('Сообщение изменено');
      setEditModal({ show: false, message: null, content: '' });
    } catch (err) {
      console.error('Edit message error:', err);
      setError('Ошибка редактирования сообщения');
    }
  };

  const handleDeleteMessage = async (message) => {
    try {
      if (!window.confirm('Удалить сообщение?')) return;
      await messageService.deleteMessage(message.id);
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
      showNotification('Сообщение удалено');
    } catch (err) {
      console.error('Delete message error:', err);
      setError('Ошибка удаления сообщения');
    }
  };

  const showNotification = (text, variant = 'success') => {
    setNotif({ visible: true, text, variant });
    if (notifTimeoutRef.current) clearTimeout(notifTimeoutRef.current);
    notifTimeoutRef.current = setTimeout(() => setNotif((n) => ({ ...n, visible: false })), 1500);
  };

  if (loading) { return (<Card className="chat-card"><Card.Body className="text-center"><Spinner animation="border" /><div className="mt-2">Загрузка чата...</div></Card.Body></Card>); }
  if (error) { return (<Card className="chat-card"><Card.Body><Alert variant="danger">{error}<div className="mt-2"><Button variant="outline-danger" size="sm" onClick={loadChat}>Попробовать снова</Button></div></Alert></Card.Body></Card>); }

  return (
    <div className="chat-container" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: '10px', height: 'calc(100vh - 10px)', minHeight: 'calc(100vh - 10px)', maxHeight: 'calc(100vh - 10px)', overflow: 'hidden', zIndex: 1 }}>
      <Card className="chat-header">
        <Card.Body className="py-2">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h5 className="mb-0">{getChatTitle()}</h5>
              <small className="text-muted">{getChatSubtitle()}</small>
            </div>
            <div className="d-flex align-items-center gap-2">
              {isPrivateChat ? (<Badge bg="primary">Приватный</Badge>) : (<Badge bg="success">Общий</Badge>)}
              <ChatHeaderBadge isPremium={isPremium} />
              {isConnected ? (<Badge bg="success" className="small">🟢 Подключен</Badge>) : (<Badge bg="danger" className="small">🔴 Отключен</Badge>)}
            </div>
          </div>
        </Card.Body>
      </Card>

      <div className="premium-section">
        <PremiumSubscription onSubscriptionChange={setIsPremium} />
        {isPremium && <ASCIIArtGenerator isPremium={isPremium} />}
      </div>

      <div className="messages-section">
        <Card className="h-100">
                      <Card.Body className="d-flex flex-column" style={{ padding: '1rem', height: '80vh', minHeight: '80vh', maxHeight: '80vh' }}>
            <div className="flex-grow-1 overflow-auto" style={{ paddingBottom: 0 }}>
              {messages.length === 0 ? (
                <div className="text-center text-muted py-4"><p>Сообщений пока нет</p><small>Станьте первым, кто напишет сообщение!</small></div>
              ) : (
                <>
                  <MessageList messages={messages} currentUser={currentUser} onEdit={handleEditMessage} onDelete={handleDeleteMessage} />
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>
          </Card.Body>
        </Card>

        <div className="input-section" ref={inputSectionRef}>
          <Card><Card.Body style={{ padding: '8px 12px' }}>
            {error && (<Alert variant="danger" className="mb-3">{error}</Alert>)}
            <div className="d-flex gap-2 mb-0">
              <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={(e) => handleUpload('image', e.target.files[0])} />
              <input ref={videoInputRef} type="file" accept="video/*" hidden onChange={(e) => handleUpload('video', e.target.files[0])} />
              <input ref={voiceInputRef} type="file" accept="audio/*" hidden onChange={(e) => handleUpload('voice', e.target.files[0])} />
              <ButtonGroup>
                <Button variant="outline-secondary" size="sm" onClick={() => imageInputRef.current?.click()}>🖼️ Фото</Button>
                <Button variant="outline-secondary" size="sm" onClick={() => videoInputRef.current?.click()}>🎬 Видео</Button>
                <Button variant="outline-secondary" size="sm" onClick={() => voiceInputRef.current?.click()}>🎙️ Голос</Button>
              </ButtonGroup>
            </div>
            <Form onSubmit={handleSendMessage} style={{ paddingTop: '4px' }} >
              <div className="d-flex gap-2 compose-row" style={{ marginTop: 2, marginLeft: 14 }} >
              <MessageTypeSelector selectedType={selectedMessageType} onTypeChange={setSelectedMessageType} isPremium={isPremium} />
                <Form.Control as="textarea" rows={1} placeholder={"Введите сообщение..."} value={newMessage} onChange={handleInputChange} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }} disabled={sending || !isConnected} className="flex-grow-1" style={{ resize: 'none', overflow: 'hidden', minHeight: '38px', marginLeft: '6px' }} />
              <Button type="submit" disabled={!newMessage.trim() || sending} variant="primary">{sending ? (<><Spinner size="sm" className="me-1" />Отправка...</>) : ('Отправить')}</Button>
            </div>
          </Form>
        </Card.Body></Card>
        </div>
      </div>

      <OnlineUsers isVisible={showOnlineUsers} />
      <Modal show={notif.visible} onHide={() => setNotif((n) => ({ ...n, visible: false }))} centered backdrop={false} keyboard animation>
        <Modal.Body className="text-center">
          {notif.text}
        </Modal.Body>
      </Modal>

      <Modal show={editModal.show} onHide={() => setEditModal({ show: false, message: null, content: '' })} centered>
        <Modal.Header closeButton>
          <Modal.Title>Редактировать сообщение</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Control 
            as="textarea" 
            rows={4} 
            value={editModal.content} 
            onChange={(e) => setEditModal(prev => ({ ...prev, content: e.target.value }))}
            placeholder="Введите новый текст сообщения..."
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEditModal({ show: false, message: null, content: '' })}>
            Отмена
          </Button>
          <Button variant="primary" onClick={handleSaveEdit}>
            Сохранить
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ChatBox;
