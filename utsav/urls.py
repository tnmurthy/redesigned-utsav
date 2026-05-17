"""
URL configuration for utsav project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from utsav.views import health_check

from .views import AdminAnalyticsView, DiscoveryHomeView, HealthView

urlpatterns = [
    path('api/health/', health_check, name='health_check'),
    path('admin/', admin.site.urls),
    path('api/health/', HealthView.as_view(), name='health'),
    path('api/discovery/home/', DiscoveryHomeView.as_view(), name='discovery-home'),
    path('api/admin/analytics/', AdminAnalyticsView.as_view(), name='admin-analytics'),
    path('api/auth/', include('rest_framework.urls')),
    path('api/', include('identity.urls')),
    path('api/temples/', include('temples.urls')),
    path('api/', include('catalog.urls')),
    path('api/', include('inventory.urls')),
    path('api/bookings/', include('bookings.urls')),
    path('api/', include('payments.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/checkin/', include('checkin.urls')),
    path('api/ingestion/', include('ingestion.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
