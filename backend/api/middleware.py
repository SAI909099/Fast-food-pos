from django.http import JsonResponse


class SubscriptionMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if self._should_block(request):
            return JsonResponse(
                {
                    'error': 'subscription_expired',
                    'status': 'blocked',
                    'detail': 'Obunangiz muddati tugagan. Obunani yangilang.',
                },
                status=403,
            )
        response = self.get_response(request)
        return response

    def _should_block(self, request):
        if not hasattr(request, 'user'):
            return False
        if not request.user.is_authenticated:
            return False
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return False
        if request.user.role == 'superadmin':
            return False
        if not request.user.restaurant:
            return False

        restaurant = request.user.restaurant
        sub_status = restaurant.subscription_status
        return sub_status in ('readonly', 'blocked')
