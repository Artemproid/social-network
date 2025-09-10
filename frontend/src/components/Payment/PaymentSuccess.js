import React, { useEffect, useState } from 'react';
import { Card, Spinner, Alert, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

function PaymentSuccess() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <Card className="mt-4">
        <Card.Body className="text-center">
          <Spinner animation="border" />
          <p className="mb-0 mt-2">Обновляем ваш премиум-статус...</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <Card.Body>
        <h5>Платёж успешно выполнен!</h5>
        <p className="mb-2">Ваша премиум подписка активирована. Теперь вам доступны премиум-фичи.</p>
        <ul>
          <li>🎨 ASCII-арт сообщения</li>
          <li>🤖 Системные сообщения</li>
          <li>🖼️/🎬/🎙️ Медиа-сообщения</li>
        </ul>
        <div className="d-flex gap-2">
          <Button variant="primary" onClick={() => navigate('/')}>
            Вернуться в чат
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export default PaymentSuccess;
