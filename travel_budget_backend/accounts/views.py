from datetime import date, timedelta
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from planner.models import Trip, Expense
from .serializers import RegisterSerializer


def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def _seed_demo_data(user):
    if user.trips.exists():
        return
    today = date.today()
    goa = Trip.objects.create(
        user=user,
        name='Goa Coastal Escape',
        budget=42000,
        start_date=today - timedelta(days=1),
        end_date=today + timedelta(days=4),
        currency='INR',
        travelers=3,
        trip_style='Weekend',
        emergency_buffer_pct=10,
    )
    tokyo = Trip.objects.create(
        user=user,
        name='Tokyo Ramen Run',
        budget=2400,
        start_date=today + timedelta(days=20),
        end_date=today + timedelta(days=27),
        currency='USD',
        travelers=2,
        trip_style='Balanced',
        emergency_buffer_pct=12,
    )
    Expense.objects.bulk_create([
        Expense(
            trip=goa,
            title='Beachfront Villa Deposit',
            category='Stay',
            amount=14500,
            spend_type='Essential',
            date=today - timedelta(days=1),
            paid_by='Aarav',
        ),
        Expense(
            trip=goa,
            title='Scooter Rentals & Fuel',
            category='Transport',
            amount=2800,
            spend_type='Essential',
            date=today,
            paid_by='Maya',
        ),
        Expense(
            trip=goa,
            title='Sunset Kayaking & Snorkel',
            category='Other',
            amount=4200,
            spend_type='Experience',
            date=today,
            paid_by='Aarav',
        ),
        Expense(
            trip=goa,
            title='Seafood Shack Dinner',
            category='Food',
            amount=3600,
            spend_type='Splurge',
            date=today,
            paid_by='Rohan',
        ),
        Expense(
            trip=tokyo,
            title='Shinkansen Rail Pass',
            category='Transport',
            amount=420,
            spend_type='Essential',
            date=today,
            paid_by='You',
        ),
        Expense(
            trip=tokyo,
            title='TeamLab Planets Tickets',
            category='Other',
            amount=95,
            spend_type='Experience',
            date=today,
            paid_by='You',
        ),
    ])


@api_view(['POST'])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        tokens = get_tokens(user)
        return Response({
            "message": "User registered successfully",
            "tokens": tokens,
            "user": {"name": user.first_name, "email": user.email},
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def login_user(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {"error": "Email and password required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=email, password=password)
    if user is not None:
        tokens = get_tokens(user)
        return Response({
            "message": "Login successful",
            "tokens": tokens,
            "user": {"name": user.first_name, "email": user.email},
        })

    return Response(
        {"error": "Invalid email or password"},
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(['POST'])
def demo_login(request):
    demo_email = 'demo@travelwise.app'
    user, created = User.objects.get_or_create(
        username=demo_email,
        defaults={
            'email': demo_email,
            'first_name': 'Alex Wanderer',
        },
    )
    if created:
        user.set_unusable_password()
        user.save()
    _seed_demo_data(user)
    tokens = get_tokens(user)
    return Response({
        "message": "Demo login successful",
        "tokens": tokens,
        "user": {"name": user.first_name, "email": user.email, "is_demo": True},
    })


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    user = request.user
    if request.method == 'PATCH':
        name = (request.data.get("name") or "").strip()
        if not name:
            return Response({"error": "Name cannot be empty"}, status=status.HTTP_400_BAD_REQUEST)
        user.first_name = name[:150]
        user.save(update_fields=['first_name'])
    return Response({
        "name": user.first_name,
        "email": user.email,
        "is_demo": user.email == 'demo@travelwise.app',
    })


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_account(request):
    user = request.user
    user.delete()
    return Response({"message": "Account deleted successfully"})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    if user.email == 'demo@travelwise.app':
        return Response({"error": "Password change is disabled for the shared demo account."}, status=status.HTTP_400_BAD_REQUEST)

    old_password = request.data.get("old_password") or ""
    new_password = request.data.get("new_password") or ""

    if not user.check_password(old_password):
        return Response({"error": "Old password is incorrect"}, status=status.HTTP_400_BAD_REQUEST)

    if len(new_password) < 6:
        return Response({"error": "Password must be at least 6 characters"}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save()

    return Response({"message": "Password updated successfully"})
