import logging
from typing import Dict, Any
from notifications.services import BaseNotificationProvider

logger = logging.getLogger(__name__)


class MockSMSProvider(BaseNotificationProvider):
    """Fallback Mock SMS Provider."""
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None, options: Dict[str, Any] = None) -> bool:
        logger.info(f'[Mock SMS] Recipient: {recipient} | Body: {body[:100]} | Options: {options}')
        return True


class MockEmailProvider(BaseNotificationProvider):
    """Fallback Mock Email Provider."""
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None, options: Dict[str, Any] = None) -> bool:
        logger.info(f'[Mock Email] Recipient: {recipient} | Subject: {subject} | Body: {body[:100]} | Options: {options}')
        return True


class MockWhatsAppProvider(BaseNotificationProvider):
    """Fallback Mock WhatsApp Provider."""
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None, options: Dict[str, Any] = None) -> bool:
        logger.info(f'[Mock WhatsApp] Recipient: {recipient} | Body: {body[:100]} | Options: {options}')
        return True


class MockPushProvider(BaseNotificationProvider):
    """Fallback Mock Push Provider."""
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None, options: Dict[str, Any] = None) -> bool:
        logger.info(f'[Mock Push] Recipient: {recipient} | Subject: {subject} | Body: {body[:100]} | Options: {options}')
        return True
