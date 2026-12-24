from django.conf import settings
from google import genai
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Trip, Expense
from .serializers import TripSerializer, ExpenseSerializer


class TripViewSet(viewsets.ModelViewSet):
    serializer_class = TripSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Trip.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Expense.objects.filter(trip__user=self.request.user)

        trip_id = self.request.query_params.get('trip')
        if trip_id:
            queryset = queryset.filter(trip_id=trip_id)

        return queryset

    def perform_create(self, serializer):
        serializer.save()


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def travel_chat(request):
    message = (request.data.get('message') or '').strip()
    if not message:
        return Response({'error': 'Message is required'}, status=400)

    if not settings.GEMINI_API_KEY:
        return Response({'error': 'GEMINI_API_KEY is not configured'}, status=500)

    trips = list(
        Trip.objects.filter(user=request.user).values(
            'name', 'budget', 'start_date', 'end_date'
        )
    )
    expenses = list(
        Expense.objects.filter(trip__user=request.user).values(
            'trip__name', 'category', 'amount'
        )
    )

    prompt = (
        "You are TravelWise AI, a concise and helpful travel budget assistant.\n"
        f"User's Trips: {trips}\n"
        f"User's Expenses: {expenses}\n"
        "Use INR (₹) when referring to their budgets/expenses. "
        "If they ask general travel questions, answer helpfully.\n\n"
        f"User question: {message}"
    )

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        result = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        return Response({'reply': result.text})
    except Exception as exc:
        return Response({'error': str(exc)}, status=500)