from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Restaurant, User, Category, Product, Table, Order, OrderItem, Expense


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'is_active', 'created_at']


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'first_name', 'last_name', 'role', 'restaurant']
    list_filter = ['role', 'restaurant']
    fieldsets = UserAdmin.fieldsets + (
        ('Rollar', {'fields': ('role', 'restaurant')}),
    )


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'restaurant']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'is_active', 'restaurant']
    list_filter = ['category', 'is_active', 'restaurant']


@admin.register(Table)
class TableAdmin(admin.ModelAdmin):
    list_display = ['number', 'capacity', 'is_occupied', 'restaurant']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'table', 'status', 'total', 'restaurant', 'created_at']
    list_filter = ['status', 'restaurant']


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'product', 'quantity', 'price']


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['name', 'amount', 'date', 'restaurant']
