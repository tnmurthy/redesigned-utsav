from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import FamilyMemberViewSet, MeView, OTPView, UserProfileView

router = DefaultRouter()
router.register('family-members', FamilyMemberViewSet, basename='family-member')

urlpatterns = [
    path('me/', MeView.as_view(), name='me'),
    path('me/profile/', UserProfileView.as_view(), name='me-profile'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/otp/send/', OTPView.as_view({'post': 'send'}), name='otp_send'),
    path('auth/otp/verify/', OTPView.as_view({'post': 'verify'}), name='otp_verify'),
] + router.urls
