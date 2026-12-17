from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include, re_path
from django.views.generic import TemplateView


def health_check(request):
    return JsonResponse({'status': 'ok', 'service': 'travelwise-django'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check),
    path('api/', include('planner.urls')),
    path('api/auth/', include('accounts.urls')),
]

if settings.FRONTEND_DIST.exists():
    urlpatterns.append(
        re_path(r'^(?!api/|admin/|static/).*$', TemplateView.as_view(template_name='index.html'))
    )
