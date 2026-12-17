from django.contrib.auth.models import User
from django.db import models


class Trip(models.Model):
    CURRENCY_CHOICES = [
        ('INR', 'INR (₹)'),
        ('USD', 'USD ($)'),
        ('EUR', 'EUR (€)'),
        ('GBP', 'GBP (£)'),
        ('JPY', 'JPY (¥)'),
        ('AED', 'AED (د.إ)'),
        ('THB', 'THB (฿)'),
        ('SGD', 'SGD (S$)'),
    ]

    STYLE_CHOICES = [
        ('Backpacker', 'Backpacker'),
        ('Balanced', 'Balanced'),
        ('Weekend', 'Weekend Escape'),
        ('Luxury', 'Luxury'),
        ('Workation', 'Workation'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='trips')
    name = models.CharField(max_length=100)
    budget = models.FloatField()
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    currency = models.CharField(max_length=8, choices=CURRENCY_CHOICES, default='INR')
    travelers = models.PositiveIntegerField(default=1)
    trip_style = models.CharField(max_length=30, choices=STYLE_CHOICES, default='Balanced')
    emergency_buffer_pct = models.PositiveIntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    class Meta:
        ordering = ['start_date', '-id']

    def __str__(self):
        return self.name


class Expense(models.Model):
    SPEND_TYPE_CHOICES = [
        ('Essential', 'Essential'),
        ('Experience', 'Experience'),
        ('Splurge', 'Splurge'),
    ]

    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='expenses')
    category = models.CharField(max_length=50)
    amount = models.FloatField()
    title = models.CharField(max_length=120, blank=True, default='')
    spend_type = models.CharField(max_length=20, choices=SPEND_TYPE_CHOICES, default='Essential')
    date = models.DateField(null=True, blank=True)
    paid_by = models.CharField(max_length=60, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    class Meta:
        ordering = ['-date', '-id']

    def __str__(self):
        return f"{self.category} - {self.amount}"
