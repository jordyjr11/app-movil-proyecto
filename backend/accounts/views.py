from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User


class LoginView(APIView):

    def post(self, request):

        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(username=username, password=password)

        if user:
            refresh = RefreshToken.for_user(user)

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            })

        return Response({"error": "Usuario o contraseña incorrectos"}, status=400)


class DashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({
            "usuario": request.user.username,
            "mensaje": "Acceso al dashboard autorizado"
        })


class RegisterView(APIView):

    def post(self, request):

        username = request.data.get("username")
        password = request.data.get("password")

        if User.objects.filter(username=username).exists():
            return Response({"error": "Usuario ya existe"}, status=400)

        user = User.objects.create_user(
            username=username,
            password=password
        )

        return Response({
            "mensaje": "Usuario creado correctamente"
        })


class APIRootView(APIView):

    def get(self, request):

        return Response({
            "message": "Bienvenido a la API del backend",
            "endpoints": {
                "login": "POST /api/login/",
                "register": "POST /api/register/",
                "dashboard": "GET /api/dashboard/ (requiere token)"
            }
        })