import React from 'react';
import { Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

function PaymentCancel() {
  const navigate = useNavigate();
  return (
    <Card className="mt-4">
      <Card.Body>
        <h5>Платёж отменён</h5>
        <p className="mb-2">Вы можете повторить попытку позже. Премиум-фичи будут доступны после успешной подписки.</p>
        <ul>
          <li>🎨 ASCII-арт сообщения</li>
          <li>🤖 Системные сообщения</li>
          <li>🖼️/🎬/🎙️ Медиа-сообщения</li>
        </ul>
        <Button variant="secondary" onClick={() => navigate('/')}>Вернуться в чат</Button>
      </Card.Body>
    </Card>
  );
}

export default PaymentCancel;
