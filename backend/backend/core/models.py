from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta


class Restaurant(models.Model):
    name = models.CharField(max_length=200)
    logo = models.ImageField(upload_to='restaurants/logos/', blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    receipt_header = models.CharField(max_length=200, default='SWIFT POS')
    receipt_footer = models.CharField(max_length=200, default="Tashrifingiz uchun rahmat!")
    is_active = models.BooleanField(default=True)
    subscription_expires = models.DateTimeField(null=True, blank=True)
    max_users = models.IntegerField(default=10)
    max_products = models.IntegerField(default=100)
    grace_message = models.TextField(default="Obuna muddati tugash arafasida. Iltimos, obunani yangilang.")
    readonly_message = models.TextField(default="Obuna muddati tugagan. Faqat o'qish rejimi. Obunani yangilang.")
    blocked_message = models.TextField(default="Tizim bloklangan. Obunangiz muddati tugagan.")
    payment_info = models.TextField(blank=True, default="To'lov uchun: Card 8600 1234 5678 9012")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Restoran'
        verbose_name_plural = 'Restoranlar'

    def __str__(self):
        return self.name

    @property
    def subscription_status(self):
        if not self.is_active:
            return 'blocked'
        if not self.subscription_expires:
            return 'active'
        now = timezone.now()
        if self.subscription_expires > now:
            return 'active'
        days_expired = (now - self.subscription_expires).days
        if days_expired <= 3:
            return 'grace'
        elif days_expired <= 7:
            return 'readonly'
        else:
            return 'blocked'

    @property
    def days_until_blocked(self):
        if not self.subscription_expires:
            return None
        now = timezone.now()
        if self.subscription_expires > now:
            return None
        days_expired = (now - self.subscription_expires).days
        if days_expired <= 3:
            return 7 - days_expired
        elif days_expired <= 7:
            return 7 - days_expired
        return 0


class User(AbstractUser):
    ROLE_CHOICES = [
        ('superadmin', 'Super Admin'),
        ('owner', 'Ega'),
        ('admin', 'Admin'),
        ('kassir', 'Kassir'),
        ('oshxona', 'Oshxona xodimi'),
        ('buxgalter', 'Buxgalter'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='kassir')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, null=True, blank=True, related_name='users')
    permissions = models.JSONField(default=dict, blank=True)

    class Meta:
        verbose_name = 'Foydalanuvchi'
        verbose_name_plural = 'Foydalanuvchilar'


class Category(models.Model):
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='subcategories')
    name = models.CharField(max_length=100)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='categories')
    color = models.CharField(max_length=20, default='#FF5C35', help_text='Category color for UI')
    icon = models.CharField(max_length=50, default='utensils', help_text='Icon name for UI')

    class Meta:
        verbose_name = 'Kategoriya'
        verbose_name_plural = 'Kategoriyalar'
        unique_together = ['name', 'restaurant']

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=200)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='products')
    price = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Mahsulot'
        verbose_name_plural = 'Mahsulotlar'

    def __str__(self):
        return self.name


class Table(models.Model):
    number = models.IntegerField()
    name = models.CharField(max_length=50, blank=True)
    capacity = models.IntegerField(default=4)
    is_occupied = models.BooleanField(default=False)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='tables')

    class Meta:
        verbose_name = 'Stol'
        verbose_name_plural = 'Stollar'
        unique_together = ['number', 'restaurant']

    def __str__(self):
        return f'Stol {self.number}'


class Order(models.Model):
    ORDER_TYPE_CHOICES = [
        ('dine_in', 'Buyurtma (Stol)'),
        ('yandex', 'Yandex'),
        ('uzum', 'Uzum'),
        ('delivery', 'Yetkazib berish'),
    ]
    PAYMENT_METHOD_CHOICES = [
        ('cash', 'Naqd'),
        ('card', 'Karta'),
        ('click', 'Click'),
        ('payme', 'Payme'),
    ]
    STATUS_CHOICES = [
        ('new', 'Yangi'),
        ('preparing', 'Tayyorlanmoqda'),
        ('ready', 'Tayyor'),
        ('delivered', 'Topshirildi'),
        ('completed', 'Tugallangan'),
        ('cancelled', 'Bekor qilingan'),
    ]
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='orders')
    table = models.ForeignKey(Table, on_delete=models.SET_NULL, null=True, blank=True)
    order_type = models.CharField(max_length=20, choices=ORDER_TYPE_CHOICES, default='dine_in')
    delivery_name = models.CharField(max_length=200, blank=True, default='')
    delivery_phone = models.CharField(max_length=50, blank=True, default='')
    delivery_address = models.TextField(blank=True, default='')
    delivery_comment = models.TextField(blank=True, default='')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='cash')
    payment_details = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    total = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    daily_number = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name = 'Buyurtma'
        verbose_name_plural = 'Buyurtmalar'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.daily_number:
            today = self.created_at.date() if self.created_at else timezone.now().date()
            last_order = Order.objects.filter(
                restaurant=self.restaurant,
                created_at__date=today
            ).order_by('-daily_number').first()
            self.daily_number = (last_order.daily_number + 1) if last_order else 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f'Buyurtma #{self.daily_number}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    price = models.DecimalField(max_digits=12, decimal_places=0, default=0)

    class Meta:
        verbose_name = 'Buyurtma elementi'
        verbose_name_plural = 'Buyurtma elementlari'

    def __str__(self):
        return f'{self.product.name} x{self.quantity}'


