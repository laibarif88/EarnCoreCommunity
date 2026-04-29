from django.urls import path, include
from django.core.asgi import get_asgi_application  # Add this import

urlpatterns = [
    path('api/accounts/', include('accounts.urls')),
]

# Remove the ProtocolTypeRouter from here - it should only be in asgi.py