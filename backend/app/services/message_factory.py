"""
🏭 Фабрика сообщений - Factory Pattern для разных типов сообщений
"""
from abc import ABC, abstractmethod
from typing import Optional, Dict, Any
import re

from app.models.message import MessageType


class MessageProcessor(ABC):
    """Абстрактный базовый класс для обработки сообщений"""
    
    @abstractmethod
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        """Обрабатывает сообщение и возвращает данные для сохранения"""
        pass
    
    @abstractmethod
    def get_type(self) -> MessageType:
        """Возвращает тип сообщения"""
        pass


class RegularMessageProcessor(MessageProcessor):
    """Обработчик обычных сообщений"""
    
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {
            "content": content.strip(),
            "message_type": self.get_type()
        }
    
    def get_type(self) -> MessageType:
        return MessageType.REGULAR


class ASCIIArtMessageProcessor(MessageProcessor):
    """Обработчик ASCII арт сообщений"""
    
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        current_user = kwargs.get("current_user")
        # Только премиум может отправлять ASCII арт
        if current_user is not None and getattr(current_user, "is_premium", False) is False:
            # Понижаем до обычного сообщения
            return {
                "content": content,
                "message_type": MessageType.REGULAR
            }
        # Сохраняем форматирование для ASCII арт
        return {
            "content": content,  # Не убираем пробелы!
            "message_type": self.get_type()
        }
    
    def get_type(self) -> MessageType:
        return MessageType.ASCII_ART
    
    @staticmethod
    def is_ascii_art(content: str) -> bool:
        """Определяет, является ли сообщение ASCII артом"""
        ascii_patterns = [
            r'[╔╗╚╝═║┌┐└┘─│]',  # Символы рамок
            r'[▄▀█▌▐]',          # Блочные символы
            r'[/\\|_-]{3,}',     # Понижен порог с 5 до 3
            r'\s+[_/\\|]{2,}',   # ASCII символы с пробелами
        ]
        
        for pattern in ascii_patterns:
            if len(re.findall(pattern, content)) >= 1:
                return True
        lines = content.split('\n')
        if len(lines) >= 2:
            ascii_lines = sum(1 for line in lines 
                            if re.search(r'[_/\\|+\-=<>(){}\[\]]{3,}', line) 
                            and len(line.strip()) > 3)
            if ascii_lines >= 1:
                return True
        return False


class SystemMessageProcessor(MessageProcessor):
    """Обработчик системных сообщений"""
    
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        current_user = kwargs.get("current_user")
        if current_user is not None and getattr(current_user, "is_premium", False) is False:
            return {
                "content": content.strip(),
                "message_type": MessageType.REGULAR
            }
        return {
            "content": f"🤖 СИСТЕМА: {content.strip()}",
            "message_type": self.get_type()
        }
    
    def get_type(self) -> MessageType:
        return MessageType.SYSTEM


class KnightMessageProcessor(MessageProcessor):
    """Обработчик рыцарских сообщений"""
    
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {
            "content": content.strip(),
            "message_type": self.get_type()
        }
    
    def get_type(self) -> MessageType:
        return MessageType.KNIGHT


class RobotMessageProcessor(MessageProcessor):
    """Обработчик роботических сообщений"""
    
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {
            "content": content.strip(),
            "message_type": self.get_type()
        }
    
    def get_type(self) -> MessageType:
        return MessageType.ROBOT


class ImageMessageProcessor(MessageProcessor):
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {"content": content.strip(), "message_type": self.get_type()}
    def get_type(self) -> MessageType:
        return MessageType.IMAGE


class VideoMessageProcessor(MessageProcessor):
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {"content": content.strip(), "message_type": self.get_type()}
    def get_type(self) -> MessageType:
        return MessageType.VIDEO


class VoiceMessageProcessor(MessageProcessor):
    def process(self, content: str, **kwargs) -> Dict[str, Any]:
        return {"content": content.strip(), "message_type": self.get_type()}
    def get_type(self) -> MessageType:
        return MessageType.VOICE


class MessageFactory:
    """🏭 Фабрика для создания сообщений разных типов"""
    
    def __init__(self):
        self._processors = {
            MessageType.REGULAR: RegularMessageProcessor(),
            MessageType.ASCII_ART: ASCIIArtMessageProcessor(),
            MessageType.SYSTEM: SystemMessageProcessor(),
            MessageType.KNIGHT: KnightMessageProcessor(),
            MessageType.ROBOT: RobotMessageProcessor(),
            MessageType.IMAGE: ImageMessageProcessor(),
            MessageType.VIDEO: VideoMessageProcessor(),
            MessageType.VOICE: VoiceMessageProcessor(),
        }
    
    def create_message_data(
        self, 
        content: str, 
        message_type: Optional[MessageType] = None,
        auto_detect: bool = True,
        **kwargs
    ) -> Dict[str, Any]:
        """
        Создает данные для сообщения с автоопределением типа
        """
        if message_type is None and auto_detect:
            message_type = self._detect_message_type(content)
        elif message_type is None:
            message_type = MessageType.REGULAR
        
        processor = self._processors.get(message_type, self._processors[MessageType.REGULAR])
        return processor.process(content, **kwargs)
    
    def _detect_message_type(self, content: str) -> MessageType:
        if ASCIIArtMessageProcessor.is_ascii_art(content):
            return MessageType.ASCII_ART
        content_lower = content.lower().strip()
        if any(content_lower.startswith(prefix) for prefix in ['система:', 'system:', '🤖']):
            return MessageType.SYSTEM
        return MessageType.REGULAR
    
    def get_available_types(self) -> list[MessageType]:
        return list(self._processors.keys())


message_factory = MessageFactory()
