from rest_framework.routers import DefaultRouter

from .views import IngestedAssetViewSet, IngestedEventViewSet, IngestedSevaViewSet

router = DefaultRouter()
router.register('assets', IngestedAssetViewSet, basename='ingested-asset')
router.register('events', IngestedEventViewSet, basename='ingested-event')
router.register('sevas', IngestedSevaViewSet, basename='ingested-seva')

urlpatterns = router.urls

