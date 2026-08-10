from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta

from core.models import Restaurant, User, Category, Table, Order, OrderItem, Expense
from .permissions import IsSuperAdmin


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_dashboard(request):
    total_restaurants = Restaurant.objects.count()
    active_restaurants = Restaurant.objects.filter(is_active=True).count()
    inactive_restaurants = total_restaurants - active_restaurants

    total_users = User.objects.exclude(role='superadmin').count()
    active_users = User.objects.exclude(role='superadmin').filter(is_active=True).count()

    total_orders = Order.objects.count()
    completed_orders = Order.objects.filter(status='completed').count()

    total_revenue = Order.objects.filter(status='completed').aggregate(total=Sum('total'))['total'] or 0
    month_revenue = Order.objects.filter(
        status='completed',
        created_at__date__gte=timezone.now().date() - timedelta(days=30)
    ).aggregate(total=Sum('total'))['total'] or 0
    week_revenue = Order.objects.filter(
        status='completed',
        created_at__date__gte=timezone.now().date() - timedelta(days=7)
    ).aggregate(total=Sum('total'))['total'] or 0

    recent_orders = Order.objects.select_related('restaurant', 'table').order_by('-created_at')[:10]
    recent_data = []
    for o in recent_orders:
        recent_data.append({
            'id': o.id,
            'restaurant_id': o.restaurant.id,
            'restaurant_name': o.restaurant.name,
            'table_number': o.table.number if o.table else None,
            'total': str(o.total),
            'status': o.status,
            'status_display': o.get_status_display(),
            'created_at': o.created_at.strftime('%d.%m.%Y %H:%M'),
        })

    restaurants_data = []
    for r in Restaurant.objects.order_by('id'):
        restaurants_data.append({
            'id': r.id,
            'name': r.name,
            'is_active': r.is_active,
            'phone': r.phone,
            'created_at': r.created_at.strftime('%d.%m.%Y'),
        })

    return Response({
        'total_restaurants': total_restaurants,
        'active_restaurants': active_restaurants,
        'inactive_restaurants': inactive_restaurants,
        'total_users': total_users,
        'active_users': active_users,
        'total_orders': total_orders,
        'completed_orders': completed_orders,
        'total_revenue': str(total_revenue),
        'month_revenue': str(month_revenue),
        'week_revenue': str(week_revenue),
        'recent_orders': recent_data,
        'restaurants': restaurants_data,
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_restaurants_list(request):
    if request.method == 'GET':
        search = request.query_params.get('search', '')
        is_active = request.query_params.get('active', '')

        qs = Restaurant.objects.annotate(
            users_count=Count('users'),
            orders_count=Count('orders'),
            revenue=Sum('orders__total', filter=Q(orders__status='completed'))
        ).order_by('-created_at')

        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(phone__icontains=search))
        if is_active == 'true':
            qs = qs.filter(is_active=True)
        elif is_active == 'false':
            qs = qs.filter(is_active=False)

        data = []
        for r in qs:
            data.append({
                'id': r.id,
                'name': r.name,
                'logo': r.logo.url if r.logo else None,
                'phone': r.phone,
                'address': r.address,
                'is_active': r.is_active,
                'subscription_expires': r.subscription_expires.strftime('%d.%m.%Y') if r.subscription_expires else None,
                'max_users': r.max_users,
                'max_products': r.max_products,
                'users_count': r.users_count,
                'orders_count': r.orders_count,
                'revenue': str(r.revenue or 0),
                'created_at': r.created_at.strftime('%d.%m.%Y'),
            })
        return Response(data)

    elif request.method == 'POST':
        from .serializers import RestaurantSerializer
        serializer = RestaurantSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_restaurant_detail(request, pk):
    try:
        restaurant = Restaurant.objects.annotate(
            users_count=Count('users'),
            orders_count=Count('orders'),
            revenue=Sum('orders__total', filter=Q(orders__status='completed'))
        ).get(id=pk)
    except Restaurant.DoesNotExist:
        return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        users = User.objects.filter(restaurant=restaurant).values('id', 'username', 'first_name', 'last_name', 'role', 'is_active')
        return Response({
            'id': restaurant.id,
            'name': restaurant.name,
            'logo': restaurant.logo.url if restaurant.logo else None,
            'phone': restaurant.phone,
            'address': restaurant.address,
            'receipt_header': restaurant.receipt_header,
            'receipt_footer': restaurant.receipt_footer,
            'is_active': restaurant.is_active,
            'subscription_expires': restaurant.subscription_expires.isoformat() if restaurant.subscription_expires else None,
            'max_users': restaurant.max_users,
            'max_products': restaurant.max_products,
            'users_count': restaurant.users_count,
            'orders_count': restaurant.orders_count,
            'revenue': str(restaurant.revenue or 0),
            'created_at': restaurant.created_at.strftime('%d.%m.%Y'),
            'users': list(users),
        })

    elif request.method in ['PUT', 'PATCH']:
        from .serializers import RestaurantSerializer
        serializer = RestaurantSerializer(restaurant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    elif request.method == 'DELETE':
        restaurant.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_restaurant_toggle(request, pk):
    try:
        restaurant = Restaurant.objects.get(id=pk)
    except Restaurant.DoesNotExist:
        return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    restaurant.is_active = not restaurant.is_active
    restaurant.save()
    return Response({
        'id': restaurant.id,
        'name': restaurant.name,
        'is_active': restaurant.is_active,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_users_list(request):
    search = request.query_params.get('search', '')
    role_filter = request.query_params.get('role', '')
    restaurant_filter = request.query_params.get('restaurant', '')

    qs = User.objects.exclude(role='superadmin').select_related('restaurant').order_by('-date_joined')

    if search:
        qs = qs.filter(
            Q(username__icontains=search) |
            Q(first_name__icontains=search) |
            Q(last_name__icontains=search)
        )
    if role_filter:
        qs = qs.filter(role=role_filter)
    if restaurant_filter:
        qs = qs.filter(restaurant_id=restaurant_filter)

    data = []
    for u in qs:
        data.append({
            'id': u.id,
            'username': u.username,
            'first_name': u.first_name,
            'last_name': u.last_name,
            'role': u.role,
            'role_display': u.get_role_display(),
            'is_active': u.is_active,
            'restaurant_id': u.restaurant_id,
            'restaurant_name': u.restaurant.name if u.restaurant else None,
            'date_joined': u.date_joined.strftime('%d.%m.%Y'),
        })
    return Response(data)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_user_detail(request, pk):
    try:
        user = User.objects.select_related('restaurant').get(id=pk, role__ne='superadmin')
    except User.DoesNotExist:
        return Response({'error': 'Foydalanuvchi topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'role_display': user.get_role_display(),
            'is_active': user.is_active,
            'restaurant_id': user.restaurant_id,
            'restaurant_name': user.restaurant.name if user.restaurant else None,
            'date_joined': user.date_joined.strftime('%d.%m.%Y'),
        })

    elif request.method in ['PUT', 'PATCH']:
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)
        new_role = request.data.get('role', user.role)
        if new_role in dict(User.ROLE_CHOICES):
            user.role = new_role
        user.save()
        return Response({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'role_display': user.get_role_display(),
            'is_active': user.is_active,
            'restaurant_id': user.restaurant_id,
            'restaurant_name': user.restaurant.name if user.restaurant else None,
        })

    elif request.method == 'DELETE':
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_user_toggle(request, pk):
    try:
        user = User.objects.get(id=pk, role__ne='superadmin')
    except User.DoesNotExist:
        return Response({'error': 'Foydalanuvchi topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    user.is_active = not user.is_active
    user.save()
    return Response({
        'id': user.id,
        'username': user.username,
        'is_active': user.is_active,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_create_user(request):
    data = request.data
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    first_name = data.get('first_name', '').strip()
    last_name = data.get('last_name', '').strip()
    role = data.get('role', 'owner')
    restaurant_name = data.get('restaurant_name', '').strip()

    if not username or not password or not first_name or not last_name:
        return Response({'error': "Barcha maydonlarni to'ldiring"}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Bu login allaqachon mavjud'}, status=status.HTTP_400_BAD_REQUEST)

    if role == 'owner':
        restaurant_id = data.get('restaurant_id')
        restaurant_name = data.get('restaurant_name', '').strip()
        if restaurant_id:
            try:
                restaurant = Restaurant.objects.get(id=restaurant_id)
            except Restaurant.DoesNotExist:
                return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_404_NOT_FOUND)
        elif restaurant_name:
            restaurant = Restaurant.objects.create(
                name=restaurant_name,
                phone=data.get('restaurant_phone', ''),
                address=data.get('restaurant_address', ''),
            )
            default_categories = ['Burger', 'Hot Dog', 'Pizza', 'Ichimliklar', 'Combo', 'Shirinliklar']
            for cat_name in default_categories:
                Category.objects.create(name=cat_name, restaurant=restaurant)
            for i in range(1, 6):
                Table.objects.create(number=i, capacity=4, restaurant=restaurant)
        else:
            return Response({'error': "Restoran tanlash yoki yaratish kerak"}, status=status.HTTP_400_BAD_REQUEST)
    else:
        restaurant_id = data.get('restaurant_id')
        if not restaurant_id:
            return Response({'error': "Restoran tanlash kerak"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            restaurant = Restaurant.objects.get(id=restaurant_id)
        except Restaurant.DoesNotExist:
            return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_404_NOT_FOUND)

    user = User.objects.create_user(
        username=username,
        password=password,
        first_name=first_name,
        last_name=last_name,
        role=role,
        restaurant=restaurant,
    )

    return Response({
        'id': user.id,
        'username': user.username,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'role': user.role,
        'is_active': user.is_active,
        'restaurant_id': user.restaurant_id,
        'restaurant_name': user.restaurant.name if user.restaurant else None,
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_analytics(request):
    today = timezone.now().date()
    period = request.query_params.get('period', 'month')

    if period == 'week':
        date_from = today - timedelta(days=7)
        days = 7
    elif period == 'year':
        date_from = today - timedelta(days=365)
        days = 12
    else:
        date_from = today - timedelta(days=30)
        days = 30

    restaurant_stats = []
    for r in Restaurant.objects.annotate(
        revenue=Sum('orders__total', filter=Q(orders__status='completed', orders__created_at__date__gte=date_from)),
        orders_count=Count('orders', filter=Q(orders__created_at__date__gte=date_from)),
        users_count=Count('users')
    ).order_by('-revenue'):
        restaurant_stats.append({
            'id': r.id,
            'name': r.name,
            'revenue': str(r.revenue or 0),
            'orders_count': r.orders_count,
            'users_count': r.users_count,
            'is_active': r.is_active,
        })

    daily_data = []
    if period == 'year':
        for i in range(12):
            month_date = today - timedelta(days=30 * i)
            month_start = month_date.replace(day=1)
            month_revenue = Order.objects.filter(
                status='completed',
                created_at__date__gte=month_start,
                created_at__date__lt=month_start + timedelta(days=30)
            ).aggregate(total=Sum('total'))['total'] or 0
            daily_data.append({
                'date': month_start.strftime('%b'),
                'revenue': str(month_revenue),
            })
        daily_data.reverse()
    else:
        for i in range(days):
            day = today - timedelta(days=i)
            day_revenue = Order.objects.filter(
                status='completed',
                created_at__date=day
            ).aggregate(total=Sum('total'))['total'] or 0
            daily_data.append({
                'date': day.strftime('%d.%m'),
                'revenue': str(day_revenue),
            })
        daily_data.reverse()

    top_products = OrderItem.objects.filter(
        order__status='completed',
        order__created_at__date__gte=date_from
    ).values(
        'product__name'
    ).annotate(
        total_sold=Sum('quantity'),
        total_revenue=Sum('price')
    ).order_by('-total_revenue')[:10]

    top_products_data = []
    for p in top_products:
        top_products_data.append({
            'name': p['product__name'],
            'total_sold': p['total_sold'],
            'total_revenue': str(p['total_revenue'] or 0),
        })

    return Response({
        'restaurant_stats': restaurant_stats,
        'daily_revenue': daily_data,
        'top_products': top_products_data,
    })


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated, IsSuperAdmin])
def super_subscriptions(request):
    if request.method == 'GET':
        qs = Restaurant.objects.annotate(
            users_count=Count('users')
        ).order_by('-created_at')

        data = []
        for r in qs:
            status_val = 'active'
            if not r.is_active:
                status_val = 'inactive'
            elif r.subscription_expires and r.subscription_expires < timezone.now():
                status_val = 'expired'

            data.append({
                'id': r.id,
                'name': r.name,
                'is_active': r.is_active,
                'status': status_val,
                'subscription_expires': r.subscription_expires.strftime('%d.%m.%Y') if r.subscription_expires else None,
                'max_users': r.max_users,
                'max_products': r.max_products,
                'users_count': r.users_count,
                'grace_message': r.grace_message,
                'readonly_message': r.readonly_message,
                'blocked_message': r.blocked_message,
                'payment_info': r.payment_info,
            })
        return Response(data)

    elif request.method == 'PUT':
        pk = request.data.get('id')
        try:
            restaurant = Restaurant.objects.get(id=pk)
        except Restaurant.DoesNotExist:
            return Response({'error': 'Restoran topilmadi'}, status=status.HTTP_404_NOT_FOUND)

        expires = request.data.get('subscription_expires')
        if expires:
            from django.utils.dateparse import parse_date
            from datetime import datetime as dt
            try:
                if 'T' in expires:
                    from django.utils.dateparse import parse_datetime
                    restaurant.subscription_expires = parse_datetime(expires)
                else:
                    date_obj = dt.strptime(expires, '%d.%m.%Y'); date_obj = date_obj.replace(hour=23, minute=59, second=59)
                    restaurant.subscription_expires = date_obj.replace(tzinfo=timezone.get_current_timezone())
            except (ValueError, TypeError):
                pass
        elif expires == '' or expires is None:
            restaurant.subscription_expires = None

        max_users = request.data.get('max_users')
        if max_users is not None:
            restaurant.max_users = int(max_users)

        max_products = request.data.get('max_products')
        if max_products is not None:
            restaurant.max_products = int(max_products)

        grace_message = request.data.get('grace_message')
        if grace_message is not None:
            restaurant.grace_message = grace_message

        readonly_message = request.data.get('readonly_message')
        if readonly_message is not None:
            restaurant.readonly_message = readonly_message

        blocked_message = request.data.get('blocked_message')
        if blocked_message is not None:
            restaurant.blocked_message = blocked_message

        payment_info = request.data.get('payment_info')
        if payment_info is not None:
            restaurant.payment_info = payment_info

        restaurant.save()

        status_val = 'active'
        if not restaurant.is_active:
            status_val = 'inactive'
        elif restaurant.subscription_expires and restaurant.subscription_expires < timezone.now():
            status_val = 'expired'

        return Response({
            'id': restaurant.id,
            'name': restaurant.name,
            'is_active': restaurant.is_active,
            'status': status_val,
            'subscription_expires': restaurant.subscription_expires.strftime('%d.%m.%Y') if restaurant.subscription_expires else None,
            'max_users': restaurant.max_users,
            'max_products': restaurant.max_products,
            'grace_message': restaurant.grace_message,
            'readonly_message': restaurant.readonly_message,
            'blocked_message': restaurant.blocked_message,
            'payment_info': restaurant.payment_info,
        })
