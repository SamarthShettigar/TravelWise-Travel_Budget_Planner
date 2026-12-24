from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TripViewSet, ExpenseViewSet, travel_chat

router = DefaultRouter()
router.register('trips', TripViewSet, basename='trip')
router.register('expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    path('api/auth/', include('accounts.urls')),
    path('chat/', travel_chat),
    path('', include(router.urls)),
]