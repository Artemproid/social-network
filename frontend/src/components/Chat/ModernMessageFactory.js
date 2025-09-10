import React from 'react';
import { Badge, Card, Row, Col, Button } from 'react-bootstrap';
import './ModernMessages.css';

// Message types
export const MessageType = {
  REGULAR: "regular",
  ASCII_ART: "ascii_art",
  SYSTEM: "system",
  IMAGE: "image",
  VIDEO: "video",
  VOICE: "voice",
};


const getAvatarUrl = (username, userId) => {

  const styles = ['avataaars', 'bottts', 'identicon', 'initials', 'pixel-art'];
  const style = styles[userId % styles.length];
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${username}&size=40`;
};


const getTypeIcon = (messageType) => {
  switch (messageType) {
    case MessageType.ASCII_ART:
      return { icon: '🎨', color: '#6c757d', label: 'ASCII Арт' };
    case MessageType.SYSTEM:
      return { icon: '🤖', color: '#17a2b8', label: 'Система' };
    case MessageType.IMAGE:
      return { icon: '🖼️', color: '#198754', label: 'Изображение' };
    case MessageType.VIDEO:
      return { icon: '🎬', color: '#0d6efd', label: 'Видео' };
    case MessageType.VOICE:
      return { icon: '🎙️', color: '#dc3545', label: 'Голос' };
    default:
      return { icon: '💬', color: '#007bff', label: 'Обычное' };
  }
};


const detectMessageType = (content) => {
  
  if (content.includes('___') || 
      content.includes('\\') || 
      content.includes('//') ||
      /[_\/\\|]{4,}/.test(content) ||
      /\n.*[_\/\\|].*\n/.test(content)) {
    return MessageType.ASCII_ART;
  }
  return MessageType.REGULAR;
};


const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('ru-RU', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};


const MessageHeader = ({ message, isMyMessage, messageType }) => {
  const typeInfo = getTypeIcon(messageType);
  
  return (
    <div className="modern-message-header">
      <div className="d-flex align-items-center gap-2">

        {!isMyMessage && (
          <img 
            src={getAvatarUrl(message.user?.username, message.user_id)}
            alt="Avatar"
            className="message-avatar"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${message.user?.username}&size=40&background=random`;
            }}
          />
        )}

        <div className="flex-grow-1">
          <div className="d-flex align-items-center gap-2">
            <strong 
              className="username"
            >
              {isMyMessage ? 'Вы' : message.user?.username || 'Пользователь'}
            </strong>

            <Badge 
              bg={"light"}
              text={"dark"}
              className="type-badge"
              style={{ 
                fontSize: '10px',
                border: `1px solid ${typeInfo.color}`,
                color: typeInfo.color
              }}
            >
              {typeInfo.icon} {typeInfo.label}
            </Badge>
          </div>
          <small className="text-muted message-time">
            {formatTime(message.created_at)}
          </small>
        </div>
        {isMyMessage && (
          <img 
            src={getAvatarUrl('Вы', message.user_id)}
            alt="Avatar"
            className="message-avatar"
          />
        )}
      </div>
    </div>
  );
};


const MessageContent = ({ message, messageType }) => {
  const getContentComponent = () => {
    switch (messageType) {
      case MessageType.IMAGE:
        return (
          <div className="media-content">
            <img src={message.content} alt="Изображение" style={{ maxWidth: '420px', borderRadius: '8px' }} />
          </div>
        );
      case MessageType.VIDEO:
        return (
          <div className="media-content">
            <video src={message.content} controls style={{ maxWidth: '420px', borderRadius: '8px' }} />
          </div>
        );
      case MessageType.VOICE:
        return (
          <div className="media-content">
            <audio src={message.content} controls />
          </div>
        );
      case MessageType.ASCII_ART:
        return (
          <pre style={{
            fontFamily: "'Courier New', 'Lucida Console', monospace",
            fontSize: '12px',
            lineHeight: '1.3',
            color: '#00ff00',
            background: '#000',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #333',
            overflowX: 'auto',
          }}>{message.content}</pre>
        );
      case MessageType.SYSTEM:
        return (<em>{message.content}</em>);
      default:
        return (<div>{message.content}</div>);
    }
  };
  
  return (
    <div className="modern-message-content">
      {getContentComponent()}
    </div>
  );
};


const StatusIndicators = ({ message }) => {
  const delivered = !!message.delivered_at;
  const read = !!message.read_at;
  return (
    <span className="ms-2" title={read ? 'Прочитано' : delivered ? 'Доставлено' : 'Отправлено'}>
      {read ? '✓✓' : delivered ? '✓' : ''}
    </span>
  );
};

export const ModernMessageFactory = ({ message, currentUser, onEdit, onDelete }) => {
  const isMyMessage = message.user_id === currentUser?.id;
  const messageType = message.message_type || detectMessageType(message.content);
  return (
    <div className={`modern-message-wrapper ${isMyMessage ? 'justify-content-end' : 'justify-content-start'}`}>
      <Card className={`modern-message-card ${isMyMessage ? 'my-message' : 'other-message'} message-type-${messageType}`}>
        <Card.Body className="modern-message-body">
          <div className="d-flex justify-content-between">
            <MessageHeader message={message} isMyMessage={isMyMessage} messageType={messageType} />
            {isMyMessage && (
              <div className="d-flex align-items-start gap-1">
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  style={{ fontSize: '11px', padding: '2px 6px' }}
                  onClick={() => onEdit && onEdit(message)}
                >
                  ✏️
                </Button>
                <Button 
                  variant="outline-danger" 
                  size="sm" 
                  style={{ fontSize: '11px', padding: '2px 6px' }}
                  onClick={() => onDelete && onDelete(message)}
                >
                  🗑️
                </Button>
              </div>
            )}
          </div>
          <MessageContent message={message} messageType={messageType} />
          {isMyMessage && <StatusIndicators message={message} />}
        </Card.Body>
      </Card>
    </div>
  );
};

export default ModernMessageFactory;
