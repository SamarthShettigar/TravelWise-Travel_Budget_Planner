from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Trip, Expense
from .serializers import TripSerializer, ExpenseSerializer


class TripViewSet(viewsets.ModelViewSet):
    serializer_class = TripSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Trip.objects.filter(user=self.request.user).prefetch_related('expenses')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Expense.objects.filter(trip__user=self.request.user).select_related('trip')

        trip_id = self.request.query_params.get('trip')
        if trip_id:
            queryset = queryset.filter(trip_id=trip_id)

        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category__iexact=category)

        spend_type = self.request.query_params.get('spend_type')
        if spend_type:
            queryset = queryset.filter(spend_type__iexact=spend_type)

        return queryset
