from rest_framework import permissions
from temples.models import TempleAdmin

class IsSuperAdmin(permissions.BasePermission):
    """
    Allows access only to superusers.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_superuser)

class IsTempleAdmin(permissions.BasePermission):
    """
    Allows access only to temple admins for the specific temple.
    Superusers have full access.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
            
        if request.user.is_superuser:
            return True
            
        return True # Rely on get_queryset and has_object_permission for safety

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
            
        # Try to find the temple from the object
        temple = getattr(obj, 'temple', None)
        
        # Ingested items handle it via ingested_asset
        if not temple and hasattr(obj, 'ingested_asset'):
            temple = obj.ingested_asset.temple
            
        # If the object itself is a Temple
        from temples.models import Temple
        if not temple and isinstance(obj, Temple):
            temple = obj
            
        if temple:
            return TempleAdmin.objects.filter(user=request.user, temple=temple).exists()
            
        return False

class IsTempleOwner(permissions.BasePermission):
    """
    Allows access only to temple owners.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        return True

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
            
        temple = getattr(obj, 'temple', None)
        if not temple and hasattr(obj, 'ingested_asset'):
            temple = obj.ingested_asset.temple
            
        if not temple and hasattr(obj, 'id'): # Temple object
            from temples.models import Temple
            if isinstance(obj, Temple):
                temple = obj
                
        if temple:
            return TempleAdmin.objects.filter(user=request.user, temple=temple, role='OWNER').exists()
            
        return False
