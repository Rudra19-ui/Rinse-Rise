from django.db import models


class Service(models.Model):
    class ServiceType(models.TextChoices):
        WASH_FOLD = 'wash_fold', 'Wash & Fold'
        WASH_IRON = 'wash_iron', 'Wash & Iron'
        DRY_CLEANING = 'dry_cleaning', 'Dry Cleaning'
        PREMIUM = 'premium', 'Premium Cleaning'
        EXPRESS = 'express', 'Express Service'

    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    service_type = models.CharField(max_length=20, choices=ServiceType.choices, unique=True)
    description = models.TextField(blank=True, default='')
    price_per_kg = models.DecimalField(max_digits=8, decimal_places=2)
    price_per_item = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    express_multiplier = models.DecimalField(max_digits=4, decimal_places=2, default=1.0)
    estimated_hours = models.PositiveIntegerField(default=48)
    is_active = models.BooleanField(default=True)
    icon = models.CharField(max_length=50, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['price_per_kg']

    def __str__(self):
        return self.name


class ClothCategory(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    weight_kg = models.DecimalField(max_digits=5, decimal_places=2, default=0.5)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'cloth categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class BusinessSettings(models.Model):
    business_name = models.CharField(max_length=200, default='Rinse & Rise')
    tagline = models.CharField(max_length=200, default='Rinse. Rise. Repeat.')
    email = models.EmailField(default='contact@rinseandrise.com')
    phone = models.CharField(max_length=20, default='+91 9876543210')
    address = models.TextField(default='')
    gst_number = models.CharField(max_length=50, blank=True, default='')
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=18.00)
    pickup_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    free_delivery_threshold = models.DecimalField(max_digits=10, decimal_places=2, default=500)
    operating_hours_start = models.TimeField(default='08:00')
    operating_hours_end = models.TimeField(default='20:00')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'business settings'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def get_settings(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.business_name


class PromoCode(models.Model):
    code = models.CharField(max_length=50, unique=True)
    description = models.CharField(max_length=255, blank=True, default='')
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_uses = models.PositiveIntegerField(null=True, blank=True)
    used_count = models.PositiveIntegerField(default=0)
    valid_from = models.DateTimeField()
    valid_until = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_valid(self):
        from django.utils import timezone
        now = timezone.now()
        if not self.is_active:
            return False
        if now < self.valid_from or now > self.valid_until:
            return False
        if self.max_uses and self.used_count >= self.max_uses:
            return False
        return True

    def __str__(self):
        return self.code
