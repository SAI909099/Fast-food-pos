from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import models
from django.db.models import Sum, Min, Max, Count
from django.utils import timezone
from datetime import timedelta
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import logging

logger = logging.getLogger(__name__)

from core.models import (
    Restaurant, User, Category, Product, Table, Order, OrderItem, Expense, Refund,
    KitchenStation, PrintJob, ArchiveSettings, IngredientCategory, Ingredient,
    Recipe, RecipeItem, Purchase, StockMovement, Waste, StockAdjustment,
    CustomerDisplaySettings, ReceiptSettings, Printer, ProductPrinter
)
from .serializers import (
    RestaurantSerializer, RestaurantBriefSerializer, UserSerializer,
    CategorySerializer, ProductSerializer, TableSerializer,
    OrderSerializer, OrderCreateSerializer, ExpenseSerializer,
    RegisterSerializer, RefundSerializer, KitchenStationSerializer, PrintJobSerializer,
    ArchiveOrderSerializer, ArchiveSettingsSerializer, IngredientCategorySerializer,
    IngredientSerializer, RecipeSerializer, RecipeItemSerializer,
    PurchaseSerializer, StockMovementSerializer, WasteSerializer, StockAdjustmentSerializer,
    CustomerDisplaySettingsSerializer, ReceiptSettingsSerializer,
    PrinterSerializer, ProductPrinterSerializer
)
from .permissions import SubscriptionPermission


PAYMENT_ICONS = {
    'cash': 'banknote',
    'card': 'credit-card',
    'click': 'smartphone',
    'payme': 'wallet',
}


