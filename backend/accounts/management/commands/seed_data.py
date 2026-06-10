from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta, date

from accounts.models import CustomerProfile, Address
from services.models import Service, ClothCategory, BusinessSettings, PromoCode
from inventory.models import Inventory
from employees.models import Employee

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed initial data for Rinse & Rise'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        BusinessSettings.get_settings()

        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@rinseandrise.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS('Created admin user (admin / admin123)'))

        demo_user, created = User.objects.get_or_create(
            phone='9876543210',
            defaults={
                'username': 'demo_customer',
                'email': 'demo@rinseandrise.com',
                'first_name': 'Sarah',
                'last_name': 'Johnson',
                'role': User.Role.CUSTOMER,
            },
        )
        if created:
            demo_user.set_password('demo123')
            demo_user.save()
        profile, _ = CustomerProfile.objects.get_or_create(
            user=demo_user,
            defaults={'referral_code': 'RISE30', 'wallet_balance': 2450, 'loyalty_points': 1250},
        )

        Address.objects.get_or_create(
            customer=demo_user,
            address_line1='123 Park Avenue',
            defaults={
                'label': 'home',
                'full_name': 'Sarah Johnson',
                'phone': '9876543210',
                'city': 'Mumbai',
                'state': 'Maharashtra',
                'postal_code': '400001',
                'is_default': True,
                'latitude': 19.0760,
                'longitude': 72.8777,
            },
        )

        services_data = [
            ('wash_fold', 'Wash & Fold', 99, 48),
            ('wash_iron', 'Wash & Iron', 149, 48),
            ('dry_cleaning', 'Dry Cleaning', 199, 72),
            ('premium', 'Premium Cleaning', 299, 72),
            ('express', 'Express Service', 179, 12),
        ]
        for stype, name, price, hours in services_data:
            Service.objects.get_or_create(
                service_type=stype,
                defaults={
                    'name': name,
                    'slug': stype.replace('_', '-'),
                    'price_per_kg': price,
                    'price_per_item': price,
                    'estimated_hours': hours,
                    'express_multiplier': 1.5 if stype == 'express' else 1.0,
                },
            )

        categories = ['Shirts', 'Pants', 'T-Shirts', 'Jeans', 'Dresses', 'Bedsheets']
        for cat in categories:
            ClothCategory.objects.get_or_create(
                slug=cat.lower().replace('-', '').replace(' ', '-'),
                defaults={'name': cat},
            )

        PromoCode.objects.get_or_create(
            code='RISE30',
            defaults={
                'description': '30% off first 3 orders',
                'discount_percent': 30,
                'valid_from': timezone.now() - timedelta(days=1),
                'valid_until': timezone.now() + timedelta(days=30),
            },
        )

        inventory_items = [
            ('Detergent Premium', 'detergent', 'DET-001', 50, 'kg'),
            ('Packaging Bags', 'packaging', 'PKG-001', 200, 'pieces'),
            ('Hangers', 'hangers', 'HNG-001', 500, 'pieces'),
            ('Dry Clean Chemical', 'chemicals', 'CHM-001', 20, 'liters'),
        ]
        for name, itype, sku, qty, unit in inventory_items:
            Inventory.objects.get_or_create(
                sku=sku,
                defaults={
                    'name': name,
                    'item_type': itype,
                    'quantity': qty,
                    'unit': unit,
                    'low_stock_threshold': 10,
                },
            )

        pickup_agent_user, _ = User.objects.get_or_create(
            username='pickup_agent',
            defaults={
                'email': 'pickup@rinseandrise.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'phone': '9876543211',
                'role': User.Role.EMPLOYEE,
            },
        )
        Employee.objects.get_or_create(
            user=pickup_agent_user,
            defaults={
                'employee_type': 'pickup_agent',
                'employee_id': 'EMP001',
                'hire_date': date.today(),
            },
        )

        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
