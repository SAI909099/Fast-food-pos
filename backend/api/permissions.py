from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'superadmin'
        )


class SubscriptionPermission(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return True

        if request.user.role == 'superadmin':
            return True

        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True

        if not request.user.restaurant:
            return True

        sub_status = request.user.restaurant.subscription_status
        return sub_status in ('active', 'grace')