@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def payment_methods_view(request):
    return Response([
        {'value': choice[0], 'label': choice[1], 'icon': PAYMENT_ICONS.get(choice[0], 'wallet')}
        for choice in Order.PAYMENT_METHOD_CHOICES
    ])


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(user).data
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response({'error': 'Foydalanuvchi topilmadi'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.check_password(password):
        return Response({'error': "Noto'g'ri parol"}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(user).data
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def subscription_check_view(request):
    user = request.user
    if user.role == 'superadmin' or not user.restaurant:
        return Response({
            'subscription_status': 'active',
            'subscription_expires': None,
            'subscription_days_left': None,
            'grace_message': '',
            'readonly_message': '',
            'blocked_message': '',
            'payment_info': '',
        })

    restaurant = user.restaurant
    expires_str = restaurant.subscription_expires.strftime('%d.%m.%Y') if restaurant.subscription_expires else ' Belgilanmagan'
    grace_days = max(0, 7 - max(0, (timezone.now() - restaurant.subscription_expires).days)) if restaurant.subscription_expires else 0
    
    return Response({
        'subscription_status': restaurant.subscription_status,
        'subscription_expires': expires_str,
        'subscription_days_left': grace_days,
        'grace_message': f"Obuna muddati tugash arafasida - {expires_str} ga qadar. Iltimos, obunani yangilang." if restaurant.subscription_expires and restaurant.subscription_expires > timezone.now() else restaurant.grace_message,
        'readonly_message': f"Obuna muddati tugagan - {expires_str} chi kuni sizning obunangiz tugadi va {grace_days} kundan keyin ishlata olmaysiz.",
        'blocked_message': f"Tizim bloklangan - {expires_str} chi kuni sizning obunangiz tugadi.",
        'payment_info': restaurant.payment_info or '',
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def dashboard_view(request):
    user = request.user
    restaurant = user.restaurant

    if not restaurant:
        return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_400_BAD_REQUEST)

    today = timezone.now().date()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)

    today_orders = Order.objects.filter(restaurant=restaurant, created_at__date=today, status='completed')
    today_income = today_orders.aggregate(total=Sum('total'))['total'] or 0
    today_count = Order.objects.filter(restaurant=restaurant, created_at__date=today).count()

    active_tables = Table.objects.filter(restaurant=restaurant, is_occupied=True).count()
    preparing_orders = Order.objects.filter(restaurant=restaurant, status__in=['new', 'preparing']).count()

    total_orders = Order.objects.filter(restaurant=restaurant, status='completed').count()
    total_income = Order.objects.filter(restaurant=restaurant, status='completed').aggregate(total=Sum('total'))['total'] or 0

    week_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=week_ago, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    month_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=month_ago, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    today_expenses = Expense.objects.filter(restaurant=restaurant, date=today).aggregate(total=Sum('amount'))['total'] or 0
    week_expenses = Expense.objects.filter(restaurant=restaurant, date__gte=week_ago).aggregate(total=Sum('amount'))['total'] or 0
    month_expenses = Expense.objects.filter(restaurant=restaurant, date__gte=month_ago).aggregate(total=Sum('amount'))['total'] or 0

    recent_orders = Order.objects.filter(restaurant=restaurant).select_related('table').prefetch_related('items__product').all()[:8]
    recent_data = []
    for o in recent_orders:
        items_list = []
        for item in o.items.all():
            items_list.append({
                'product_name': item.product.name,
                'quantity': item.quantity,
                'price': str(item.price),
            })
        recent_data.append({
            'id': o.id,
            'table_number': o.table.number if o.table else None,
            'total': str(o.total),
            'status': o.status,
            'status_display': o.get_status_display(),
            'created_at': o.created_at.strftime('%H:%M'),
            'items': items_list,
        })

    tables_data = []
    for t in Table.objects.filter(restaurant=restaurant).order_by('number'):
        tables_data.append({
            'id': t.id,
            'number': t.number,
            'is_occupied': t.is_occupied,
        })

    return Response({
        'today_income': str(today_income),
        'today_orders': today_count,
        'active_tables': active_tables,
        'preparing_orders': preparing_orders,
        'total_orders': total_orders,
        'total_income': str(total_income),
        'week_income': str(week_income),
        'month_income': str(month_income),
        'today_expenses': str(today_expenses),
        'week_expenses': str(week_expenses),
        'month_expenses': str(month_expenses),
        'recent_orders': recent_data,
        'tables': tables_data,
    })


class RestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        return Restaurant.objects.filter(id=self.request.user.restaurant_id)

    @action(detail=False, methods=['get', 'put', 'patch'])
    def me(self, request):
        restaurant = request.user.restaurant
        if request.method == 'GET':
            serializer = RestaurantSerializer(restaurant)
            return Response(serializer.data)
        serializer = RestaurantSerializer(restaurant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        qs = Category.objects.filter(restaurant=self.request.user.restaurant)
        parent_id = self.request.query_params.get('parent', None)
        if parent_id == 'null' or parent_id == '':
            qs = qs.filter(parent__isnull=True)
        elif parent_id:
            qs = qs.filter(parent_id=parent_id)
        return qs

    def perform_create(self, serializer):
        parent_data = self.request.data.get('parent')
        if parent_data == '' or parent_data == 'null':
            parent_data = None
        serializer.save(restaurant=self.request.user.restaurant, parent_id=parent_data)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        qs = Product.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        category = self.request.query_params.get('category', '')
        if search:
            qs = qs.filter(name__icontains=search)
        if category:
            qs = qs.filter(category_id=category)
        return qs

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


class TableViewSet(viewsets.ModelViewSet):
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        return Table.objects.filter(restaurant=self.request.user.restaurant)

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


def deduct_stock_for_order(order):
    try:
        for item in order.items.select_related('product').all():
            recipe = Recipe.objects.filter(product=item.product, restaurant=order.restaurant).first()
            if not recipe:
                continue
            for recipe_item in recipe.items.select_related('ingredient').all():
                total_deduction = recipe_item.quantity * item.quantity
                ingredient = recipe_item.ingredient
                ingredient.current_stock -= total_deduction
                ingredient.save()
                StockMovement.objects.create(
                    ingredient=ingredient,
                    movement_type='sale',
                    quantity=-total_deduction,
                    reference=f'Buyurtma #{order.id} - {item.product.name} x{item.quantity}',
                    restaurant=order.restaurant,
                    created_by=order.created_by
                )
        logger.info(f'Stock deducted for order #{order.id}')
    except Exception as e:
        logger.error(f'Stock deduction error for order #{order.id}: {e}')


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        if self.request.user.role == 'superadmin':
            return User.objects.exclude(role='owner')
        return User.objects.filter(restaurant=self.request.user.restaurant).exclude(role='owner').exclude(role='superadmin')

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        data['restaurant'] = request.user.restaurant.id
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    @action(detail=True, methods=['post'])
    def change_password(self, request, pk=None):
        user = self.get_object()
        password = request.data.get('password')
        if not password:
            return Response({'error': 'Parol kiritilmadi'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(password)
        user.save()
        return Response({'status': 'Parol o\'zgartirildi'})

    @action(detail=True, methods=['post'])
    def update_permissions(self, request, pk=None):
        user = self.get_object()
        user.permissions = request.data.get('permissions', {})
        user.save()
        return Response(UserSerializer(user).data)


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        qs = Order.objects.filter(restaurant=self.request.user.restaurant)
        status_filter = self.request.query_params.get('status', '')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        result = OrderSerializer(order).data

        self._generate_print_jobs(order)

        try:
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(
                'kitchen',
                {
                    'type': 'order_update',
                    'order': result
                }
            )
        except Exception:
            pass

        return Response(result, status=status.HTTP_201_CREATED)

    def _generate_print_jobs(self, order):
        restaurant = order.restaurant
        stations = KitchenStation.objects.filter(
            restaurant=restaurant, is_enabled=True
        ).prefetch_related('products')

        order_items = OrderItem.objects.filter(order=order).select_related('product')

        for station in stations:
            station_products = station.products.all()
            station_items = []
            for item in order_items:
                if item.product in station_products:
                    station_items.append({
                        'product_name': item.product.name,
                        'quantity': item.quantity,
                        'price': str(item.price),
                    })

            if station_items:
                PrintJob.objects.create(
                    station=station,
                    order=order,
                    printer_name=station.printer_name,
                    items_json=station_items,
                    status='pending'
                )

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status in dict(Order.STATUS_CHOICES):
            old_status = order.status
            order.status = new_status
            order.save()

            if new_status in ['completed', 'delivered'] and old_status not in ['completed', 'delivered']:
                deduct_stock_for_order(order)

            try:
                channel_layer = get_channel_layer()
                async_to_sync(channel_layer.group_send)(
                    'kitchen',
                    {
                        'type': 'order_update',
                        'order': OrderSerializer(order).data
                    }
                )
            except Exception:
                pass

            return Response(OrderSerializer(order).data)
        return Response({'error': "Noto'g'ri status"}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel_order(self, request, pk=None):
        order = self.get_object()
        if order.status == 'cancelled':
            return Response({'error': 'Buyurtma allaqachon bekor qilingan'}, status=status.HTTP_400_BAD_REQUEST)

        reason = request.data.get('reason', '')
        refund_amount = request.data.get('refund_amount', order.total)

        order.status = 'cancelled'
        order.save()

        refund = Refund.objects.create(
            order=order,
            restaurant=order.restaurant,
            refund_amount=refund_amount,
            reason=reason,
            created_by=request.user,
        )

        return Response({
            'order': OrderSerializer(order).data,
            'refund': RefundSerializer(refund).data,
        })

    @action(detail=False, methods=['get'])
    def refunds(self, request):
        qs = Refund.objects.filter(restaurant=request.user.restaurant).select_related('order', 'created_by').order_by('-created_at')
        return Response(RefundSerializer(qs, many=True).data)

    @action(detail=True, methods=['post'])
    def deliver(self, request, pk=None):
        order = self.get_object()
        if order.status != 'ready':
            return Response({'error': 'Faqat tayyor buyurtmalar topshirilishi mumkin'}, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.status
        order.status = 'delivered'
        order.save()

        if old_status not in ['completed', 'delivered']:
            deduct_stock_for_order(order)

        try:
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(
                'kitchen',
                {
                    'type': 'order_update',
                    'order': OrderSerializer(order).data
                }
            )
        except Exception:
            pass

        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['get'])
    def ready(self, request):
        qs = Order.objects.filter(
            restaurant=request.user.restaurant,
            status='ready'
        ).select_related('table', 'created_by').prefetch_related('items__product')
        return Response(OrderSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def delivered(self, request):
        qs = Order.objects.filter(
            restaurant=request.user.restaurant,
            status='delivered'
        ).select_related('table', 'created_by').prefetch_related('items__product').order_by('-updated_at')
        return Response(OrderSerializer(qs, many=True).data)


class ExpenseViewSet(viewsets.ModelViewSet):
    queryset = Expense.objects.all()
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        qs = Expense.objects.filter(restaurant=self.request.user.restaurant)
        period = self.request.query_params.get('period', '')
        today = timezone.now().date()

        if period == 'today':
            qs = qs.filter(date=today)
        elif period == 'week':
            qs = qs.filter(date__gte=today - timedelta(days=7))
        elif period == 'month':
            qs = qs.filter(date__gte=today - timedelta(days=30))
        elif period == 'year':
            qs = qs.filter(date__gte=today - timedelta(days=365))
        return qs

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def accounting_view(request):
    restaurant = request.user.restaurant
    today = timezone.now().date()
    period = request.query_params.get('period', 'today')

    if period == 'today':
        date_from = today
    elif period == 'week':
        date_from = today - timedelta(days=7)
    elif period == 'month':
        date_from = today - timedelta(days=30)
    elif period == 'year':
        date_from = today - timedelta(days=365)
    else:
        date_from = today

    income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=date_from, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    expenses = Expense.objects.filter(
        restaurant=restaurant, date__gte=date_from
    ).aggregate(total=Sum('amount'))['total'] or 0

    net_profit = income - expenses

    expense_by_name = Expense.objects.filter(
        restaurant=restaurant, date__gte=date_from
    ).values('name').annotate(total=Sum('amount')).order_by('-total')

    income_by_order_type = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=date_from, status='completed'
    ).values('order_type').annotate(total=Sum('total')).order_by('-total')

    income_by_payment = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=date_from, status='completed'
    ).values('payment_method').annotate(total=Sum('total')).order_by('-total')

    daily_sales = []
    days = 30 if period in ['month', 'year'] else 7
    for i in range(days):
        day = today - timedelta(days=i)
        day_income = Order.objects.filter(
            restaurant=restaurant, created_at__date=day, status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0
        daily_sales.append({
            'date': day.strftime('%d.%m'),
            'income': str(day_income)
        })
    daily_sales.reverse()

    return Response({
        'income': str(income),
        'expenses': str(expenses),
        'net_profit': str(net_profit),
        'expense_breakdown': list(expense_by_name),
        'daily_sales': daily_sales,
        'income_by_order_type': list(income_by_order_type),
        'income_by_payment': list(income_by_payment),
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def reports_view(request):
    restaurant = request.user.restaurant
    today = timezone.now().date()
    period = request.query_params.get('period', 'today')

    if period == 'today':
        date_from = today
    elif period == 'week':
        date_from = today - timedelta(days=7)
    elif period == 'month':
        date_from = today - timedelta(days=30)
    elif period == 'year':
        date_from = today - timedelta(days=365)
    else:
        date_from = today

    date_from_param = request.query_params.get('date_from')
    date_to_param = request.query_params.get('date_to')
    time_from_param = request.query_params.get('time_from')
    time_to_param = request.query_params.get('time_to')
    payment_method_param = request.query_params.get('payment_method')

    if date_from_param:
        from datetime import datetime as dt
        date_from = dt.strptime(date_from_param, '%Y-%m-%d').date()
    if date_to_param:
        from datetime import datetime as dt
        date_to = dt.strptime(date_to_param, '%Y-%m-%d').date()
    else:
        date_to = today

    orders_qs = Order.objects.filter(
        restaurant=restaurant,
        created_at__date__gte=date_from,
        created_at__date__lte=date_to,
    )

    if time_from_param:
        orders_qs = orders_qs.filter(created_at__time__gte=time_from_param)
    if time_to_param:
        orders_qs = orders_qs.filter(created_at__time__lte=time_to_param)
    if payment_method_param:
        orders_qs = orders_qs.filter(payment_method=payment_method_param)

    today_income = Order.objects.filter(
        restaurant=restaurant, created_at__date=today, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    week_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=today - timedelta(days=7), status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    month_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=today - timedelta(days=30), status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    period_income = orders_qs.filter(status='completed').aggregate(total=Sum('total'))['total'] or 0

    period_expenses = Expense.objects.filter(
        restaurant=restaurant, date__gte=date_from, date__lte=date_to
    ).aggregate(total=Sum('amount'))['total'] or 0

    net_profit = period_income - period_expenses

    product_stats = OrderItem.objects.filter(
        order__restaurant=restaurant,
        order__status='completed',
        order__created_at__date__gte=date_from,
        order__created_at__date__lte=date_to,
    ).values(
        'product__name'
    ).annotate(
        total_sold=Sum('quantity'),
        total_revenue=Sum('price')
    ).order_by('-total_revenue')

    product_data = []
    for ps in product_stats:
        product_data.append({
            'name': ps['product__name'],
            'total_sold': ps['total_sold'],
            'total_revenue': str(ps['total_revenue'] or 0),
        })

    orders = orders_qs.select_related('table').order_by('-created_at')[:50]

    orders_data = []
    for o in orders:
        orders_data.append({
            'id': o.id,
            'table_number': o.table.number if o.table else None,
            'total': str(o.total),
            'status': o.status,
            'status_display': o.get_status_display(),
            'payment_method': o.payment_method,
            'payment_method_display': o.get_payment_method_display(),
            'created_at': o.created_at.strftime('%d.%m.%Y %H:%M'),
        })

    daily_sales = []
    days = min(30, (today - date_from).days + 1) if date_from else 7
    for i in range(days):
        day = today - timedelta(days=i)
        day_income = Order.objects.filter(
            restaurant=restaurant, created_at__date=day, status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0
        day_expenses = Expense.objects.filter(restaurant=restaurant, date=day).aggregate(total=Sum('amount'))['total'] or 0
        daily_sales.append({
            'date': day.strftime('%d.%m'),
            'income': str(day_income),
            'expenses': str(day_expenses),
        })
    daily_sales.reverse()

    payment_methods = orders_qs.filter(status='completed').values('payment_method').annotate(
        total=Sum('total'),
        count=Count('id')
    )
    payment_breakdown = {}
    for pm in payment_methods:
        payment_breakdown[pm['payment_method']] = {
            'total': str(pm['total'] or 0),
            'count': pm['count'],
        }

    cancelled_orders = orders_qs.filter(status='cancelled')
    cancelled_count = cancelled_orders.count()
    cancelled_amount = cancelled_orders.aggregate(total=Sum('total'))['total'] or 0

    total_orders_count = orders_qs.count()
    completed_count = orders_qs.filter(status='completed').count()
    average_check = period_income / completed_count if completed_count > 0 else 0

    return Response({
        'today_income': str(today_income),
        'week_income': str(week_income),
        'month_income': str(month_income),
        'period_income': str(period_income),
        'period_expenses': str(period_expenses),
        'net_profit': str(net_profit),
        'product_stats': product_data,
        'orders': orders_data,
        'daily_sales': daily_sales,
        'payment_breakdown': payment_breakdown,
        'cancelled_count': cancelled_count,
        'cancelled_amount': str(cancelled_amount),
        'total_orders_count': total_orders_count,
        'completed_count': completed_count,
        'average_check': str(int(average_check)),
        'date_from': date_from.strftime('%d.%m.%Y'),
        'date_to': date_to.strftime('%d.%m.%Y'),
    })


class KitchenStationViewSet(viewsets.ModelViewSet):
    queryset = KitchenStation.objects.all()
    serializer_class = KitchenStationSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        return KitchenStation.objects.filter(restaurant=self.request.user.restaurant).prefetch_related('products')

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


class PrintJobViewSet(viewsets.ModelViewSet):
    queryset = PrintJob.objects.all()
    serializer_class = PrintJobSerializer
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def get_queryset(self):
        qs = PrintJob.objects.filter(restaurant=self.request.user.restaurant).select_related('station', 'order')
        status_filter = self.request.query_params.get('status', '')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        job = self.get_object()
        job.status = 'completed'
        job.printed_at = timezone.now()
        job.save()
        return Response(PrintJobSerializer(job).data)

    @action(detail=True, methods=['post'])
    def retry(self, request, pk=None):
        job = self.get_object()
        job.status = 'pending'
        job.printed_at = None
        job.save()
        return Response(PrintJobSerializer(job).data)


class ArchiveViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated, SubscriptionPermission]

    def list(self, request):
        restaurant = request.user.restaurant
        qs = Order.objects.filter(
            restaurant=restaurant,
            status__in=['completed', 'delivered']
        ).select_related('table', 'created_by').prefetch_related('items__product')

        search = request.query_params.get('search', '')
        if search:
            qs = qs.filter(
                models.Q(id__icontains=search) |
                models.Q(delivery_name__icontains=search) |
                models.Q(created_by__first_name__icontains=search) |
                models.Q(created_by__last_name__icontains=search) |
                models.Q(table__number__icontains=search)
            )

        status_filter = request.query_params.get('status', '')
        if status_filter:
            qs = qs.filter(status=status_filter)

        payment_filter = request.query_params.get('payment_method', '')
        if payment_filter:
            qs = qs.filter(payment_method=payment_filter)

        type_filter = request.query_params.get('order_type', '')
        if type_filter:
            qs = qs.filter(order_type=type_filter)

        date_from = request.query_params.get('date_from', '')
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)

        date_to = request.query_params.get('date_to', '')
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)

        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 20))
        total = qs.count()
        start = (page - 1) * page_size
        end = start + page_size

        serializer = ArchiveOrderSerializer(qs[start:end], many=True)
        return Response({
            'orders': serializer.data,
            'total': total,
            'page': page,
            'page_size': page_size,
            'total_pages': (total + page_size - 1) // page_size,
        })

    def retrieve(self, request, pk=None):
        restaurant = request.user.restaurant
        try:
            order = Order.objects.get(id=pk, restaurant=restaurant)
            return Response(ArchiveOrderSerializer(order).data)
        except Order.DoesNotExist:
            return Response({'error': 'Buyurtma topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        restaurant = request.user.restaurant
        try:
            order = Order.objects.get(id=pk, restaurant=restaurant)
            order.status = 'delivered'
            order.save()
            return Response(ArchiveOrderSerializer(order).data)
        except Order.DoesNotExist:
            return Response({'error': 'Buyurtma topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['delete'])
    def delete_archive(self, request, pk=None):
        restaurant = request.user.restaurant
        if request.user.role not in ['admin', 'owner', 'superadmin']:
            return Response({'error': 'Ruxsat yo\'q'}, status=status.HTTP_403_FORBIDDEN)
        try:
            order = Order.objects.get(id=pk, restaurant=restaurant)
            order.delete()
            return Response({'message': 'Buyurtma o\'chirildi'})
        except Order.DoesNotExist:
            return Response({'error': 'Buyurtma topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        restaurant = request.user.restaurant
        settings, _ = ArchiveSettings.objects.get_or_create(restaurant=restaurant)

        qs = Order.objects.filter(
            restaurant=restaurant,
            status__in=['completed', 'delivered']
        )

        total_orders = qs.count()
        total_revenue = qs.aggregate(total=Sum('total'))['total'] or 0
        avg_order = total_revenue / total_orders if total_orders > 0 else 0

        most_sold = OrderItem.objects.filter(
            order__in=qs
        ).values('product__name').annotate(
            total_qty=Sum('quantity')
        ).order_by('-total_qty').first()

        date_range = qs.aggregate(
            earliest=Min('created_at'),
            latest=Max('created_at')
        )

        return Response({
            'total_orders': total_orders,
            'total_revenue': str(total_revenue),
            'avg_order_value': str(int(avg_order)),
            'most_sold_product': most_sold['product__name'] if most_sold else None,
            'most_sold_qty': most_sold['total_qty'] if most_sold else 0,
            'date_from': date_range['earliest'].strftime('%d.%m.%Y') if date_range['earliest'] else None,
            'date_to': date_range['latest'].strftime('%d.%m.%Y') if date_range['latest'] else None,
        })

    @action(detail=False, methods=['get', 'put'])
    def settings_view(self, request):
        restaurant = request.user.restaurant
        settings, _ = ArchiveSettings.objects.get_or_create(restaurant=restaurant)

        if request.method == 'GET':
            return Response(ArchiveSettingsSerializer(settings).data)

        if request.user.role not in ['admin', 'owner', 'superadmin']:
            return Response({'error': 'Ruxsat yo\'q'}, status=status.HTTP_403_FORBIDDEN)

        serializer = ArchiveSettingsSerializer(settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class IngredientCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = IngredientCategorySerializer

    def get_queryset(self):
        return IngredientCategory.objects.filter(restaurant=self.request.user.restaurant)

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


class IngredientViewSet(viewsets.ModelViewSet):
    serializer_class = IngredientSerializer

    def get_queryset(self):
        qs = Ingredient.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        category = self.request.query_params.get('category', '')
        low_stock = self.request.query_params.get('low_stock', '')
        is_active = self.request.query_params.get('is_active', '')
        if search:
            qs = qs.filter(name__icontains=search)
        if category:
            qs = qs.filter(category_id=category)
        if low_stock == '1':
            qs = qs.filter(current_stock__lte=models.F('minimum_stock'))
        if is_active:
            qs = qs.filter(is_active=is_active == '1')
        return qs

    def perform_create(self, serializer):
        ingredient = serializer.save(restaurant=self.request.user.restaurant)
        StockMovement.objects.create(
            ingredient=ingredient,
            movement_type='adjustment',
            quantity=ingredient.current_stock,
            reference='Boshlang\'ich zaxira',
            restaurant=self.request.user.restaurant,
            created_by=self.request.user
        )

    @action(detail=True, methods=['get'])
    def consumption(self, request, pk=None):
        ingredient = self.get_object()
        days = int(request.query_params.get('days', 30))
        from datetime import date, timedelta
        start_date = date.today() - timedelta(days=days)
        wastes = Waste.objects.filter(ingredient=ingredient, date__gte=start_date)
        total_waste = sum(w.quantity for w in wastes)
        adjustments = StockAdjustment.objects.filter(ingredient=ingredient, date__gte=start_date)
        total_adjusted = sum(a.difference for a in adjustments)
        return Response({
            'ingredient_id': ingredient.id,
            'ingredient_name': ingredient.name,
            'unit': ingredient.unit,
            'total_waste': str(total_waste),
            'total_adjusted': str(total_adjusted),
            'days': days,
        })


class RecipeViewSet(viewsets.ModelViewSet):
    serializer_class = RecipeSerializer

    def get_queryset(self):
        qs = Recipe.objects.filter(restaurant=self.request.user.restaurant)
        product = self.request.query_params.get('product', '')
        if product:
            qs = qs.filter(product_id=product)
        return qs

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)

    @action(detail=False, methods=['post'])
    def batch(self, request):
        restaurant = request.user.restaurant
        items = request.data.get('items', [])
        for item in items:
            product_id = item.get('product_id')
            ingredient_id = item.get('ingredient_id')
            quantity = item.get('quantity', 0)
            if product_id and ingredient_id:
                recipe, _ = Recipe.objects.get_or_create(product_id=product_id, restaurant=restaurant)
                RecipeItem.objects.update_or(
                    recipe=recipe,
                    ingredient_id=ingredient_id,
                    defaults={'quantity': quantity}
                )
        return Response({'message': 'Retseptlar saqlandi'})


class PurchaseViewSet(viewsets.ModelViewSet):
    serializer_class = PurchaseSerializer

    def get_queryset(self):
        qs = Purchase.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        date_from = self.request.query_params.get('date_from', '')
        date_to = self.request.query_params.get('date_to', '')
        if search:
            qs = qs.filter(ingredient__name__icontains=search) | qs.filter(invoice_number__icontains=search)
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)
        return qs

    def perform_create(self, serializer):
        purchase = serializer.save(restaurant=self.request.user.restaurant, created_by=self.request.user)
        ingredient = purchase.ingredient
        ingredient.current_stock += purchase.quantity
        if ingredient.current_stock > 0 and purchase.unit_price > 0:
            total_cost = (ingredient.average_cost * (ingredient.current_stock - purchase.quantity)) + (purchase.unit_price * purchase.quantity)
            ingredient.average_cost = total_cost / ingredient.current_stock
        ingredient.save()
        StockMovement.objects.create(
            ingredient=ingredient,
            movement_type='purchase',
            quantity=purchase.quantity,
            reference=f'Xarid #{purchase.id}',
            restaurant=self.request.user.restaurant,
            created_by=self.request.user
        )


class WasteViewSet(viewsets.ModelViewSet):
    serializer_class = WasteSerializer

    def get_queryset(self):
        qs = Waste.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        date_from = self.request.query_params.get('date_from', '')
        date_to = self.request.query_params.get('date_to', '')
        if search:
            qs = qs.filter(ingredient__name__icontains=search)
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)
        return qs

    def perform_create(self, serializer):
        waste = serializer.save(restaurant=self.request.user.restaurant, created_by=self.request.user)
        ingredient = waste.ingredient
        ingredient.current_stock -= waste.quantity
        ingredient.save()
        StockMovement.objects.create(
            ingredient=ingredient,
            movement_type='waste',
            quantity=-waste.quantity,
            reference=f'Chiqim #{waste.id}',
            restaurant=self.request.user.restaurant,
            created_by=self.request.user
        )


class StockAdjustmentViewSet(viewsets.ModelViewSet):
    serializer_class = StockAdjustmentSerializer

    def get_queryset(self):
        qs = StockAdjustment.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        if search:
            qs = qs.filter(ingredient__name__icontains=search)
        return qs

    def perform_create(self, serializer):
        adjustment = serializer.save(
            restaurant=self.request.user.restaurant,
            created_by=self.request.user
        )
        adjustment.previous_stock = adjustment.ingredient.current_stock
        adjustment.difference = adjustment.new_stock - adjustment.previous_stock
        adjustment.save()
        adjustment.ingredient.current_stock = adjustment.new_stock
        adjustment.ingredient.save()
        StockMovement.objects.create(
            ingredient=adjustment.ingredient,
            movement_type='adjustment',
            quantity=adjustment.difference,
            reference=f'Tahrirlash #{adjustment.id}',
            restaurant=self.request.user.restaurant,
            created_by=self.request.user
        )


class StockMovementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = StockMovementSerializer

    def get_queryset(self):
        qs = StockMovement.objects.filter(restaurant=self.request.user.restaurant)
        search = self.request.query_params.get('search', '')
        movement_type = self.request.query_params.get('movement_type', '')
        date_from = self.request.query_params.get('date_from', '')
        date_to = self.request.query_params.get('date_to', '')
        if search:
            qs = qs.filter(ingredient__name__icontains=search)
        if movement_type:
            qs = qs.filter(movement_type=movement_type)
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)
        return qs


@api_view(['GET'])
def inventory_dashboard(request):
    restaurant = request.user.restaurant
    ingredients = Ingredient.objects.filter(restaurant=restaurant, is_active=True)
    today = timezone.now().date()
    total_value = sum(i.current_stock * i.average_cost for i in ingredients)
    low_stock = ingredients.filter(current_stock__lte=models.F('minimum_stock')).count()
    out_of_stock = ingredients.filter(current_stock__lte=0).count()
    today_purchases = Purchase.objects.filter(restaurant=restaurant, date=today).aggregate(total=Sum('total_price'))['total'] or 0
    today_consumption = Waste.objects.filter(restaurant=restaurant, date=today).aggregate(total=Sum('quantity'))['total'] or 0
    return Response({
        'inventory_value': str(int(total_value)),
        'low_stock': low_stock,
        'out_of_stock': out_of_stock,
        'today_consumption': str(int(today_consumption)),
        'today_purchases': str(int(today_purchases)),
        'total_ingredients': ingredients.count(),
    })


@api_view(['GET'])
def inventory_reports(request):
    restaurant = request.user.restaurant
    report_type = request.query_params.get('type', 'value')
    if report_type == 'value':
        ingredients = Ingredient.objects.filter(restaurant=restaurant, is_active=True)
        data = [{
            'id': i.id,
            'name': i.name,
            'unit': i.unit,
            'current_stock': str(i.current_stock),
            'average_cost': str(i.average_cost),
            'total_value': str(int(i.current_stock * i.average_cost)),
        } for i in ingredients]
        return Response({'type': 'value', 'data': data, 'total': str(int(sum(float(d['total_value']) for d in data)))})
    elif report_type == 'most_used':
        items = OrderItem.objects.filter(
            order__restaurant=restaurant,
            order__status__in=['completed', 'delivered']
        ).values('product__name').annotate(
            total_qty=Sum('quantity')
        ).order_by('-total_qty')[:20]
        return Response({'type': 'most_used', 'data': list(items)})
    elif report_type == 'consumption':
        days = int(request.query_params.get('days', 7))
        from datetime import date, timedelta
        start_date = date.today() - timedelta(days=days)
        waste = Waste.objects.filter(restaurant=restaurant, date__gte=start_date).values('ingredient__name').annotate(
            total_qty=Sum('quantity')
        ).order_by('-total_qty')
        return Response({'type': 'consumption', 'data': list(waste), 'days': days})
    elif report_type == 'purchases':
        from datetime import date, timedelta
        days = int(request.query_params.get('days', 30))
        start_date = date.today() - timedelta(days=days)
        purchases = Purchase.objects.filter(restaurant=restaurant, date__gte=start_date).values('ingredient__name').annotate(
            total_spent=Sum('total_price'),
            total_qty=Sum('quantity')
        ).order_by('-total_spent')
        return Response({'type': 'purchases', 'data': list(purchases)})
    elif report_type == 'waste':
        from datetime import date, timedelta
        days = int(request.query_params.get('days', 30))
        start_date = date.today() - timedelta(days=days)
        waste = Waste.objects.filter(restaurant=restaurant, date__gte=start_date).values('ingredient__name').annotate(
            total_qty=Sum('quantity'),
            total_cost=Sum('quantity') * 100
        ).order_by('-total_qty')
        return Response({'type': 'waste', 'data': list(waste)})
    elif report_type == 'low_stock':
        ingredients = Ingredient.objects.filter(
            restaurant=restaurant, is_active=True,
            current_stock__lte=models.F('minimum_stock')
        )
        data = [{
            'id': i.id,
            'name': i.name,
            'unit': i.unit,
            'current_stock': str(i.current_stock),
            'minimum_stock': str(i.minimum_stock),
            'deficit': str(i.minimum_stock - i.current_stock),
        } for i in ingredients]
        return Response({'type': 'low_stock', 'data': data})
    return Response({'error': 'Noto\'g\'ri hisobot turi'}, status=400)


@api_view(['GET', 'PUT'])
def customer_display_settings(request):
    restaurant = request.user.restaurant
    settings, _ = CustomerDisplaySettings.objects.get_or_create(restaurant=restaurant)
    if request.method == 'GET':
        return Response(CustomerDisplaySettingsSerializer(settings).data)
    if request.user.role not in ['admin', 'owner', 'superadmin']:
        return Response({'error': 'Ruxsat yo\'q'}, status=status.HTTP_403_FORBIDDEN)
    serializer = CustomerDisplaySettingsSerializer(settings, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET'])
def customer_display_orders(request):
    restaurant = request.user.restaurant
    orders = Order.objects.filter(
        restaurant=restaurant,
        status__in=['new', 'preparing', 'ready']
    ).select_related('table', 'created_by').prefetch_related('items__product').order_by('created_at')
    data = []
    for order in orders:
        order_type_display = dict(Order.ORDER_TYPE_CHOICES).get(order.order_type, order.order_type)
        status_display = dict(Order.STATUS_CHOICES).get(order.status, order.status)
        created_ago = ''
        delta = timezone.now() - order.created_at
        mins = int(delta.total_seconds() / 60)
        if mins < 1:
            created_ago = 'Hozirgina'
        elif mins < 60:
            created_ago = f'{mins} daqiqa'
        else:
            hours = mins // 60
            remaining_mins = mins % 60
            created_ago = f'{hours} soat {remaining_mins} daqiqa'
        data.append({
            'id': order.id,
            'order_number': f'#{order.daily_number}',
            'status': order.status,
            'status_display': status_display,
            'order_type': order.order_type,
            'order_type_display': order_type_display,
            'table_number': order.table.number if order.table else None,
            'customer_name': getattr(order, 'customer_name', '') or '',
            'total': str(order.total),
            'created_at': order.created_at.isoformat(),
            'created_ago': created_ago,
            'items_count': order.items.count(),
        })
    return Response(data)


@api_view(['GET', 'PUT'])
def receipt_settings_view(request):
    restaurant = request.user.restaurant
    settings, _ = ReceiptSettings.objects.get_or_create(restaurant=restaurant)
    if request.method == 'GET':
        return Response(ReceiptSettingsSerializer(settings).data)
    serializer = ReceiptSettingsSerializer(settings, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def printer_list_create(request):
    restaurant = request.user.restaurant
    if request.method == 'GET':
        printers = Printer.objects.filter(restaurant=restaurant).order_by('name')
        return Response(PrinterSerializer(printers, many=True).data)
    serializer = PrinterSerializer(data={**request.data, 'restaurant': restaurant.id})
    serializer.is_valid(raise_exception=True)
    serializer.save(restaurant=restaurant)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def printer_detail(request, pk):
    restaurant = request.user.restaurant
    try:
        printer = Printer.objects.get(pk=pk, restaurant=restaurant)
    except Printer.DoesNotExist:
        return Response({'error': 'Printer not found'}, status=status.HTTP_404_NOT_FOUND)
    if request.method == 'GET':
        return Response(PrinterSerializer(printer).data)
    elif request.method == 'PUT':
        serializer = PrinterSerializer(printer, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    elif request.method == 'DELETE':
        printer.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def product_printer_list_create(request):
    restaurant = request.user.restaurant
    if request.method == 'GET':
        assignments = ProductPrinter.objects.filter(restaurant=restaurant).select_related('product', 'product__category', 'printer').order_by('product__name')
        return Response(ProductPrinterSerializer(assignments, many=True).data)
    serializer = ProductPrinterSerializer(data={**request.data, 'restaurant': restaurant.id})
    serializer.is_valid(raise_exception=True)
    serializer.save(restaurant=restaurant)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def product_printer_detail(request, pk):
    restaurant = request.user.restaurant
    try:
        assignment = ProductPrinter.objects.get(pk=pk, restaurant=restaurant)
    except ProductPrinter.DoesNotExist:
        return Response({'error': 'Assignment not found'}, status=status.HTTP_404_NOT_FOUND)
    assignment.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def products_for_printer_assignment(request):
    restaurant = request.user.restaurant
    products = Product.objects.filter(restaurant=restaurant, is_active=True).select_related('category').order_by('category__name', 'name')
    existing_assignments = ProductPrinter.objects.filter(restaurant=restaurant).values_list('product_id', flat=True)
    data = []
    for product in products:
        assignment = ProductPrinter.objects.filter(product=product, restaurant=restaurant).select_related('printer').first()
        data.append({
            'id': product.id,
            'name': product.name,
            'category': product.category.name if product.category else None,
            'category_id': product.category_id,
            'assigned_printer': assignment.printer_id if assignment else None,
            'assigned_printer_name': assignment.printer.name if assignment else None,
            'product_printer_id': assignment.id if assignment else None,
            'is_assigned': product.id in existing_assignments,
        })
    return Response(data)


import subprocess
import platform
import os

@api_view(['GET'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def scan_printers(request):
    connection_type = request.query_params.get('type', 'usb')
    printers_found = []
    system = platform.system()

    try:
        if connection_type in ['usb', 'network']:
            if system == 'Linux':
                commands = [
                    (['lpstat', '-v'], 'lpstat'),
                    (['ls', '/dev/usb/'], 'lsusb'),
                    (['ls', '/dev/usb/lp*'], 'lpdev'),
                    (['ls', '/dev/usb/'], 'lpdev2'),
                ]
                for cmd, cmd_type in commands:
                    try:
                        result = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
                        if result.returncode == 0:
                            for line in result.stdout.strip().split('\n'):
                                if line.strip():
                                    if cmd_type == 'lpstat':
                                        if 'usb' in line.lower() or 'direct' in line.lower():
                                            parts = line.split(':')
                                            if len(parts) >= 2:
                                                device = parts[1].strip()
                                                name = parts[0].replace('device for ', '').strip() if 'device for' in parts[0] else line[:30]
                                                printers_found.append({
                                                    'name': name or 'USB Printer',
                                                    'address': device,
                                                    'type': 'usb'
                                                })
                                    elif cmd_type == 'lsusb':
                                        parts = line.split()
                                        if len(parts) >= 6:
                                            printers_found.append({
                                                'name': 'USB ' + ' '.join(parts[6:]) if len(parts) > 6 else 'USB Device',
                                                'address': f"/dev/usb/{parts[-1]}" if parts[-1].startswith('lp') else line,
                                                'type': 'usb'
                                            })
                                    elif 'lp' in line.lower():
                                        printers_found.append({
                                            'name': line.strip(),
                                            'address': f"/dev/{line.strip()}" if not line.startswith('/') else line.strip(),
                                            'type': 'usb'
                                        })
                    except (FileNotFoundError, subprocess.TimeoutExpired):
                        pass

                usb_dir = '/dev/usb'
                if os.path.exists(usb_dir):
                    try:
                        for item in os.listdir(usb_dir):
                            if item.startswith('lp'):
                                printers_found.append({
                                    'name': f'USB Printer ({item})',
                                    'address': f'/dev/usb/{item}',
                                    'type': 'usb'
                                })
                    except:
                        pass

            elif system == 'Windows':
                wmic_commands = [
                    ['wmic', 'printer', 'get', 'Name,PortName'],
                    ['powershell', '-Command', 'Get-Printer | Select-Object Name, PortName | Format-Table -AutoSize'],
                ]
                for cmd in wmic_commands:
                    try:
                        result = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
                        if result.returncode == 0:
                            for line in result.stdout.strip().split('\n'):
                                if line.strip():
                                    parts = line.strip().split(maxsplit=1)
                                    if len(parts) >= 1:
                                        name = parts[0].strip()
                                        port = parts[1].strip() if len(parts) > 1 else ''
                                        if any(x in port.upper() for x in ['USB', 'DOT4', 'COM', 'TCP']):
                                            printers_found.append({
                                                'name': name or 'Windows Printer',
                                                'address': port,
                                                'type': 'usb' if 'USB' in port.upper() else 'network'
                                            })
                    except (FileNotFoundError, subprocess.TimeoutExpired):
                        pass

            elif system == 'Darwin':
                try:
                    result = subprocess.run(['lpstat', '-v'], capture_output=True, text=True, timeout=5)
                    for line in result.stdout.strip().split('\n'):
                        if line.strip():
                            printers_found.append({
                                'name': line.strip(),
                                'address': line.strip(),
                                'type': 'usb'
                            })
                except (FileNotFoundError, subprocess.TimeoutExpired):
                    pass

            if connection_type == 'network':
                printers_found.append({
                    'name': 'Network Printer (IP manzil bilan)',
                    'address': '192.168.1.100',
                    'type': 'network'
                })

    except Exception as e:
        pass

    unique_printers = []
    seen_addresses = set()
    for p in printers_found:
        if p['address'] not in seen_addresses:
            seen_addresses.add(p['address'])
            unique_printers.append(p)

    return Response({
        'printers': unique_printers,
        'system': platform.system()
    })


import socket

@api_view(['POST'])
@permission_classes([IsAuthenticated, SubscriptionPermission])
def test_print(request):
    printer_id = request.data.get('printer_id')
    if not printer_id:
        return Response({'error': 'Printer ID required'}, status=400)

    try:
        printer = Printer.objects.get(pk=printer_id, restaurant=request.user.restaurant)
    except Printer.DoesNotExist:
        return Response({'error': 'Printer not found'}, status=404)

    try:
        if printer.connection_type == 'network':
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(10)
            sock.connect((printer.address, printer.port))

            ESCPOS_TEXT = [
                b'\x1B\x40',
                b'\x1B\x61\x01',
                b'\x1B\x45\x01',
                b'=== TEST PRINT ===\x0A',
                b'\x1B\x45\x00',
                b'\x0A',
                b'Printer: ' + printer.name.encode() + b'\x0A',
                b'IP: ' + printer.address.encode() + b'\x0A',
                b'Port: ' + str(printer.port).encode() + b'\x0A',
                b'\x0A',
                b'Test successful!\x0A',
                b'\x0A',
                b'\x1B\x64\x03',
            ]
            for cmd in ESCPOS_TEXT:
                sock.send(cmd)
            sock.close()
            return Response({'success': True, 'message': 'Test print sent successfully'})

        elif printer.connection_type == 'usb':
            if platform.system() == 'Linux':
                try:
                    result = subprocess.run(['lp', '-d', printer.address], input=b'\x1B\x40=== TEST ===\x0A\x1B\x64\x03', timeout=10)
                    return Response({'success': True, 'message': 'Test print sent to USB printer'})
                except Exception as e:
                    return Response({'error': str(e)}, status=500)
            else:
                return Response({'error': 'USB test not supported on this OS'}, status=400)

    except socket.timeout:
        return Response({'error': 'Connection timeout - check IP and port'}, status=500)
    except socket.error as e:
        return Response({'error': f'Connection error: {str(e)}'}, status=500)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


