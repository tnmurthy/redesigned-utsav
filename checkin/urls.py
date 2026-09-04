from rest_framework.routers import DefaultRouter

from .views import CheckinPointViewSet, CheckinViewSet

router = DefaultRouter()
router.register('points', CheckinPointViewSet, basename='checkin-point')
router.register('', CheckinViewSet, basename='checkin')

urlpatterns = router.urls
