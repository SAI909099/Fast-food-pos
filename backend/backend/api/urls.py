from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views
from . import super_views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet)
router.register(r'products', views.ProductViewSet)
router.register(r'tables', views.TableViewSet)
router.register(r'orders', views.OrderViewSet)
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'expenses', views.ExpenseViewSet)
router.register(r'restaurants', views.RestaurantViewSet)
router.register(r'kitchen-stations', views.KitchenStationViewSet)
router.register(r'print-jobs', views.PrintJobViewSet)
router.register(r'archive', views.ArchiveViewSet, basename='archive')
router.register(r'ingredient-categories', views.IngredientCategoryViewSet, basename='ingredient-category')
router.register(r'ingredients', views.IngredientViewSet, basename='ingredient')
router.register(r'recipes', views.RecipeViewSet, basename='recipe')
router.register(r'purchases', views.PurchaseViewSet, basename='purchase')
router.register(r'wastes', views.WasteViewSet, basename='waste')
router.register(r'stock-adjustments', views.StockAdjustmentViewSet, basename='stock-adjustment')
router.register(r'stock-movements', views.StockMovementViewSet, basename='stock-movement')

urlpatterns = [
    path('auth/login/', views.login_view, name='login'),
    path('auth/register/', views.register_view, name='register'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/subscription/', views.subscription_check_view, name='subscription_check'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('accounting/', views.accounting_view, name='accounting'),
    path('reports/', views.reports_view, name='reports'),
    path('payment-methods/', views.payment_methods_view, name='payment_methods'),
    path('inventory/dashboard/', views.inventory_dashboard, name='inventory_dashboard'),
    path('inventory/reports/', views.inventory_reports, name='inventory_reports'),
    path('customer-display/settings/', views.customer_display_settings, name='customer_display_settings'),
    path('customer-display/orders/', views.customer_display_orders, name='customer_display_orders'),
    path('receipt-settings/', views.receipt_settings_view, name='receipt_settings'),
    path('printers/', views.printer_list_create, name='printer_list_create'),
    path('printers/<int:pk>/', views.printer_detail, name='printer_detail'),
    path('product-printers/', views.product_printer_list_create, name='product_printer_list_create'),
    path('product-printers/<int:pk>/', views.product_printer_detail, name='product_printer_detail'),
    path('products-for-printer/', views.products_for_printer_assignment, name='products_for_printer'),
    path('scan-printers/', views.scan_printers, name='scan_printers'),
    path('test-print/', views.test_print, name='test_print'),

    path('super/dashboard/', super_views.super_dashboard, name='super_dashboard'),
    path('super/restaurants/', super_views.super_restaurants_list, name='super_restaurants_list'),
    path('super/restaurants/<int:pk>/', super_views.super_restaurant_detail, name='super_restaurant_detail'),
    path('super/restaurants/<int:pk>/toggle/', super_views.super_restaurant_toggle, name='super_restaurant_toggle'),
    path('super/users/', super_views.super_users_list, name='super_users_list'),
    path('super/users/create/', super_views.super_create_user, name='super_create_user'),
    path('super/users/<int:pk>/', super_views.super_user_detail, name='super_user_detail'),
    path('super/users/<int:pk>/toggle/', super_views.super_user_toggle, name='super_user_toggle'),
    path('super/analytics/', super_views.super_analytics, name='super_analytics'),
    path('super/subscriptions/', super_views.super_subscriptions, name='super_subscriptions'),

    path('', include(router.urls)),
]
