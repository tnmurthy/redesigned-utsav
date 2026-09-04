import uuid

from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking
from .models import Donation, DonationCampaign, Payment
from .serializers import (
    DonationCampaignSerializer,
    DonationSerializer,
    PaymentSerializer,
)
from .services import PaymentService


class PaymentInitiateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        booking_id = request.data.get('booking_id')
        if not booking_id:
            return Response(
                {'error': 'booking_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            booking = Booking.objects.get(id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        payment_data = PaymentService.initiate_payment(booking)

        booking.status = 'PENDING_PAYMENT'
        booking.save(update_fields=['status'])

        return Response(payment_data, status=status.HTTP_200_OK)


class PaymentWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        gateway = request.data.get('gateway')
        order_id = request.data.get('order_id')
        payment_status = request.data.get('status')
        payment_id = request.data.get('payment_id')

        if not all([gateway, order_id, payment_status]):
            return Response(
                {'error': 'gateway, order_id, and status are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        result = PaymentService.process_mock_payment(order_id, payment_status, payment_id)

        if result.get('success'):
            return Response({'received': True, 'result': result}, status=status.HTTP_200_OK)
        else:
            return Response({'received': True, 'result': result}, status=status.HTTP_200_OK)


class DonationCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        campaign_id = request.data.get('campaign_id') or request.data.get('campaign')
        amount = request.data.get('amount')
        mode = request.data.get('mode', 'ONLINE')

        if not all([campaign_id, amount]):
            return Response(
                {'error': 'campaign_id and amount are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            campaign = DonationCampaign.objects.get(id=campaign_id)
        except DonationCampaign.DoesNotExist:
            return Response(
                {'error': 'Campaign not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        donation = Donation.objects.create(
            user=request.user,
            temple=campaign.temple,
            campaign=campaign,
            amount=amount,
            mode=mode,
            receipt_number=f'RCP-{uuid.uuid4().hex[:10].upper()}',
            status='PENDING',
        )

        if mode == 'ONLINE':
            payment_data = PaymentService.initiate_donation_payment(donation)
            return Response(
                {
                    'donation_id': donation.id,
                    'receipt_number': donation.receipt_number,
                    'status': donation.status,
                    'payment': payment_data,
                },
                status=status.HTTP_201_CREATED
            )
        else:
            donation.status = 'COMPLETED'
            donation.save()
            return Response(
                {
                    'donation_id': donation.id,
                    'receipt_number': donation.receipt_number,
                    'status': 'COMPLETED',
                },
                status=status.HTTP_201_CREATED
            )


class DonationDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            donation = Donation.objects.get(id=pk, user=request.user)
        except Donation.DoesNotExist:
            return Response(
                {'error': 'Donation not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = DonationSerializer(donation)
        return Response(serializer.data, status=status.HTTP_200_OK)


class DonationCampaignViewSet(viewsets.ModelViewSet):
    serializer_class = DonationCampaignSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = DonationCampaign.objects.select_related('temple')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs


class DonationViewSet(viewsets.ModelViewSet):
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
