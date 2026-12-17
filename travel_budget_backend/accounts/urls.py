from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    register_user,
    login_user,
    demo_login,
    delete_account,
    get_profile,
    change_password,
)

urlpatterns = [
    path("register/", register_user),
    path("login/", login_user),
    path("demo/", demo_login),
    path("token/refresh/", TokenRefreshView.as_view()),
    path("delete/", delete_account),
    path("profile/", get_profile),
    path("change-password/", change_password),
]
