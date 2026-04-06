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
