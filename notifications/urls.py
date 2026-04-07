from django.urls import path

from rest_framework.routers import DefaultRouter

from .views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationTemplateViewSet,
)

router = DefaultRouter()
router.register('templates', NotificationTemplateViewSet, basename='notification-template')

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification-list'),
    path('<uuid:pk>/', NotificationMarkReadView.as_view(), name='notification-detail'),
] + router.urls