from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status

# ------------------ LOGIN ------------------
class LoginView(APIView):
    """
    Endpoint para login con JWT.
    POST /api/login/
    """

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Se requieren username y password"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(username=username, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            })

        return Response(
            {"error": "Usuario o contraseña incorrectos"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # GET temporal para pruebas rápidas
    def get(self, request):
        return Response({"mensaje":"Envía POST para hacer login"})


# ------------------ DASHBOARD ------------------
class DashboardView(APIView):
    """
    Endpoint para dashboard protegido.
    GET /api/dashboard/
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "usuario": request.user.username,
            "mensaje": "Acceso al dashboard autorizado"
        })


# ------------------ REGISTER ------------------
class RegisterView(APIView):
    """
    Endpoint para registrar un usuario.
    POST /api/register/
    """

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Se requieren username y password"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(username=username).exists():
            return Response(
                {"error": "Usuario ya existe"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.create_user(
            username=username,
            password=password
        )

        return Response({
            "mensaje": "Usuario creado correctamente"
        }, status=status.HTTP_201_CREATED)

    # GET temporal para pruebas rápidas
    def get(self, request):
        return Response({"mensaje":"Envía POST para registrar usuario"})


# ------------------ API ROOT ------------------
class APIRootView(APIView):
    """
    Endpoint raíz de la API.
    GET /api/
    """

    def get(self, request):
        return Response({
            "message": "Bienvenido a la API del backend",
            "endpoints": {
                "login": "POST /api/login/",
                "register": "POST /api/register/",
                "dashboard": "GET /api/dashboard/ (requiere token)"
            }
        })