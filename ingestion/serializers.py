from rest_framework import serializers

from .models import IngestedAsset, IngestedEvent, IngestedSeva


class IngestedEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = IngestedEvent
        fields = [
            'id', 'raw_text', 'suggested_title', 'suggested_type',
            'suggested_dates', 'suggested_price', 'confidence_score', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class IngestedSevaSerializer(serializers.ModelSerializer):
    class Meta:
        model = IngestedSeva
        fields = [
            'id', 'raw_text', 'suggested_name', 'suggested_price',
            'suggested_description', 'confidence_score', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class IngestedAssetSerializer(serializers.ModelSerializer):
    ingested_events = IngestedEventSerializer(many=True, read_only=True)
    ingested_sevas = IngestedSevaSerializer(many=True, read_only=True)

    class Meta:
        model = IngestedAsset
        fields = [
            'id', 'temple', 'uploaded_by', 'image', 'source_type',
            'status', 'created_at', 'processed_at',
            'ingested_events', 'ingested_sevas',
        ]
        read_only_fields = ['id', 'status', 'created_at', 'processed_at']
