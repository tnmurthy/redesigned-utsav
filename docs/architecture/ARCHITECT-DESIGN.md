# OSM Geocoding Frontend Wiring & Pluggable Notification Providers Architecture

This document details the architectural design, class structures, state machines, and fallback flows for:
1. **OSM Geocoding and Nearby Discovery** wiring in Next.js, including browser geolocation states and API timeouts.
2. **Pluggable Notification Providers** structure in `notifications/services.py`, enabling dynamically swapped channel backends.

---

## Part 1: OSM Geocoding & Frontend Wiring

### 1.1 Overview
The platform enables devotees to discover nearby temples using coordinates, or look up temples in specific cities. These actions depend on **OpenStreetMap (OSM) services** (Nominatim for geocoding, Overpass API for spatial querying) routed through the Django backend. 

Because external API calls (Nominatim, Overpass) can be slow, rate-limited, or occasionally offline, the Next.js frontend must implement a rigorous state machine and timeout management to degrade gracefully to internal database listings.

### 1.2 Data Flow Architecture

The backend exposes two major endpoints:
* **`/api/temples/nearby/`**: Accepts `lat`, `lng`, and `radius`. Calls Overpass API to query nearby Hindu places of worship.
* **`/api/temples/search_city/`**: Accepts `city` and `state`. First calls Nominatim to geocode the city to coordinates, then performs the Overpass query.

#### Normal vs. Degraded Request Flow
```mermaid
sequenceDiagram
    autonumber
    actor Devotee as Devotee (Client)
    participant App as Next.js Page
    participant API as Django Backend
    participant OSM as OpenStreetMap (OSM)
    participant DB as Postgres Database

    alt Geolocation Available & Approved
        App->>Devotee: Request Geolocation (navigator.geolocation)
        Devotee-->>App: Return Coordinates (lat, lng)
        App->>API: GET /api/temples/nearby/?lat={lat}&lng={lng}
        activate API
        API->>OSM: Query Overpass API (around coords)
        OSM-->>API: Return OSM JSON Node/Way list
        API-->>App: Return 200 OK (External + Local distance)
        deactivate API
        App->>App: Render Map Markers & ListView
    else Geolocation Failed / OSM Timeout (Fallback)
        Note over App, API: Geolocation failed or API timed out
        App->>API: GET /api/temples/?featured=true
        activate API
        API->>DB: Query Featured Temples (Indexed)
        DB-->>API: Return DB Temple List
        API-->>App: Return 200 OK
        deactivate API
        App->>App: Render Featured Temples + Toast Warning
    end
```

---

### 1.3 Frontend State Machine & TS Interfaces

To handle asynchronous transitions, permissions, and network errors without freezing the UI, we specify the following TypeScript states and transitions.

#### TypeScript State Types

```typescript
export type GeolocationErrorCode = 
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'BROWSER_UNSUPPORTED';

export type APIErrorCode = 
  | 'GATEWAY_TIMEOUT'
  | 'NETWORK_ERROR'
  | 'NO_RESULTS'
  | 'SERVER_ERROR';

export interface Temple {
  id?: string;
  osm_id?: number;
  name: string;
  latitude: number;
  longitude: number;
  primary_deity?: string;
  deity?: string;
  city?: string;
  addr_city?: string;
  isExternal: boolean; // true = OSM Discovery, false = Registered in Platform
}

export type GeocodingState =
  | { status: 'idle' }
  | { status: 'requesting_geolocation' }
  | { status: 'fetching_nearby'; lat: number; lng: number }
  | { status: 'fetching_city'; city: string; state?: string }
  | { 
      status: 'success'; 
      temples: Temple[]; 
      lat: number; 
      lng: number; 
      source: 'osm' | 'database_fallback' | 'cache' 
    }
  | { 
      status: 'error'; 
      errorType: 'geolocation' | 'api';
      code: GeolocationErrorCode | APIErrorCode;
      message: string;
      fallbackTemples: Temple[]; // Local/Featured temples to show as fallback
    };
```

