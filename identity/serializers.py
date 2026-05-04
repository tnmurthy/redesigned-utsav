from rest_framework import serializers

from .models import FamilyMember, User, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'id', 'full_name', 'gender', 'date_of_birth',
            'preferred_language', 'city', 'state', 'country', 'interests',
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
            'id', 'first_name', 'middle_name', 'last_name', 'full_name',
            'relationship', 'date_of_birth', 'thithi', 'gothra',
            'nakshatra', 'rashi', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class OTPSendSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20, required=False)
    email = serializers.EmailField(required=False)

    def validate(self, attrs):
        if not attrs.get('phone') and not attrs.get('email'):
            raise serializers.ValidationError('Either phone or email is required.')
        return attrs


class OTPVerifySerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20, required=False)
    email = serializers.EmailField(required=False)
    code = serializers.CharField(max_length=6)

    def validate(self, attrs):
        if not attrs.get('phone') and not attrs.get('email'):
            raise serializers.ValidationError('Either phone or email is required.')
        return attrs
