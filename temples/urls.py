from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import TempleAdminViewSet, TempleSettingsView, TempleViewSet

router = DefaultRouter()
router.register('', TempleViewSet, basename='temple')

urlpatterns = router.urls + [
    path('<uuid:temple_pk>/settings/', TempleSettingsView.as_view(), name='temple-settings'),
]