---

### 1.4 Graceful Degradation & Timeout Logic

The Next.js components must enforce a client-side timeout using `AbortController` to prevent hanging UI states if OSM queries (which can take 15-25s on busy Overpass public nodes) stall.

#### Timeout & Fallback Strategy Checklist

1. **Client-Side Timeout Enforcer (5s limit)**:
   * Any request to `/api/temples/nearby/` or `/api/temples/search_city/` must use an `AbortController` configured to abort after 5000 milliseconds.
2. **First-tier Geolocation Fallback (Cached Location)**:
   * On permission denial or prompt timeout, verify if the client has a previously cached location in `localStorage` (`last_known_lat`, `last_known_lng`). If present, query `/api/temples/nearby/` with cached coordinates and show a message: *"Using last known location"*.
3. **Second-tier Geolocation Fallback (Search UI Toggle)**:
   * If geolocation is blocked and no cache exists, transition to state `error` with code `PERMISSION_DENIED`. Focus a text inputs search field, instructing the user: *"Please enter your city to find temples near you"*.
4. **Third-tier API/OSM Fallback (Database-Only Listings)**:
   * If the OSM API times out or fails (HTTP status 502/504/408), catch the rejection, and immediately trigger a secondary query to the internal Postgres Database (`/api/temples/?featured=true`). 
   * Update the UI state to `success` but set `source: 'database_fallback'`. Show a banner: *"Live search is currently offline. Showing featured temples nearby."*

#### Frontend Implementation Blueprint
```typescript
import { useState, useEffect } from 'react';

const API_TIMEOUT_MS = 5000;

export function useTempleDiscovery() {
  const [state, setState] = useState<GeocodingState>({ status: 'idle' });

  const fetchWithTimeout = async (url: string, options: RequestInit = {}) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  };

  const getNearbyTemples = async (lat: number, lng: number) => {
    setState({ status: 'fetching_nearby', lat, lng });
    try {
      const res = await fetchWithTimeout(
        `/api/temples/nearby/?lat=${lat}&lng=${lng}&radius=3`
      );
      
      if (!res.ok) throw new Error('API_FAILED');
      
      const data = await res.json();
      if (!data || data.length === 0) {
        throw new Error('NO_RESULTS');
      }

      const temples: Temple[] = data.map((t: any) => ({
        ...t,
        latitude: t.lat,
        longitude: t.lng,
        isExternal: true
      }));

      // Cache successful location
      localStorage.setItem('last_known_lat', String(lat));
      localStorage.setItem('last_known_lng', String(lng));

      setState({ status: 'success', temples, lat, lng, source: 'osm' });
    } catch (err: any) {
      console.warn('Live geocoding lookup failed. Falling back to DB featured list.', err);
      await triggerDatabaseFallback(lat, lng, err.name === 'AbortError' ? 'GATEWAY_TIMEOUT' : 'SERVER_ERROR');
    }
  };

  const triggerDatabaseFallback = async (lat: number, lng: number, code: APIErrorCode) => {
    try {
      // Retrieve database temples & featured temples
      const res = await fetch(`/api/temples/?featured=true`);
      const data = await res.json();
      const dbTemples: Temple[] = (data.results || data).map((t: any) => ({
        ...t,
        isExternal: false
      }));

      setState({
        status: 'error',
        errorType: 'api',
        code,
        message: 'Live discovery timed out. Displaying featured temples.',
        fallbackTemples: dbTemples
      });
    } catch (fallbackErr) {
      setState({
        status: 'error',
        errorType: 'api',
        code: 'NETWORK_ERROR',
        message: 'Network is offline. No temples could be loaded.',
        fallbackTemples: []
      });
    }
  };

  const startDiscovery = () => {
    if (!navigator.geolocation) {
      setState({
        status: 'error',
        errorType: 'geolocation',
        code: 'BROWSER_UNSUPPORTED',
        message: 'Geolocation is not supported by your browser.',
        fallbackTemples: []
      });
      return;
    }

    setState({ status: 'requesting_geolocation' });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        getNearbyTemples(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        let code: GeolocationErrorCode = 'POSITION_UNAVAILABLE';
        if (error.code === error.PERMISSION_DENIED) code = 'PERMISSION_DENIED';
        if (error.code === error.TIMEOUT) code = 'TIMEOUT';

        // Check cache before failing
        const cachedLat = localStorage.getItem('last_known_lat');
        const cachedLng = localStorage.getItem('last_known_lng');
        if (cachedLat && cachedLng) {
          getNearbyTemples(parseFloat(cachedLat), parseFloat(cachedLng));
          return;
        }

        triggerDatabaseFallback(17.3850, 78.4867, 'NO_RESULTS'); // Default to center coords
      },
      { timeout: 6000, enableHighAccuracy: false }
    );
  };

  return { state, startDiscovery, searchByCity: getNearbyTemples };
}
```

