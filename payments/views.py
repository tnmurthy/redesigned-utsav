import uuid

from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Donation, DonationCampaign, Payment
from .serializers import DonationCampaignSerializer, DonationSerializer, PaymentSerializer


class DonationCampaignViewSet(viewsets.ModelViewSet):
    """Manage donation campaigns per temple."""

    serializer_class = DonationCampaignSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = DonationCampaign.objects.select_related('temple')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs


class DonationViewSet(viewsets.ModelViewSet):
    """Record and retrieve donations."""

    serializer_class = DonationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(user=self.request.user).select_related(
            'temple', 'campaign'
        )

    def perform_create(self, serializer):
        receipt_number = f'RCP-{uuid.uuid4().hex[:10].upper()}'
        serializer.save(user=self.request.user, receipt_number=receipt_number)

    @action(detail=True, methods=['get'])
    def receipt(self, request, pk=None):
        donation = self.get_object()
        return Response({
            'receipt_number': donation.receipt_number,
            'amount': str(donation.amount),
            'currency': donation.currency,
            'temple': str(donation.temple),
            'campaign': str(donation.campaign),
            'status': donation.status,
            'created_at': donation.created_at,
        })


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only view of payments for the current user."""

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(user=self.request.user).select_related('temple')

    @action(
        detail=False,
        methods=['post'],
        url_path='webhook/(?P<gateway>[^/.]+)',
        permission_classes=[permissions.AllowAny],
    )
    def webhook(self, request, gateway=None):
        """Handle payment gateway webhook callbacks."""
        gateway_payment_id = request.data.get('payment_id', '')
        gateway_order_id = request.data.get('order_id', '')
        payment_status = request.data.get('status', '')

        updated = Payment.objects.filter(
            gateway=gateway,
            gateway_order_id=gateway_order_id,
        ).update(
            gateway_payment_id=gateway_payment_id,
            status='SUCCESS' if payment_status == 'captured' else 'FAILED',
        )
        return Response({'received': True, 'updated': updated})
