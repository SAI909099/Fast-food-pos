from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta


class Restaurant(models.Model):
    name = models.CharField(max_length=200)
    logo = models.ImageField(upload_to='restaurants/logos/', blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    receipt_header = models.CharField(max_length=200, default='FAST FOOD')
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

    class Meta:
        verbose_name = 'Foydalanuvchi'
        verbose_name_plural = 'Foydalanuvchilar'


class Category(models.Model):
    name = models.CharField(max_length=100)
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='categories')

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
    STATUS_CHOICES = [
        ('new', 'Yangi'),
        ('preparing', 'Tayyorlanmoqda'),
        ('ready', 'Tayyor'),
        ('completed', 'Tugallangan'),
        ('cancelled', 'Bekor qilingan'),
    ]
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='orders')
    table = models.ForeignKey(Table, on_delete=models.SET_NULL, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    total = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name = 'Buyurtma'
        verbose_name_plural = 'Buyurtmalar'
        ordering = ['-created_at']

    def __str__(self):
        return f'Buyurtma #{self.id}'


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
