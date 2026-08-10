# Fast Food POS System

Multi-restaurant Fast Food POS SaaS system with Django REST backend + React frontend.

## Features

- Multi-restaurant data isolation
- JWT authentication with role-based access (Super Admin, Owner, Admin, Kassir, Oshxona, Buxgalter)
- Super Admin panel with restaurant/user management, analytics, subscription control
- Real-time kitchen display (WebSocket)
- Receipt printing support
- Subscription enforcement (Grace Period + Read-Only model)
- All UI in Uzbek language, currency in so'm

## Tech Stack

**Backend:** Django 6, DRF, SimpleJWT, Channels, Daphne, SQLite (dev) / PostgreSQL (prod)

**Frontend:** React 19, Vite, Tailwind CSS 4, Recharts, Lucide Icons

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python seed.py
python manage.py runserver
``` 

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts

| Username | Password | Role | Restaurant |
|----------|----------|------|------------|
| superadmin | superadmin123 | Super Admin | - |
| admin | admin123 | Admin | Giraffaa |
| owner1 | owner123 | Owner | FAST FOOD |
| kassir1 | kassir123 | Kassir | Giraffaa |
| admin2 | admin123 | Admin | PIZZA HOUSE |
| kassir2 | kassir123 | Kassir | PIZZA HOUSE |

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

```
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
```

## License

Private
