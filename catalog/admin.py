from django.contrib import admin

from .models import Event, EventSeva, Seva


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'event_type', 'temple', 'start_datetime', 'status']
    list_filter = ['event_type', 'status']
    search_fields = ['title', 'temple__name']


@admin.register(Seva)
class SevaAdmin(admin.ModelAdmin):
    list_display = ['name', 'temple', 'default_price', 'currency']
    search_fields = ['name', 'temple__name']


admin.site.register(EventSeva)