class Expense(models.Model):
    name = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=0)
    date = models.DateField()
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='expenses')
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name = 'Xarajat'
        verbose_name_plural = 'Xarajatlar'
        ordering = ['-date']

    def __str__(self):
        return f'{self.name} - {self.amount}'


class Refund(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='refunds')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='refunds')
    refund_amount = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    reason = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name = 'Qaytarish'
        verbose_name_plural = 'Qaytarishlar'
        ordering = ['-created_at']

    def __str__(self):
        return f'Qaytarish #{self.id} - Buyurtma #{self.order_id}'


class Printer(models.Model):
    CONNECTION_TYPES = [
        ('network', 'Tarmoq (IP)'),
        ('usb', 'USB'),
    ]
    PRINTER_TYPES = [
        ('receipt', 'Kvitansiya'),
        ('kitchen', ' Oshxona'),
    ]
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='printers')
    name = models.CharField(max_length=100)
    printer_type = models.CharField(max_length=20, choices=PRINTER_TYPES, default='receipt')
    connection_type = models.CharField(max_length=20, choices=CONNECTION_TYPES, default='network')
    address = models.CharField(max_length=200, blank=True, help_text='IP address for network printers, or device path for USB')
    port = models.IntegerField(default=9100, help_text='Port for network printers (default 9100)')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Printer'
        verbose_name_plural = 'Printerlar'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.get_printer_type_display()})'


class ProductPrinter(models.Model):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='product_printers')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    printer = models.ForeignKey(Printer, on_delete=models.CASCADE, related_name='product_assignments')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Maxsulot-Printer'
        verbose_name_plural = 'Maxsulot-Printerlar'
        unique_together = ['product', 'printer']

    def __str__(self):
        return f'{self.product.name} → {self.printer.name}'


class KitchenStation(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')
    color = models.CharField(max_length=7, default='#E11D48')
    printer_name = models.CharField(max_length=200, blank=True, default='')
    is_enabled = models.BooleanField(default=True)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='kitchen_stations')
    products = models.ManyToManyField(Product, blank=True, related_name='kitchen_stations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Oshxona stantsiyasi'
        verbose_name_plural = 'Oshxona stantsiyalari'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.printer_name})'

    @property
    def product_count(self):
        return self.products.count()

    @property
    def printer_status(self):
        return 'online' if self.is_enabled else 'offline'


class PrintJob(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Kutilmoqda'),
        ('printing', 'Chop etilmoqda'),
        ('completed', 'Tugallangan'),
        ('failed', 'Xatolik'),
    ]
    station = models.ForeignKey(KitchenStation, on_delete=models.CASCADE, related_name='print_jobs')
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='print_jobs')
    printer_name = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    items_json = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    printed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Chop etish ishi'
        verbose_name_plural = 'Chop etish ishlari'
        ordering = ['-created_at']

    def __str__(self):
        return f'PrintJob #{self.id} - {self.station.name}'


class ArchiveSettings(models.Model):
    DELETE_OPTIONS = [
        (0, 'Hech qachon o\'chirish'),
        (90, '90 kun'),
        (180, '180 kun'),
        (365, '365 kun'),
    ]
    restaurant = models.OneToOneField(Restaurant, on_delete=models.CASCADE, related_name='archive_settings')
    auto_archive_days = models.IntegerField(default=30)
    auto_delete_days = models.IntegerField(default=0, choices=DELETE_OPTIONS)
    is_enabled = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Arxiv sozlamasi'
        verbose_name_plural = 'Arxiv sozlamalari'

    def __str__(self):
        return f'Archive Settings - {self.restaurant.name}'


class IngredientCategory(models.Model):
    name = models.CharField(max_length=100)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='ingredient_categories')

    class Meta:
        verbose_name = 'Ingredient kategoriyasi'
        verbose_name_plural = 'Ingredient kategoriyalari'
        unique_together = ['name', 'restaurant']

    def __str__(self):
        return self.name


