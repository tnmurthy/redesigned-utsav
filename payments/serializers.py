from rest_framework import serializers

from .models import Donation, DonationCampaign, Payment


class DonationCampaignSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonationCampaign
        fields = [
            'id', 'temple', 'name', 'description', 'category',
            'min_amount', 'suggested_amounts', 'is_recurring_allowed', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class DonationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Donation
        fields = [
            'id', 'user', 'temple', 'campaign', 'amount', 'currency',
            'mode', 'receipt_number', 'status', 'created_at',
        ]
        read_only_fields = ['id', 'user', 'receipt_number', 'created_at']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id', 'booking_id', 'donation', 'user', 'temple',
            'gateway', 'gateway_order_id', 'gateway_payment_id',
            'amount', 'currency', 'status', 'error_code', 'error_message',
            'paid_at', 'refunded_at', 'created_at',
        ]
        read_only_fields = [
            'id', 'gateway_order_id', 'gateway_payment_id',
            'status', 'paid_at', 'refunded_at', 'created_at',
        ]


class InitiatePaymentSerializer(serializers.Serializer):
    booking_id = serializers.UUIDField()


class PaymentResponseSerializer(serializers.Serializer):
    payment_id = serializers.UUIDField()
    payment_url = serializers.CharField()
    gateway_order_id = serializers.CharField()
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    currency = serializers.CharField()
    expires_at = serializers.DateTimeField()


class PaymentWebhookSerializer(serializers.Serializer):
    gateway = serializers.CharField()
    order_id = serializers.CharField()
    status = serializers.ChoiceField(choices=['SUCCESS', 'FAILED'])
    payment_id = serializers.CharField(required=False)


class DonationCreateSerializer(serializers.Serializer):
    campaign_id = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    mode = serializers.ChoiceField(choices=['ONLINE', 'COUNTER'], default='ONLINE')
