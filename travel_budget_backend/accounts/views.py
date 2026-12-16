from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated

# Generate JWT Token
def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

# Register API
@api_view(['POST'])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()
        tokens = get_tokens(user)

        return Response({
            "message": "User registered successfully",
            "tokens": tokens
        })

    # 🔥 ADD THIS LINE
    print("REGISTER ERRORS:", serializer.errors)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    user = request.user
    return Response({
        "name": user.first_name,
        "email": user.email,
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

    old_password = request.data.get("old_password")
    new_password = request.data.get("new_password")

    # Check old password
    if not user.check_password(old_password):
        return Response({"error": "Old password is incorrect"}, status=400)

    # Validate new password
    if len(new_password) < 6:
        return Response({"error": "Password must be at least 6 characters"}, status=400)

    user.set_password(new_password)
    user.save()

    return Response({"message": "Password updated successfully"})

@api_view(['POST'])
def login_user(request):

    print("REQUEST:", request.data)

    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {"error": "Email and password required"},
            status=400
        )

    user = authenticate(
        username=email,
        password=password
    )

    print("AUTH USER:", user)

    if user is not None:
        tokens = get_tokens(user)

        return Response({
            "message": "Login successful",
            "tokens": tokens
        })

    return Response({
        "error": "Invalid email or password"
    }, status=400)

