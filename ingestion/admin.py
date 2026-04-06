from django.contrib import admin

from .models import IngestedAsset, IngestedEvent, IngestedSeva


@admin.register(IngestedAsset)
class IngestedAssetAdmin(admin.ModelAdmin):
    list_display = ['id', 'temple', 'source_type', 'status', 'created_at']
    list_filter = ['status', 'source_type']


admin.site.register(IngestedEvent)
admin.site.register(IngestedSeva)
