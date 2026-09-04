import random
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import OTP, FamilyMember, UserProfile
from .serializers import (
    FamilyMemberSerializer,
    OTPSendSerializer,
    OTPVerifySerializer,
    UserProfileSerializer,
    UserSerializer,
)

User = get_user_model()


class OTPView(viewsets.GenericViewSet):
    """Viewset to handle OTP sending and verification."""

    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'send':
            return OTPSendSerializer
        return OTPVerifySerializer

    @action(detail=False, methods=['post'])
    def send(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        phone = serializer.validated_data.get('phone')
        email = serializer.validated_data.get('email')

        # Generate 6-digit code
        code = str(random.randint(100000, 999999))
        expires_at = timezone.now() + timedelta(minutes=10)

        OTP.objects.create(
            phone=phone,
            email=email,
            code=code,
            expires_at=expires_at
        )

        # MOCK SENDING
        print(f"--- MOCK OTP SEND ---")
        print(f"Target: {phone or email}")
        print(f"Code: {code}")
        print(f"---------------------")

        return Response({
            'detail': f'OTP sent successfully to {phone or email}.',
            'expires_at': expires_at
        })

    @action(detail=False, methods=['post'])
    def verify(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        phone = serializer.validated_data.get('phone')
        email = serializer.validated_data.get('email')
        code = serializer.validated_data.get('code')

        otp = OTP.objects.filter(
            phone=phone,
            email=email,
            code=code,
            is_used=False,
            expires_at__gt=timezone.now()
        ).first()

        if not otp:
            return Response(
                {'detail': 'Invalid or expired OTP.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp.is_used = True
        otp.save()

        # Get or create user
        if email:
            user, created = User.objects.get_or_create(email=email)
        else:
            user, created = User.objects.get_or_create(phone=phone)

        if created:
            user.auth_provider = 'otp'
            user.save()

        # Generate tokens
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data,
            'is_new_user': created
        })


class MeView(generics.RetrieveUpdateAPIView):
    """Return and update the current user's profile."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserProfileView(generics.RetrieveUpdateAPIView):
    """Retrieve or update the current user's extended profile."""

    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user,
            defaults={'full_name': ''},
        )
        return profile


class FamilyMemberViewSet(viewsets.ModelViewSet):
    """CRUD operations on family members for the current user."""

    serializer_class = FamilyMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FamilyMember.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
