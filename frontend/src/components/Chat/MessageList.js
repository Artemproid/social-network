import React from 'react';
import ModernMessageFactory from './ModernMessageFactory';

function MessageList({ messages, currentUser, onEdit, onDelete }) {
  return (
    <div className="messages-list">
      {messages.map((message) => (
        <ModernMessageFactory 
          key={message.id}
          message={message}
          currentUser={currentUser}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default MessageList; 