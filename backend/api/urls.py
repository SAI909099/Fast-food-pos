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
router.register(r'expenses', views.ExpenseViewSet)
router.register(r'restaurants', views.RestaurantViewSet)

urlpatterns = [
    path('auth/login/', views.login_view, name='login'),
    path('auth/register/', views.register_view, name='register'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/subscription/', views.subscription_check_view, name='subscription_check'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('accounting/', views.accounting_view, name='accounting'),
    path('reports/', views.reports_view, name='reports'),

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