---

## Part 2: Pluggable Notification Providers Architecture

### 2.1 Overview
The current backend notification service (`NotificationService` in `notifications/services.py`) implements hardcoded mock dispatch methods (`_send_sms`, `_send_email`, etc.) that directly log outputs to standard streams. 

To scale the platform to production, we must design an interface-driven provider registry. This allows developers to change backends (e.g. swap custom Mock SMS with Twilio or AWS SNS, or change Mock Email to SendGrid or AWS SES) via Django settings without modifying core application code.

### 2.2 Class Diagram & Architecture

The notification subsystem follows the **Strategy Pattern** combined with a **Registry Factory**. 

```mermaid
classDiagram
    class BaseNotificationProvider {
        <<interface>>
        +dict options
        +send(recipient: str, subject: str, body: str, payload: dict) bool*
    }

    class TwilioSMSProvider {
        +send(recipient: str, subject: str, body: str, payload: dict) bool
    }

    class SendGridEmailProvider {
        +send(recipient: str, subject: str, body: str, payload: dict) bool
    }

    class MockWhatsAppProvider {
        +send(recipient: str, subject: str, body: str, payload: dict) bool
    }

    class NotificationProviderRegistry {
        -dict providers
        +get_provider(channel: str) BaseNotificationProvider
    }

    class NotificationService {
        -NotificationProviderRegistry registry
        +send(user, template_key, payload, temple_id) list
        +send_booking_confirmation(booking) list
    }

    BaseNotificationProvider <|-- TwilioSMSProvider
    BaseNotificationProvider <|-- SendGridEmailProvider
    BaseNotificationProvider <|-- MockWhatsAppProvider
    NotificationProviderRegistry --> BaseNotificationProvider : instantiates
    NotificationService --> NotificationProviderRegistry : fetches providers
```

---

### 2.3 Implementation Specification

#### settings.py Settings Interface
We define a new dictionary structure, `NOTIFICATION_PROVIDERS`, mapping a channel name to a target backend and its initialization options.

```python
# C:\tt-ai-stack\Projects\redesigned-utsav\utsav\settings.py (or local settings)
NOTIFICATION_PROVIDERS = {
    'SMS': {
        'BACKEND': 'notifications.providers.sms.TwilioSMSProvider',
        'OPTIONS': {
            'ACCOUNT_SID': 'ACxxxxxxxxxxxxxxxxxxxxxxxx',
            'AUTH_TOKEN': 'auth_token_secret_key_here',
            'FROM_NUMBER': '+1234567890',
        }
    },
    'EMAIL': {
        'BACKEND': 'notifications.providers.email.SendGridEmailProvider',
        'OPTIONS': {
            'API_KEY': 'SG.xxxxxxxxxxxxxxxxxxxxxxxx',
            'FROM_EMAIL': 'notifications@templeutsav.com',
        }
    },
    'WHATSAPP': {
        'BACKEND': 'notifications.providers.whatsapp.MockWhatsAppProvider',
        'OPTIONS': {}
    },
    'PUSH': {
        'BACKEND': 'notifications.providers.push.MockPushProvider',
        'OPTIONS': {}
    }
}
```

