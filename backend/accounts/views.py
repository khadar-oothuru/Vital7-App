from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, login, logout
from django.conf import settings
import requests
import json

from .models import User, Role
from .serializers import (
    UserSerializer, 
    UserRegistrationSerializer, 
    UserLoginSerializer, 
    SocialAuthSerializer,
    PasswordChangeSerializer,
    PasswordResetSerializer,
    OTPVerificationSerializer,
    PasswordResetConfirmSerializer
)


def get_tokens_for_user(user):
    """Generate JWT tokens for user"""
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_superuser or getattr(request.user, 'role', '') == 'admin')
        )


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def profile(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = self.get_serializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    """User registration endpoint"""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': UserSerializer(user).data,
            'message': 'Registration successful'
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    """User login endpoint"""
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        tokens = get_tokens_for_user(user)
        
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': UserSerializer(user).data,
            'message': 'Login successful'
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    """User logout endpoint"""
    try:
        # For JWT, we would typically blacklist the token
        # For now, just return success (client should remove tokens)
        return Response({'message': 'Logout successful'})
    except Exception:
        return Response({'message': 'Logout successful'})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def google_auth(request):
    """Google OAuth authentication"""
    serializer = SocialAuthSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    access_token = serializer.validated_data['access_token']
    user_info = serializer.validated_data.get('user_info', {})
    role = serializer.validated_data.get('role', Role.PATIENT)
    
    try:
        # Verify Google token
        google_response = requests.get(
            f'https://www.googleapis.com/oauth2/v1/userinfo?access_token={access_token}'
        )
        
        if google_response.status_code != 200:
            return Response(
                {'error': 'Invalid Google access token'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        google_data = google_response.json()
        email = google_data.get('email')
        
        if not email:
            return Response(
                {'error': 'Email not provided by Google'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Create new user - handle full name properly
            given_name = google_data.get('given_name', '')
            family_name = google_data.get('family_name', '')
            
            # Try to get full name from user_info first, then construct from Google data
            full_name = user_info.get('full_name', '')
            if not full_name and (given_name or family_name):
                full_name = f"{given_name} {family_name}".strip()
            
            # Split full name for first_name and last_name
            if full_name:
                name_parts = full_name.strip().split()
                first_name = name_parts[0] if name_parts else given_name
                last_name = ' '.join(name_parts[1:]) if len(name_parts) > 1 else family_name
            else:
                first_name = given_name or user_info.get('first_name', '')
                last_name = family_name or user_info.get('last_name', '')
            
            user = User.objects.create_user(
                username=email,
                email=email,
                first_name=first_name,
                last_name=last_name,
                role=role
            )
        
        tokens = get_tokens_for_user(user)
        
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': UserSerializer(user).data,
            'message': 'Google authentication successful'
        })
        
    except requests.RequestException:
        return Response(
            {'error': 'Failed to verify Google token'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception:
        return Response(
            {'error': 'Authentication failed'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def facebook_auth(request):
    """Facebook OAuth authentication"""
    serializer = SocialAuthSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    access_token = serializer.validated_data['access_token']
    user_info = serializer.validated_data.get('user_info', {})
    role = serializer.validated_data.get('role', Role.PATIENT)
    
    try:
        # Verify Facebook token
        facebook_response = requests.get(
            f'https://graph.facebook.com/me?fields=id,email,first_name,last_name&access_token={access_token}'
        )
        
        if facebook_response.status_code != 200:
            return Response(
                {'error': 'Invalid Facebook access token'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        facebook_data = facebook_response.json()
        email = facebook_data.get('email')
        
        if not email:
            return Response(
                {'error': 'Email not provided by Facebook'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Create new user - handle full name properly
            fb_first_name = facebook_data.get('first_name', '')
            fb_last_name = facebook_data.get('last_name', '')
            
            # Try to get full name from user_info first, then construct from Facebook data
            full_name = user_info.get('full_name', '')
            if not full_name and (fb_first_name or fb_last_name):
                full_name = f"{fb_first_name} {fb_last_name}".strip()
            
            # Split full name for first_name and last_name
            if full_name:
                name_parts = full_name.strip().split()
                first_name = name_parts[0] if name_parts else fb_first_name
                last_name = ' '.join(name_parts[1:]) if len(name_parts) > 1 else fb_last_name
            else:
                first_name = fb_first_name or user_info.get('first_name', '')
                last_name = fb_last_name or user_info.get('last_name', '')
            
            user = User.objects.create_user(
                username=email,
                email=email,
                first_name=first_name,
                last_name=last_name,
                role=role
            )
        
        tokens = get_tokens_for_user(user)
        
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': UserSerializer(user).data,
            'message': 'Facebook authentication successful'
        })
        
    except requests.RequestException:
        return Response(
            {'error': 'Failed to verify Facebook token'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception:
        return Response(
            {'error': 'Authentication failed'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def change_password(request):
    """Change user password"""
    serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        # Generate new JWT tokens
        tokens = get_tokens_for_user(user)
        
        return Response({
            'message': 'Password changed successfully',
            'access': tokens['access'],
            'refresh': tokens['refresh']
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_request(request):
    """Request password reset - send OTP to email or phone"""
    serializer = PasswordResetSerializer(data=request.data)
    if serializer.is_valid():
        from .models import PasswordResetOTP
        from django.utils import timezone
        
        user = serializer.validated_data['user']
        email = serializer.validated_data.get('email')
        phone = serializer.validated_data.get('phone')
        
        # Invalidate any existing OTPs for this user
        PasswordResetOTP.objects.filter(
            user=user,
            is_used=False
        ).update(is_used=True)
        
        # Create new OTP
        otp = PasswordResetOTP.objects.create(
            user=user,
            email=email or user.email,
            phone=phone or user.phone
        )
        
        # In a real app, you would send the OTP via email/SMS
        # For development, we'll return the OTP in the response
        # TODO: Remove this in production and implement actual email/SMS sending
        return Response({
            'message': 'Verification code sent successfully',
            'otp_code': otp.otp_code,  # Remove this in production
            'contact': email or phone,
            'expires_in_minutes': 10
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def verify_otp(request):
    """Verify OTP code"""
    serializer = OTPVerificationSerializer(data=request.data)
    if serializer.is_valid():
        otp = serializer.validated_data['otp']
        
        return Response({
            'message': 'OTP verified successfully',
            'verified': True
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def password_reset_confirm(request):
    """Confirm password reset with OTP and new password"""
    serializer = PasswordResetConfirmSerializer(data=request.data)
    if serializer.is_valid():
        otp = serializer.validated_data['otp']
        new_password = serializer.validated_data['new_password']
        
        # Mark OTP as used
        otp.is_used = True
        otp.save()
        
        # Reset user password
        user = otp.user
        user.set_password(new_password)
        user.save()
        
        return Response({
            'message': 'Password reset successful'
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
