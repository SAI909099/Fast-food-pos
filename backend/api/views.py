from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Sum
from django.utils import timezone
from datetime import timedelta
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from core.models import Restaurant, User, Category, Product, Table, Order, OrderItem, Expense
from .serializers import (
    RestaurantSerializer, RestaurantBriefSerializer, UserSerializer,
    CategorySerializer, ProductSerializer, TableSerializer,
    OrderSerializer, OrderCreateSerializer, ExpenseSerializer,
    RegisterSerializer
)
from .permissions import SubscriptionPermission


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
    return Response({
        'subscription_status': restaurant.subscription_status,
        'subscription_expires': restaurant.subscription_expires.strftime('%d.%m.%Y') if restaurant.subscription_expires else None,
        'subscription_days_left': restaurant.days_until_blocked,
        'grace_message': restaurant.grace_message,
        'readonly_message': restaurant.readonly_message,
        'blocked_message': restaurant.blocked_message,
        'payment_info': restaurant.payment_info,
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
        return Category.objects.filter(restaurant=self.request.user.restaurant)

    def perform_create(self, serializer):
        serializer.save(restaurant=self.request.user.restaurant)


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

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
            order.save()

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

    today_income = Order.objects.filter(
        restaurant=restaurant, created_at__date=today, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    week_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=today - timedelta(days=7), status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    month_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=today - timedelta(days=30), status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    period_income = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=date_from, status='completed'
    ).aggregate(total=Sum('total'))['total'] or 0

    period_expenses = Expense.objects.filter(
        restaurant=restaurant, date__gte=date_from
    ).aggregate(total=Sum('amount'))['total'] or 0

    net_profit = period_income - period_expenses

    product_stats = OrderItem.objects.filter(
        order__restaurant=restaurant,
        order__status='completed',
        order__created_at__date__gte=date_from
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

    orders = Order.objects.filter(
        restaurant=restaurant, created_at__date__gte=date_from
    ).select_related('table').order_by('-created_at')[:50]

    orders_data = []
    for o in orders:
        orders_data.append({
            'id': o.id,
            'table_number': o.table.number if o.table else None,
            'total': str(o.total),
            'status': o.status,
            'status_display': o.get_status_display(),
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
    })
