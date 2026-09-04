from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import TempleAdminViewSet, TempleSettingsView, TempleViewSet

router = DefaultRouter()
router.register('', TempleViewSet, basename='temple')

admin_router = DefaultRouter()
admin_router.register('admins', TempleAdminViewSet, basename='temple-admin')

urlpatterns = router.urls + [
    path('<uuid:temple_pk>/settings/', TempleSettingsView.as_view(), name='temple-settings'),
    path('<uuid:temple_pk>/', include(admin_router.urls)),
]
