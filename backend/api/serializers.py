from rest_framework import serializers
from core.models import Restaurant, User, Category, Product, Table, Order, OrderItem, Expense


class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = ['id', 'name', 'logo', 'phone', 'address', 'receipt_header', 'receipt_footer', 'is_active', 'created_at']


class RestaurantBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = ['id', 'name', 'logo', 'phone', 'address', 'receipt_header', 'receipt_footer']


class UserSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True, default=None)
    restaurant_logo = serializers.ImageField(source='restaurant.logo', read_only=True, default=None)
    is_superadmin = serializers.SerializerMethodField()
    subscription_status = serializers.SerializerMethodField()
    subscription_expires = serializers.SerializerMethodField()
    subscription_days_left = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'role', 'restaurant', 'restaurant_name', 'restaurant_logo', 'is_superadmin', 'subscription_status', 'subscription_expires', 'subscription_days_left']

    def get_is_superadmin(self, obj):
        return obj.role == 'superadmin'

    def get_subscription_status(self, obj):
        if obj.role == 'superadmin':
            return 'active'
        if not obj.restaurant:
            return None
        return obj.restaurant.subscription_status

    def get_subscription_expires(self, obj):
        if obj.role == 'superadmin' or not obj.restaurant or not obj.restaurant.subscription_expires:
            return None
        return obj.restaurant.subscription_expires.strftime('%d.%m.%Y')

    def get_subscription_days_left(self, obj):
        if obj.role == 'superadmin' or not obj.restaurant:
            return None
        return obj.restaurant.days_until_blocked


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'restaurant']
        read_only_fields = ['restaurant']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'name', 'category', 'category_name', 'restaurant', 'price', 'image', 'is_active', 'created_at']
        extra_kwargs = {
            'image': {'required': False},
            'restaurant': {'required': False},
        }


class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = ['id', 'number', 'name', 'capacity', 'is_occupied', 'restaurant']
        read_only_fields = ['restaurant']


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'quantity', 'price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    table_number = serializers.IntegerField(source='table.number', read_only=True, default=None)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'restaurant', 'table', 'table_number', 'status', 'status_display', 'total', 'items', 'created_at', 'updated_at']
        read_only_fields = ['total', 'created_at', 'updated_at', 'restaurant']


class OrderCreateSerializer(serializers.Serializer):
    table_id = serializers.IntegerField(required=False, allow_null=True)
    items = serializers.ListField(child=serializers.DictField())

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        table_id = validated_data.get('table_id')
        user = self.context['request'].user
        restaurant = user.restaurant

        table = None
        if table_id:
            table = Table.objects.get(id=table_id, restaurant=restaurant)

        order = Order.objects.create(restaurant=restaurant, table=table, created_by=user)

        total = 0
        for item_data in items_data:
            product = Product.objects.get(id=item_data['product_id'], restaurant=restaurant)
            quantity = item_data['quantity']
            price = product.price * quantity
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=price
            )
            total += price

        order.total = total
        order.save()
        return order


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = ['id', 'name', 'amount', 'date', 'restaurant', 'created_at']
        read_only_fields = ['restaurant']


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    restaurant_name = serializers.CharField()
    restaurant_phone = serializers.CharField(required=False, default='')
    restaurant_address = serializers.CharField(required=False, default='')

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('Bu login allaqachon mavjud')
        return value

    def create(self, validated_data):
        restaurant = Restaurant.objects.create(
            name=validated_data['restaurant_name'],
            phone=validated_data.get('restaurant_phone', ''),
            address=validated_data.get('restaurant_address', ''),
        )

        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            role='owner',
            restaurant=restaurant,
        )

        default_categories = ['Burger', 'Hot Dog', 'Pizza', 'Ichimliklar', 'Combo', 'Shirinliklar']
        for cat_name in default_categories:
            Category.objects.create(name=cat_name, restaurant=restaurant)

        for i in range(1, 6):
            Table.objects.create(number=i, capacity=4, restaurant=restaurant)

        return user
