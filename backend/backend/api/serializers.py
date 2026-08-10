from rest_framework import serializers
from core.models import (
    Restaurant, User, Category, Product, Table, Order, OrderItem, Expense, Refund,
    KitchenStation, PrintJob, ArchiveSettings, IngredientCategory, Ingredient,
    Recipe, RecipeItem, Purchase, StockMovement, Waste, StockAdjustment,
    CustomerDisplaySettings, ReceiptSettings, Printer, ProductPrinter
)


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
        fields = ['id', 'username', 'first_name', 'last_name', 'role', 'restaurant', 'restaurant_name', 'restaurant_logo', 'is_superadmin', 'subscription_status', 'subscription_expires', 'subscription_days_left', 'permissions', 'is_active', 'password']
        extra_kwargs = {
            'restaurant': {'required': False},
            'permissions': {'required': False},
            'password': {'write_only': True, 'required': False},
        }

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

    def create(self, validated_data, **kwargs):
        password = validated_data.pop('password', None)
        permissions = validated_data.pop('permissions', {})
        restaurant = validated_data.pop('restaurant', None)
        role = validated_data.pop('role', 'kassir')
        username = validated_data.pop('username')
        first_name = validated_data.pop('first_name', '')
        last_name = validated_data.pop('last_name', '')

        if password is None:
            password = 'password123'

        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=role
        )
        if restaurant:
            user.restaurant = restaurant
        user.permissions = permissions or {}
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        permissions = validated_data.pop('permissions', None)
        restaurant = validated_data.pop('restaurant', None)
        
        instance.username = validated_data.get('username', instance.username)
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.role = validated_data.get('role', instance.role)
        
        if password:
            instance.set_password(password)
        if permissions is not None:
            instance.permissions = permissions
        if restaurant is not None:
            instance.restaurant = restaurant
        instance.save()
        return instance


class CategorySerializer(serializers.ModelSerializer):
    parent_id = serializers.IntegerField(source='parent.id', read_only=True, allow_null=True)
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'parent', 'parent_id', 'color', 'icon', 'subcategories']
        read_only_fields = ['parent']
    
    def get_subcategories(self, obj):
        if obj.parent is None:  # Only main categories have subcategories
            return CategorySerializer(obj.subcategories.all(), many=True).data
        return []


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
    order_type_display = serializers.CharField(source='get_order_type_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'restaurant', 'table', 'table_number', 'order_type', 'order_type_display',
                  'delivery_name', 'delivery_phone', 'delivery_address', 'delivery_comment',
                  'payment_method', 'payment_method_display', 'payment_details',
                  'status', 'status_display', 'total', 'items', 'daily_number', 'created_at', 'updated_at']
        read_only_fields = ['total', 'daily_number', 'created_at', 'updated_at', 'restaurant']


class OrderCreateSerializer(serializers.Serializer):
    table_id = serializers.IntegerField(required=False, allow_null=True)
    order_type = serializers.ChoiceField(choices=Order.ORDER_TYPE_CHOICES, default='dine_in')
    delivery_name = serializers.CharField(required=False, allow_blank=True, default='')
    delivery_phone = serializers.CharField(required=False, allow_blank=True, default='')
    delivery_address = serializers.CharField(required=False, allow_blank=True, default='')
    delivery_comment = serializers.CharField(required=False, allow_blank=True, default='')
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_METHOD_CHOICES, default='cash')
    payment_details = serializers.ListField(child=serializers.DictField(), required=False, default=[])
    items = serializers.ListField(child=serializers.DictField())

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        table_id = validated_data.pop('table_id', None)
        user = self.context['request'].user
        restaurant = user.restaurant

        table = None
        if table_id:
            try:
                table = Table.objects.get(id=table_id, restaurant=restaurant)
            except Table.DoesNotExist:
                pass

        order = Order.objects.create(
            restaurant=restaurant,
            table=table,
            created_by=user,
            order_type=validated_data.get('order_type', 'dine_in'),
            delivery_name=validated_data.get('delivery_name', ''),
            delivery_phone=validated_data.get('delivery_phone', ''),
            delivery_address=validated_data.get('delivery_address', ''),
            delivery_comment=validated_data.get('delivery_comment', ''),
            payment_method=validated_data.get('payment_method', 'cash'),
            payment_details=validated_data.get('payment_details', []),
        )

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


class RefundSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    order_total = serializers.DecimalField(source='order.total', max_digits=12, decimal_places=0, read_only=True)
    created_by_name = serializers.CharField(source='created_by.first_name', read_only=True, default='')

    class Meta:
        model = Refund
        fields = ['id', 'order', 'order_id', 'order_total', 'restaurant', 'refund_amount', 'reason', 'created_at', 'created_by', 'created_by_name']
        read_only_fields = ['restaurant', 'created_at', 'created_by']


class ProductBriefSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default='')

    class Meta:
        model = Product
        fields = ['id', 'name', 'category', 'category_name', 'price']


class KitchenStationSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)
    printer_status = serializers.CharField(read_only=True)
    products = ProductBriefSerializer(many=True, read_only=True)
    product_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Product.objects.all(), write_only=True, source='products', required=False
    )

    class Meta:
        model = KitchenStation
        fields = [
            'id', 'name', 'description', 'color', 'printer_name', 'is_enabled',
            'restaurant', 'products', 'product_ids', 'product_count', 'printer_status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['restaurant', 'created_at', 'updated_at']


class PrintJobSerializer(serializers.ModelSerializer):
    station_name = serializers.CharField(source='station.name', read_only=True)
    order_id = serializers.IntegerField(source='order.id', read_only=True)

    class Meta:
        model = PrintJob
        fields = ['id', 'station', 'station_name', 'order', 'order_id', 'printer_name', 'status', 'items_json', 'created_at', 'printed_at']
        read_only_fields = ['created_at', 'printed_at']


class ArchiveOrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    table_number = serializers.IntegerField(source='table.number', read_only=True, default=None)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    order_type_display = serializers.CharField(source='get_order_type_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'table', 'table_number', 'order_type', 'order_type_display',
            'delivery_name', 'delivery_phone', 'delivery_address', 'delivery_comment',
            'payment_method', 'payment_method_display', 'payment_details',
            'status', 'status_display', 'total', 'items', 'daily_number', 'created_at', 'updated_at',
            'created_by', 'created_by_name'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            name = f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip()
            return name or obj.created_by.username
        return ''


class ArchiveSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArchiveSettings
        fields = ['id', 'restaurant', 'auto_archive_days', 'auto_delete_days', 'is_enabled', 'created_at', 'updated_at']
        read_only_fields = ['restaurant', 'created_at', 'updated_at']


class IngredientCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = IngredientCategory
        fields = ['id', 'name', 'restaurant']
        read_only_fields = ['restaurant']


class IngredientSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default='')
    unit_display = serializers.CharField(source='get_unit_display', read_only=True)
    is_low_stock = serializers.BooleanField(read_only=True)
    is_out_of_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Ingredient
        fields = [
            'id', 'name', 'category', 'category_name', 'unit', 'unit_display',
            'current_stock', 'minimum_stock', 'purchase_price', 'average_cost',
            'supplier', 'barcode', 'is_active', 'notes', 'restaurant',
            'is_low_stock', 'is_out_of_stock', 'created_at', 'updated_at'
        ]
        read_only_fields = ['restaurant', 'average_cost', 'created_at', 'updated_at']


class RecipeItemSerializer(serializers.ModelSerializer):
    ingredient_name = serializers.CharField(source='ingredient.name', read_only=True)
    ingredient_unit = serializers.CharField(source='ingredient.unit', read_only=True)

    class Meta:
        model = RecipeItem
        fields = ['id', 'ingredient', 'ingredient_name', 'ingredient_unit', 'quantity']
        read_only_fields = ['ingredient_name', 'ingredient_unit']


class RecipeSerializer(serializers.ModelSerializer):
    items = RecipeItemSerializer(many=True, read_only=False)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_id_val = serializers.IntegerField(source='product.id', read_only=True)

    class Meta:
        model = Recipe
        fields = ['id', 'product', 'product_name', 'product_id_val', 'restaurant', 'items', 'notes', 'created_at', 'updated_at']
        read_only_fields = ['restaurant', 'created_at', 'updated_at']

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        recipe = Recipe.objects.create(**validated_data)
        for item_data in items_data:
            RecipeItem.objects.create(recipe=recipe, **item_data)
        return recipe

    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        instance.notes = validated_data.get('notes', instance.notes)
        instance.save()
        if items_data is not None:
            instance.items.all().delete()
            for item_data in items_data:
                RecipeItem.objects.create(recipe=instance, **item_data)
        return instance


class PurchaseSerializer(serializers.ModelSerializer):
    ingredient_name = serializers.CharField(source='ingredient.name', read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Purchase
        fields = [
            'id', 'supplier', 'ingredient', 'ingredient_name', 'quantity', 'unit_price',
            'total_price', 'date', 'invoice_number', 'notes', 'restaurant',
            'created_by', 'created_by_name', 'created_at'
        ]
        read_only_fields = ['restaurant', 'total_price', 'created_by', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            name = f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip()
            return name or obj.created_by.username
        return ''


class StockMovementSerializer(serializers.ModelSerializer):
    ingredient_name = serializers.CharField(source='ingredient.name', read_only=True)
    movement_type_display = serializers.CharField(source='get_movement_type_display', read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockMovement
        fields = [
            'id', 'ingredient', 'ingredient_name', 'movement_type', 'movement_type_display',
            'quantity', 'reference', 'notes', 'restaurant', 'created_by', 'created_by_name', 'created_at'
        ]
        read_only_fields = ['restaurant', 'created_by', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            name = f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip()
            return name or obj.created_by.username
        return ''


class WasteSerializer(serializers.ModelSerializer):
    ingredient_name = serializers.CharField(source='ingredient.name', read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Waste
        fields = [
            'id', 'ingredient', 'ingredient_name', 'quantity', 'reason', 'date',
            'restaurant', 'created_by', 'created_by_name', 'created_at'
        ]
        read_only_fields = ['restaurant', 'created_by', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            name = f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip()
            return name or obj.created_by.username
        return ''


class StockAdjustmentSerializer(serializers.ModelSerializer):
    ingredient_name = serializers.CharField(source='ingredient.name', read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockAdjustment
        fields = [
            'id', 'ingredient', 'ingredient_name', 'previous_stock', 'new_stock',
            'difference', 'reason', 'date', 'restaurant', 'created_by', 'created_by_name', 'created_at'
        ]
        read_only_fields = ['restaurant', 'difference', 'created_by', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            name = f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip()
            return name or obj.created_by.username
        return ''


class CustomerDisplaySettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerDisplaySettings
        fields = [
            'id', 'restaurant', 'is_enabled', 'sound_enabled', 'voice_enabled',
            'voice_language', 'theme', 'font_size', 'show_logo', 'show_customer_name',
            'show_estimated_wait', 'max_orders_per_column', 'fullscreen', 'hide_cursor',
            'compact_mode', 'created_at', 'updated_at'
        ]
        read_only_fields = ['restaurant', 'created_at', 'updated_at']


class ReceiptSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReceiptSettings
        fields = [
            'id', 'restaurant', 'branch_name', 'logo', 'phone', 'phone_secondary',
            'address', 'website', 'email', 'instagram', 'telegram', 'tax_number',
            'currency', 'language',
            'show_logo', 'show_restaurant_name', 'show_branch', 'show_address',
            'show_phone', 'show_date', 'show_time', 'show_cashier', 'show_table_number',
            'show_guest_count', 'show_receipt_number', 'show_order_number',
            'show_qr_code', 'show_barcode', 'header_alignment',
            'thank_you_message', 'complaint_phone', 'footer_website',
            'footer_instagram', 'footer_telegram', 'return_policy',
            'powered_by_text', 'show_footer_divider',
            'printer_model', 'paper_width', 'character_width', 'print_density',
            'print_copies', 'auto_cut', 'open_cash_drawer', 'print_logo',
            'print_qr_code', 'print_barcode', 'character_encoding',
            'layout', 'font_size', 'line_spacing', 'receipt_width',
            'qr_type', 'qr_url',
            'show_payment_method', 'show_paid_amount', 'show_change',
            'show_discount', 'show_tax', 'show_subtotal', 'show_grand_total',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['restaurant', 'created_at', 'updated_at']


class PrinterSerializer(serializers.ModelSerializer):
    printer_type_display = serializers.CharField(source='get_printer_type_display', read_only=True)
    connection_type_display = serializers.CharField(source='get_connection_type_display', read_only=True)

    class Meta:
        model = Printer
        fields = [
            'id', 'restaurant', 'name', 'printer_type', 'printer_type_display',
            'connection_type', 'connection_type_display', 'address', 'port',
            'is_active', 'created_at'
        ]
        read_only_fields = ['restaurant', 'created_at']


class ProductPrinterSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    printer_name = serializers.CharField(source='printer.name', read_only=True)
    product_category = serializers.CharField(source='product.category.name', read_only=True, default=None)

    class Meta:
        model = ProductPrinter
        fields = ['id', 'restaurant', 'product', 'product_name', 'product_category', 'printer', 'printer_name', 'created_at']
        read_only_fields = ['restaurant', 'created_at']

