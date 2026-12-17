from datetime import date as dt_date
from rest_framework import serializers
from .models import Trip, Expense


class TripSerializer(serializers.ModelSerializer):
    total_spent = serializers.SerializerMethodField()
    buffer_amount = serializers.SerializerMethodField()
    spendable_budget = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    spendable_remaining = serializers.SerializerMethodField()
    per_person_budget = serializers.SerializerMethodField()
    per_person_spent = serializers.SerializerMethodField()
    days_total = serializers.SerializerMethodField()
    daily_budget = serializers.SerializerMethodField()
    pace_status = serializers.SerializerMethodField()

    class Meta:
        model = Trip
        fields = [
            'id',
            'name',
            'budget',
            'start_date',
            'end_date',
            'currency',
            'travelers',
            'trip_style',
            'emergency_buffer_pct',
            'total_spent',
            'buffer_amount',
            'spendable_budget',
            'remaining',
            'spendable_remaining',
            'per_person_budget',
            'per_person_spent',
            'days_total',
            'daily_budget',
            'pace_status',
        ]

    def validate_budget(self, value):
        if value <= 0:
            raise serializers.ValidationError("Budget must be greater than 0.")
        return value

    def validate_travelers(self, value):
        if value < 1 or value > 50:
            raise serializers.ValidationError("Travelers count must be between 1 and 50.")
        return value

    def validate_emergency_buffer_pct(self, value):
        if value < 0 or value > 50:
            raise serializers.ValidationError("Emergency buffer must be between 0% and 50%.")
        return value

    def validate(self, attrs):
        start = attrs.get('start_date', getattr(self.instance, 'start_date', None))
        end = attrs.get('end_date', getattr(self.instance, 'end_date', None))
        if start and end and end < start:
            raise serializers.ValidationError("End date cannot be before start date.")
        return attrs

    def _spent_for_trip(self, obj):
        if hasattr(obj, '_cached_spent'):
            return obj._cached_spent
        spent = sum(e.amount for e in obj.expenses.all())
        obj._cached_spent = round(spent, 2)
        return obj._cached_spent

    def get_total_spent(self, obj):
        return self._spent_for_trip(obj)

    def get_buffer_amount(self, obj):
        return round(obj.budget * (obj.emergency_buffer_pct or 0) / 100.0, 2)

    def get_spendable_budget(self, obj):
        return round(obj.budget - self.get_buffer_amount(obj), 2)

    def get_remaining(self, obj):
        return round(obj.budget - self._spent_for_trip(obj), 2)

    def get_spendable_remaining(self, obj):
        return round(self.get_spendable_budget(obj) - self._spent_for_trip(obj), 2)

    def get_per_person_budget(self, obj):
        return round(obj.budget / max(obj.travelers or 1, 1), 2)

    def get_per_person_spent(self, obj):
        return round(self._spent_for_trip(obj) / max(obj.travelers or 1, 1), 2)

    def get_days_total(self, obj):
        if obj.start_date and obj.end_date and obj.end_date >= obj.start_date:
            return (obj.end_date - obj.start_date).days + 1
        return None

    def get_daily_budget(self, obj):
        days = self.get_days_total(obj)
        if not days:
            return None
        return round(self.get_spendable_budget(obj) / days, 2)

    def get_pace_status(self, obj):
        spent = self._spent_for_trip(obj)
        spendable = self.get_spendable_budget(obj)
        if spent > obj.budget:
            return 'Over Budget'
        if spent > spendable:
            return 'In Cushion'
        days = self.get_days_total(obj)
        if days and obj.start_date and obj.end_date:
            today = dt_date.today()
            if today < obj.start_date:
                return 'Upcoming'
            elapsed = min(days, max(1, (today - obj.start_date).days + 1))
            time_ratio = elapsed / days
            spend_ratio = spent / spendable if spendable > 0 else 1
            if spend_ratio > time_ratio + 0.15:
                return 'Fast Pace'
        return 'On Track'


class ExpenseSerializer(serializers.ModelSerializer):
    trip_name = serializers.CharField(source='trip.name', read_only=True)
    trip_currency = serializers.CharField(source='trip.currency', read_only=True)

    class Meta:
        model = Expense
        fields = [
            'id',
            'trip',
            'trip_name',
            'trip_currency',
            'title',
            'category',
            'amount',
            'spend_type',
            'date',
            'paid_by',
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Expense amount must be greater than 0.")
        return value

    def validate_trip(self, value):
        request = self.context.get('request')
        if request and request.user and value.user_id != request.user.id:
            raise serializers.ValidationError("You do not have permission to add expenses to this trip.")
        return value
