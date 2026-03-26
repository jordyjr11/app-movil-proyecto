from django.urls import path
from .views import LoginView, DashboardView, RegisterView, APIRootView

urlpatterns = [
    path('', APIRootView.as_view(), name='api-root'),          # Endpoint raíz
    path('register/', RegisterView.as_view(), name='api-register'),  # Registro de usuario
    path('login/', LoginView.as_view(), name='api-login'),           # Login JWT
    path('dashboard/', DashboardView.as_view(), name='api-dashboard'),  # Dashboard protegido
]