from rest_framework import serializers

from .models import FamilyMember, User, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'id', 'full_name', 'gender', 'date_of_birth',
            'preferred_language', 'city', 'state', 'country',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'phone', 'email', 'auth_provider',
            'is_active', 'created_at', 'updated_at', 'profile',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class FamilyMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = FamilyMember
        fields = [
            'id', 'full_name', 'relationship', 'gothra',
            'nakshatra', 'rashi', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']
