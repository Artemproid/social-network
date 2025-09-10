import React from 'react';
import { Badge } from 'react-bootstrap';

function ChatHeaderBadge({ isPremium }) {
  return isPremium ? (
    <Badge bg="warning" text="dark">Premium</Badge>
  ) : (
    <Badge bg="secondary">Free</Badge>
  );
}

export default ChatHeaderBadge; 