class Ingredient(models.Model):
    UNIT_CHOICES = [
        ('kg', 'Kilogramm'),
        ('g', 'Gramm'),
        ('l', 'Litr'),
        ('ml', 'Millilitr'),
        ('pcs', 'Dona'),
        ('pack', 'Paket'),
        ('box', 'Quti'),
        ('bottle', 'Shisha'),
    ]
    name = models.CharField(max_length=200)
    category = models.ForeignKey(IngredientCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='ingredients')
    unit = models.CharField(max_length=10, choices=UNIT_CHOICES, default='kg')
    current_stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    minimum_stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    purchase_price = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    average_cost = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    supplier = models.CharField(max_length=200, blank=True, default='')
    barcode = models.CharField(max_length=100, blank=True, default='')
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True, default='')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='ingredients')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Ingredient'
        verbose_name_plural = 'Ingredientlar'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.current_stock} {self.unit})'

    @property
    def is_low_stock(self):
        return self.current_stock <= self.minimum_stock

    @property
    def is_out_of_stock(self):
        return self.current_stock <= 0


class Recipe(models.Model):
    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name='recipe')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='recipes')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Retsept'
        verbose_name_plural = 'Retseptlar'

    def __str__(self):
        return f'Retsept: {self.product.name}'


class RecipeItem(models.Model):
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name='items')
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        verbose_name = 'Retsept elementi'
        verbose_name_plural = 'Retsept elementlari'
        unique_together = ['recipe', 'ingredient']

    def __str__(self):
        return f'{self.ingredient.name}: {self.quantity} {self.ingredient.unit}'


class Purchase(models.Model):
    supplier = models.CharField(max_length=200, blank=True, default='')
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE, related_name='purchases')
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit_price = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    total_price = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    date = models.DateField()
    invoice_number = models.CharField(max_length=100, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='purchases')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Xarid'
        verbose_name_plural = 'Xaridlar'
        ordering = ['-date']

    def __str__(self):
        return f'{self.ingredient.name} x{self.quantity}'

    def save(self, *args, **kwargs):
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)


class StockMovement(models.Model):
    MOVEMENT_TYPES = [
        ('purchase', 'Xarid'),
        ('sale', 'Sotish'),
        ('waste', 'Chiqim'),
        ('adjustment', 'Tahrirlash'),
        ('transfer', 'Ko\'chirish'),
    ]
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE, related_name='movements')
    movement_type = models.CharField(max_length=20, choices=MOVEMENT_TYPES)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    reference = models.CharField(max_length=200, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='stock_movements')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Stock harakati'
        verbose_name_plural = 'Stock harakatlari'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.ingredient.name}: {self.movement_type} {self.quantity}'


class Waste(models.Model):
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE, related_name='wastes')
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    reason = models.TextField(blank=True, default='')
    date = models.DateField()
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='wastes')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Chiqim'
        verbose_name_plural = 'Chiqimlar'
        ordering = ['-date']

    def __str__(self):
        return f'{self.ingredient.name}: {self.quantity} chiqim'


class StockAdjustment(models.Model):
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE, related_name='adjustments')
    previous_stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    new_stock = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    difference = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    reason = models.TextField(blank=True, default='')
    date = models.DateField()
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='stock_adjustments')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Stock tahrirlash'
        verbose_name_plural = 'Stock tahrirlashlari'
        ordering = ['-date']

    def __str__(self):
        return f'{self.ingredient.name}: {self.previous_stock} → {self.new_stock}'


class CustomerDisplaySettings(models.Model):
    THEME_CHOICES = [
        ('dark', 'Qorong\'u'),
        ('light', 'Yorug\''),
    ]
    LANGUAGE_CHOICES = [
        ('uz', 'O\'zbekcha'),
        ('en', 'English'),
        ('ru', 'Русский'),
    ]
    FONT_SIZE_CHOICES = [
        ('normal', 'Oddiy'),
        ('large', 'Katta'),
        ('xlarge', 'Juda katta'),
    ]

    restaurant = models.OneToOneField(Restaurant, on_delete=models.CASCADE, related_name='display_settings')
    is_enabled = models.BooleanField(default=True)
    sound_enabled = models.BooleanField(default=True)
    voice_enabled = models.BooleanField(default=False)
    voice_language = models.CharField(max_length=5, choices=LANGUAGE_CHOICES, default='uz')
    theme = models.CharField(max_length=10, choices=THEME_CHOICES, default='dark')
    font_size = models.CharField(max_length=10, choices=FONT_SIZE_CHOICES, default='large')
    show_logo = models.BooleanField(default=True)
    show_customer_name = models.BooleanField(default=True)
    show_estimated_wait = models.BooleanField(default=False)
    max_orders_per_column = models.IntegerField(default=8)
    fullscreen = models.BooleanField(default=True)
    hide_cursor = models.BooleanField(default=True)
    compact_mode = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Mijoz displey sozlamasi'
        verbose_name_plural = 'Mijoz displey sozlamalari'

    def __str__(self):
        return f'Display Settings - {self.restaurant.name}'


