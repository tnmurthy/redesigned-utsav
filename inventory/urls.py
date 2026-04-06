from rest_framework.routers import DefaultRouter

from .views import EventSlotViewSet

router = DefaultRouter()
router.register('slots', EventSlotViewSet, basename='event-slot')

urlpatterns = router.urls