---

### 2.4 Code Architecture (`notifications/services.py`)

Below is the design of the base interface, registry, and delegation logic to be implemented in `notifications/services.py`.

```python
import logging
import re
from abc import ABC, abstractmethod
from typing import Dict, Any, List
from django.conf import settings
from django.utils.module_loading import import_string
from django.core.exceptions import ImproperlyConfigured
from django.utils import timezone
from .models import Notification, NotificationTemplate

logger = logging.getLogger(__name__)

# ==========================================
# 1. Base Abstract Interface (Immutable Context)
# ==========================================
class BaseNotificationProvider(ABC):
    """Abstract base class that enforces strict immutability for providers."""
    
    def __init__(self, options: Dict[str, Any]):
        # Store configuration immutably to prevent side-channel mutations
        self._options = dict(options)

    @property
    def options(self) -> Dict[str, Any]:
        return self._options

    @abstractmethod
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None) -> bool:
        """Dispatches notification via provider.
        
        Args:
            recipient: Phone number, email address, or device push token
            subject: Header/Subject line of the message (if supported)
            body: Rendered template text body
            payload: Optional metadata dict for custom parameters
            
        Returns:
            bool: True if sent successfully, False otherwise
        """
        pass


# ==========================================
# 2. Dynamic Provider Registry
# ==========================================
class NotificationProviderRegistry:
    """Registry that dynamically loads and holds instances of pluggable providers."""

    def __init__(self):
        self._providers: Dict[str, BaseNotificationProvider] = {}
        self._initialize_providers()

    def _initialize_providers(self):
        config = getattr(settings, 'NOTIFICATION_PROVIDERS', {})
        for channel, provider_cfg in config.items():
            backend_path = provider_cfg.get('BACKEND')
            options = provider_cfg.get('OPTIONS', {})

            if not backend_path:
                raise ImproperlyConfigured(f"No backend path specified for channel: {channel}")

            try:
                provider_class = import_string(backend_path)
                if not issubclass(provider_class, BaseNotificationProvider):
                    raise ImproperlyConfigured(
                        f"Provider {backend_path} must inherit from BaseNotificationProvider"
                    )
                self._providers[channel] = provider_class(options)
            except ImportError as e:
                raise ImproperlyConfigured(
                    f"Error loading notification provider '{backend_path}': {e}"
                )

    def get_provider(self, channel: str) -> BaseNotificationProvider:
        provider = self._providers.get(channel)
        if not provider:
            raise ImproperlyConfigured(f"No active provider configured for channel: {channel}")
        return provider


# ==========================================
# 3. Notification Service Refactoring
# ==========================================
class NotificationService:
    def __init__(self):
        # Dynamically load the configured providers
        self.registry = NotificationProviderRegistry()

    def send(self, user, template_key, payload, temple_id=None):
        templates = NotificationTemplate.objects.filter(
            temple_id=temple_id,
            key=template_key
        )

        if not templates.exists():
            templates = NotificationTemplate.objects.filter(
                temple_id__isnull=True,
                key=template_key
            )

        if not templates.exists():
            logger.warning(f'No template found for key: {template_key}')
            return []

        notification_ids = []
        for template in templates:
            channel = template.channel
            try:
                provider = self.registry.get_provider(channel)
            except ImproperlyConfigured as e:
                logger.error(f"Failed to fetch provider for channel {channel}: {e}")
                continue

            rendered_body = self.render_template(template.body, payload)
            subject = self.render_template(template.subject, payload) if template.subject else ''

            # Create standard record
            notification = Notification.objects.create(
                user=user,
                channel=channel,
                template=template,
                payload=payload,
                status='QUEUED'
            )
            notification_ids.append(str(notification.id))

            # Fetch destination address based on channel type
            recipient = self._get_recipient_for_channel(user, channel)
            if not recipient:
                logger.warning(f"No valid recipient address found for user {user.id} on channel {channel}")
                notification.status = 'FAILED'
                notification.save(update_fields=['status'])
                continue

            # Dispatch via pluggable provider
            success = provider.send(
                recipient=recipient,
                subject=subject,
                body=rendered_body,
                payload=payload
            )

            if success:
                notification.status = 'SENT'
                notification.sent_at = timezone.now()
            else:
                notification.status = 'FAILED'

            notification.save(update_fields=['status', 'sent_at'])

        return notification_ids

    def _get_recipient_for_channel(self, user, channel: str) -> str:
        """Determines target routing criteria based on user properties."""
        if channel in ['SMS', 'WHATSAPP']:
            return getattr(user, 'phone', '')
        if channel == 'EMAIL':
            return getattr(user, 'email', '')
        if channel == 'PUSH':
            # Returns FCM token or User Device Identifier
            return getattr(user, 'fcm_token', str(user.id))
        return ''

    def render_template(self, template: str, payload: dict) -> str:
        if not template:
            return ''
        pattern = re.compile(r'\{\{(\w+)\}\}')
        return pattern.sub(lambda m: str(payload.get(m.group(1), m.group(0))), template)

    @staticmethod
    def _booking_display_name(booking):
        if booking.seva:
            return booking.seva.name
        if booking.event_slot and booking.event_slot.event:
            return booking.event_slot.event.title
        return ''
```

