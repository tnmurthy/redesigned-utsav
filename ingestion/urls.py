from rest_framework.routers import DefaultRouter

from .views import IngestedAssetViewSet

router = DefaultRouter()
router.register('', IngestedAssetViewSet, basename='ingested-asset')

urlpatterns = router.urls