class ReceiptSettings(models.Model):
    PAPER_WIDTH_CHOICES = [(58, '58mm'), (80, '80mm')]
    ALIGNMENT_CHOICES = [('left', 'Chap'), ('center', 'Markaz'), ('right', "O'ng")]
    LAYOUT_CHOICES = [('compact', 'Ixcham'), ('normal', 'Oddiy'), ('comfortable', 'Qulay')]
    ENCODING_CHOICES = [
        ('UTF-8', 'UTF-8'),
        ('CP1251', 'CP1251'),
        ('CP437', 'CP437'),
    ]

    restaurant = models.OneToOneField(Restaurant, on_delete=models.CASCADE, related_name='receipt_settings')

    branch_name = models.CharField(max_length=200, blank=True, default='')
    logo = models.ImageField(upload_to='receipt_logos/', blank=True, null=True)
    phone = models.CharField(max_length=30, blank=True, default='')
    phone_secondary = models.CharField(max_length=30, blank=True, default='')
    address = models.CharField(max_length=500, blank=True, default='')
    website = models.CharField(max_length=200, blank=True, default='')
    email = models.CharField(max_length=200, blank=True, default='')
    instagram = models.CharField(max_length=200, blank=True, default='')
    telegram = models.CharField(max_length=200, blank=True, default='')
    tax_number = models.CharField(max_length=50, blank=True, default='')
    currency = models.CharField(max_length=30, default="so'm")
    language = models.CharField(max_length=5, default='uz')

    show_logo = models.BooleanField(default=True)
    show_restaurant_name = models.BooleanField(default=True)
    show_branch = models.BooleanField(default=True)
    show_address = models.BooleanField(default=True)
    show_phone = models.BooleanField(default=True)
    show_date = models.BooleanField(default=True)
    show_time = models.BooleanField(default=True)
    show_cashier = models.BooleanField(default=True)
    show_table_number = models.BooleanField(default=True)
    show_guest_count = models.BooleanField(default=True)
    show_receipt_number = models.BooleanField(default=True)
    show_order_number = models.BooleanField(default=True)
    show_qr_code = models.BooleanField(default=False)
    show_barcode = models.BooleanField(default=False)
    header_alignment = models.CharField(max_length=10, choices=ALIGNMENT_CHOICES, default='center')

    thank_you_message = models.CharField(max_length=500, default="Xaridingiz uchun rahmat!")
    complaint_phone = models.CharField(max_length=30, blank=True, default='')
    footer_website = models.CharField(max_length=200, blank=True, default='')
    footer_instagram = models.CharField(max_length=200, blank=True, default='')
    footer_telegram = models.CharField(max_length=200, blank=True, default='')
    return_policy = models.TextField(blank=True, default='Chek qaytarish 24 soat ichida mumkin.')
    powered_by_text = models.CharField(max_length=200, blank=True, default='Powered by SWIFT POS')
    show_footer_divider = models.BooleanField(default=True)

    printer_model = models.CharField(max_length=100, default='XP-80T')
    paper_width = models.IntegerField(choices=PAPER_WIDTH_CHOICES, default=80)
    character_width = models.IntegerField(default=48)
    print_density = models.IntegerField(default=7)
    print_copies = models.IntegerField(default=1)
    auto_cut = models.BooleanField(default=True)
    open_cash_drawer = models.BooleanField(default=False)
    print_logo = models.BooleanField(default=True)
    print_qr_code = models.BooleanField(default=False)
    print_barcode = models.BooleanField(default=False)
    character_encoding = models.CharField(max_length=10, choices=ENCODING_CHOICES, default='UTF-8')

    layout = models.CharField(max_length=15, choices=LAYOUT_CHOICES, default='normal')
    font_size = models.IntegerField(default=12)
    line_spacing = models.IntegerField(default=4)
    receipt_width = models.IntegerField(default=80)

    qr_type = models.CharField(max_length=20, default='custom')
    qr_url = models.CharField(max_length=500, blank=True, default='')

    show_payment_method = models.BooleanField(default=True)
    show_paid_amount = models.BooleanField(default=True)
    show_change = models.BooleanField(default=True)
    show_discount = models.BooleanField(default=True)
    show_tax = models.BooleanField(default=True)
    show_subtotal = models.BooleanField(default=True)
    show_grand_total = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Chek sozlamasi'
        verbose_name_plural = 'Chek sozlamalari'

    def __str__(self):
        return f'Receipt Settings - {self.restaurant.name}'

