from rest_framework import serializers

from .models import Deity, Temple, TempleAdmin, TempleImage, TempleSettings


class DeitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Deity
        fields = ['id', 'name', 'description']
        read_only_fields = ['id']


class TempleImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = TempleImage
        fields = ['id', 'image', 'image_type', 'created_at']
        read_only_fields = ['id', 'created_at']


class TempleSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = TempleSettings
        fields = [
            'booking_lead_days', 'max_future_days', 'offline_quota_percent',
            'temple_url', 'social_links', 'whatsapp_number',
        ]


class TempleSerializer(serializers.ModelSerializer):
    deities = DeitySerializer(many=True, read_only=True)
    images = TempleImageSerializer(many=True, read_only=True)

    class Meta:
        model = Temple
        fields = [
            'id', 'name', 'legal_trust_name', 'description',
            'address_line1', 'city', 'state', 'country', 'pincode',
            'latitude', 'longitude', 'primary_deity', 'main_language',
            'contact_phone', 'contact_email', 'timezone',
            'is_featured', 'popularity_score',
            'created_at', 'updated_at', 'deities', 'images',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TempleAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = TempleAdmin
        fields = ['id', 'user', 'temple', 'role', 'created_at']
        read_only_fields = ['id', 'created_at']


class NearbyTempleSerializer(serializers.Serializer):
    osm_id = serializers.IntegerField(required=False)
    osm_type = serializers.CharField(required=False)
    name = serializers.CharField()
    lat = serializers.FloatField()
    lng = serializers.FloatField()
    deity = serializers.CharField(required=False, allow_blank=True)
    addr_city = serializers.CharField(required=False, allow_blank=True)
    addr_state = serializers.CharField(required=False, allow_blank=True)
    distance_km = serializers.FloatField(required=False)
