from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import EventSevaViewSet, EventViewSet, SevaViewSet

router = DefaultRouter()
router.register('events', EventViewSet, basename='event')
router.register('sevas', SevaViewSet, basename='seva')

urlpatterns = router.urls