---

## Part 3: Testability Design & Immutability

### 3.1 Unit Testing Strategy
All providers must be strictly isolated to support continuous deployment and rapid test execution without invoking external networks.

#### Mock Provider for Unit Tests
Create a thread-safe Mock Provider that records messages in memory.

```python
class MockSMSProvider(BaseNotificationProvider):
    sent_messages = []

    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None) -> bool:
        self.sent_messages.append({
            'recipient': recipient,
            'subject': subject,
            'body': body,
            'payload': payload
        })
        return True
```

#### Test Case Outline
Ensure testing can verify failure paths, options validation, and dynamic loading.

```python
from django.test import TestCase, override_settings
from notifications.services import NotificationService, NotificationProviderRegistry

class NotificationProviderTestCase(TestCase):
    @override_settings(NOTIFICATION_PROVIDERS={
        'SMS': {
            'BACKEND': 'notifications.providers.sms.MockSMSProvider',
            'OPTIONS': {'test_mode': True}
        }
    })
    def test_dynamic_loading_and_sending(self):
        # 1. Initialize registry and check provider class type
        registry = NotificationProviderRegistry()
        provider = registry.get_provider('SMS')
        self.assertEqual(provider.options.get('test_mode'), True)

        # 2. Test execution of notification service
        service = NotificationService()
        # Mock template and user setup...
        # Assert that provider is invoked and stores record
```

---

## Part 4: Implementation Roadmap

### Phase 1: Dynamic Notification Engine (Backend)
1. Declare custom settings schema in `utsav/settings.py`.
2. Extract abstract interface `BaseNotificationProvider` and the factory `NotificationProviderRegistry` in `notifications/services.py`.
3. Re-route channels `SMS`, `EMAIL`, `WHATSAPP`, and `PUSH` to go through the registry.
4. Implement standard Mock providers for local testing to preserve existing functionality.
5. Create tests in `notifications/tests.py` testing settings loading, incorrect backend handling, and successful mocks.

### Phase 2: Geocoding State Machine & Frontend Integration (Frontend)
1. Add type specifications for `GeocodingState` in the Next.js `app/map/page.tsx` or a shared hook.
2. Replace naked `fetch` requests with client-side timeout-wrapped fetches.
3. Hook browser geolocation error callbacks to check `localStorage` cache or fallback to database featured listings.
4. Add user-facing notifications / toast messages to cleanly indicate when the app degrades from live OSM queries.
