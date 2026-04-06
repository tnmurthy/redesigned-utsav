from django.contrib import admin

from .models import Donation, DonationCampaign, Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'amount', 'currency', 'gateway', 'status', 'created_at']
    list_filter = ['status', 'gateway']


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'temple', 'amount', 'mode', 'status', 'receipt_number']
    list_filter = ['status', 'mode']


@admin.register(DonationCampaign)
class DonationCampaignAdmin(admin.ModelAdmin):
    list_display = ['name', 'temple', 'category', 'min_amount']
