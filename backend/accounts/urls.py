from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)
from .views import (
    UserViewSet, 
    register, 
    login_view, 
    logout_view, 
    google_auth, 
    facebook_auth,
    change_password,
    password_reset_request,
    verify_otp,
    password_reset_confirm
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('', include(router.urls)),
    
    # Authentication endpoints
    path('register/', register, name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    
    # Social authentication
    path('google-auth/', google_auth, name='google_auth'),
    path('facebook-auth/', facebook_auth, name='facebook_auth'),
    
    # User profile endpoints (accessible via UserViewSet actions)
    # Profile endpoints are handled by the UserViewSet @action decorators
    
    # Password management
    path('change-password/', change_password, name='change_password'),
    path('password-reset/', password_reset_request, name='password_reset'),
    path('verify-otp/', verify_otp, name='verify_otp'),
    path('password-reset-confirm/', password_reset_confirm, name='password_reset_confirm'),
    
    # JWT Token management
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
]
