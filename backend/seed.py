import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
django.setup()

from core.models import Restaurant, User, Category, Product, Table

# Create demo restaurants
restaurant, _ = Restaurant.objects.get_or_create(
    name='FAST FOOD',
    defaults={
        'phone': '+998 90 123 45 67',
        'address': "Toshkent, Amiraliyev ko'chasi 15",
        'receipt_header': 'FAST FOOD',
        'receipt_footer': 'Tashrifingiz uchun rahmat!',
    }
)
print(f'Restaurant: {restaurant.name}')

restaurant2, _ = Restaurant.objects.get_or_create(
    name='PIZZA HOUSE',
    defaults={
        'phone': '+998 91 234 56 78',
        'address': "Toshkent, Buyuk Ipak Yo'li 42",
        'receipt_header': 'PIZZA HOUSE',
        'receipt_footer': 'Yangi taomlar bilan kelajakda ko\'rishguncha!',
    }
)
print(f'Restaurant: {restaurant2.name}')

# Create superadmin
if not User.objects.filter(username='superadmin').exists():
    User.objects.create_superuser(
        username='superadmin',
        password='superadmin123',
        first_name='Super',
        last_name='Admin',
        role='superadmin',
        email='admin@pos.uz',
    )
    print('User: superadmin (superadmin123)')

# Create users for restaurant 1
users_data = [
    ('admin', 'Admin', 'Adminov', 'admin', 'admin123', restaurant),
    ('kassir1', 'Sardor', 'Karimov', 'kassir', 'kassir123', restaurant),
    ('oshxona1', 'Bobur', 'Aliyev', 'oshxona', 'oshxona123', restaurant),
    ('buxgalter1', 'Nilufar', 'Rahimova', 'buxgalter', 'buxgalter123', restaurant),
    ('owner1', 'Jasur', 'Toshmatov', 'owner', 'owner123', restaurant),
]

for uname, first, last, role, pwd, rest in users_data:
    if not User.objects.filter(username=uname).exists():
        User.objects.create_user(
            username=uname, first_name=first, last_name=last,
            role=role, password=pwd, restaurant=rest
        )
        print(f'User: {uname}')

# Create users for restaurant 2
users_data2 = [
    ('admin2', 'Akbar', 'Karimov', 'admin', 'admin123', restaurant2),
    ('kassir2', 'Dilshod', 'Rahimov', 'kassir', 'kassir123', restaurant2),
    ('oshxona2', 'Sardor', 'Aliyev', 'oshxona', 'oshxona123', restaurant2),
    ('owner2', 'Oybek', 'Abdullayev', 'owner', 'owner123', restaurant2),
]

for uname, first, last, role, pwd, rest in users_data2:
    if not User.objects.filter(username=uname).exists():
        User.objects.create_user(
            username=uname, first_name=first, last_name=last,
            role=role, password=pwd, restaurant=rest
        )
        print(f'User: {uname}')

# Create categories
categories_data = ['Burger', 'Hot Dog', 'Pizza', 'Ichimliklar', 'Combo', 'Shirinliklar']
cats = {}
for name in categories_data:
    cat, _ = Category.objects.get_or_create(name=name, restaurant=restaurant)
    cats[name] = cat
    print(f'Category: {name}')

# Create products
products = [
    ('Burger Classic', 'Burger', 45000),
    ('Burger Double', 'Burger', 65000),
    ('Cheese Burger', 'Burger', 55000),
    ('Chicken Burger', 'Burger', 50000),
    ('Hot Dog Classic', 'Hot Dog', 30000),
    ('Hot Dog with Cheese', 'Hot Dog', 40000),
    ('Mega Hot Dog', 'Hot Dog', 50000),
    ('Pizza Margherita', 'Pizza', 75000),
    ('Pizza Pepperoni', 'Pizza', 85000),
    ('Pizza Four Cheese', 'Pizza', 90000),
    ('Cola', 'Ichimliklar', 10000),
    ('Fanta', 'Ichimliklar', 10000),
    ('Sprite', 'Ichimliklar', 10000),
    ('Sharbat', 'Ichimliklar', 15000),
    ('Combo 1', 'Combo', 85000),
    ('Combo 2', 'Combo', 95000),
    ('Mega Combo', 'Combo', 120000),
    ('Lavash', 'Shirinliklar', 35000),
    ('Milkshake', 'Shirinliklar', 25000),
    ('Sundae', 'Shirinliklar', 20000),
]

for name, cat_name, price in products:
    Product.objects.get_or_create(
        name=name, category=cats[cat_name],
        restaurant=restaurant, defaults={'price': price}
    )
    print(f'Product: {name}')

# Create tables
for i in range(1, 11):
    Table.objects.get_or_create(number=i, restaurant=restaurant, defaults={'capacity': 4})
print('Tables created: 1-10')

# Create tables for restaurant 2
for i in range(1, 8):
    Table.objects.get_or_create(number=i, restaurant=restaurant2, defaults={'capacity': 4})
print('Tables created for PIZZA HOUSE: 1-7')

# Create some sample orders for restaurant 2
from core.models import Order, OrderItem
from decimal import Decimal
import random

cats2 = {}
for name in categories_data:
    cat, _ = Category.objects.get_or_create(name=name, restaurant=restaurant2)
    cats2[name] = cat

pizza_products = [
    ('Margherita', 'Pizza', 65000),
    ('Pepperoni', 'Pizza', 75000),
    ('Four Cheese', 'Pizza', 85000),
    ('Hawaiian', 'Pizza', 80000),
    ('Veggie', 'Pizza', 70000),
    ('Cola', 'Ichimliklar', 10000),
    ('Fanta', 'Ichimliklar', 10000),
    ('Garlic Bread', 'Shirinliklar', 25000),
]

for name, cat_name, price in pizza_products:
    Product.objects.get_or_create(
        name=name, category=cats2[cat_name],
        restaurant=restaurant2, defaults={'price': price}
    )

prods2 = list(Product.objects.filter(restaurant=restaurant2))
tables2 = list(Table.objects.filter(restaurant=restaurant2))

from django.utils import timezone
from datetime import timedelta

for i in range(15):
    days_ago = random.randint(0, 30)
    order_date = timezone.now() - timedelta(days=days_ago, hours=random.randint(0, 12))
    table = random.choice(tables2) if tables2 else None
    order = Order.objects.create(
        restaurant=restaurant2,
        table=table,
        status='completed',
        created_at=order_date,
    )
    total = 0
    for _ in range(random.randint(1, 4)):
        prod = random.choice(prods2)
        qty = random.randint(1, 3)
        price = prod.price * qty
        OrderItem.objects.create(order=order, product=prod, quantity=qty, price=price)
        total += price
    order.total = total
    order.save()

print('Sample orders created for PIZZA HOUSE')
print('Seed completed!')
