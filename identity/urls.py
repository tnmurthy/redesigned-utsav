from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import FamilyMemberViewSet, MeView, UserProfileView

router = DefaultRouter()
router.register('family-members', FamilyMemberViewSet, basename='family-member')

urlpatterns = [
    path('me/', MeView.as_view(), name='me'),
    path('me/profile/', UserProfileView.as_view(), name='me-profile'),
] + router.urls
