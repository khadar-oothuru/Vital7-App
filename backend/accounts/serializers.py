from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import User, Role


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'phone',
            'is_active',
            'date_joined',
        ]
        read_only_fields = ['id', 'is_active', 'date_joined']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=Role.choices, default=Role.PATIENT)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    full_name = serializers.CharField(write_only=True, required=True, min_length=3)
    
    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'full_name',
            'first_name',
            'last_name',
            'password',
            'confirm_password',
            'role',
            'phone',
        ]
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': False},
            'last_name': {'required': False},
        }
    
    def validate_full_name(self, value):
        """Validate that full name contains at least first and last name"""
        name_parts = value.strip().split()
        if len(name_parts) < 2:
            raise serializers.ValidationError("Please enter your full name (first and last name)")
        return value
    
    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError("Passwords don't match")
        
        # Check if user with this email already exists
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError("User with this email already exists")
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('confirm_password')
        
        # Handle full_name splitting
        full_name = validated_data.pop('full_name', '')
        if full_name:
            name_parts = full_name.strip().split()
            validated_data['first_name'] = name_parts[0]
            validated_data['last_name'] = ' '.join(name_parts[1:]) if len(name_parts) > 1 else ''
        
        # Set username to email before creating user
        validated_data['username'] = validated_data['email']
        
        user = User.objects.create_user(**validated_data)
        
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            # Try to get user by email
            try:
                user = User.objects.get(email=email)
                username = user.username
            except User.DoesNotExist:
                raise serializers.ValidationError('Invalid credentials')
            
            user = authenticate(username=username, password=password)
            
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Must include email and password')
        
        return attrs


class SocialAuthSerializer(serializers.Serializer):
    access_token = serializers.CharField()
    user_info = serializers.DictField(required=False)
    role = serializers.ChoiceField(choices=Role.choices, default=Role.PATIENT, required=False)
    
    def validate_user_info(self, value):
        # For social auth, we can accept either full_name or first_name
        if 'email' not in value:
            raise serializers.ValidationError('Missing required field: email')
        
        # We need either full_name or first_name
        if 'full_name' not in value and 'first_name' not in value:
            raise serializers.ValidationError('Missing required field: full_name or first_name')
        
        return value


class PasswordChangeSerializer(serializers.Serializer):
    old_password = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])
    
    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Current password is incorrect')
        return value


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(max_length=20, required=False)
    
    def validate(self, attrs):
        email = attrs.get('email')
        phone = attrs.get('phone')
        
        if not email and not phone:
            raise serializers.ValidationError('Either email or phone number is required')
        
        # Check if user exists with email or phone
        user = None
        if email:
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                raise serializers.ValidationError('No user found with this email address')
        elif phone:
            try:
                user = User.objects.get(phone=phone)
            except User.DoesNotExist:
                raise serializers.ValidationError('No user found with this phone number')
        
        attrs['user'] = user
        return attrs


class OTPVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(max_length=20, required=False)
    otp_code = serializers.CharField(max_length=6, min_length=6)
    
    def validate(self, attrs):
        email = attrs.get('email')
        phone = attrs.get('phone')
        otp_code = attrs.get('otp_code')
        
        if not email and not phone:
            raise serializers.ValidationError('Either email or phone number is required')
        
        # Find valid OTP
        from .models import PasswordResetOTP
        otp_query = PasswordResetOTP.objects.filter(
            otp_code=otp_code,
            is_used=False
        )
        
        if email:
            otp_query = otp_query.filter(email=email)
        elif phone:
            otp_query = otp_query.filter(phone=phone)
        
        try:
            otp = otp_query.latest('created_at')
        except PasswordResetOTP.DoesNotExist:
            raise serializers.ValidationError('Invalid or expired OTP code')
        
        if not otp.is_valid():
            raise serializers.ValidationError('OTP code has expired')
        
        attrs['otp'] = otp
        return attrs


class PasswordResetConfirmSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(max_length=20, required=False)
    otp_code = serializers.CharField(max_length=6, min_length=6)
    new_password = serializers.CharField(validators=[validate_password])
    confirm_password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        phone = attrs.get('phone')
        otp_code = attrs.get('otp_code')
        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')
        
        if not email and not phone:
            raise serializers.ValidationError('Either email or phone number is required')
        
        if new_password != confirm_password:
            raise serializers.ValidationError('Passwords do not match')
        
        # Find valid OTP
        from .models import PasswordResetOTP
        otp_query = PasswordResetOTP.objects.filter(
            otp_code=otp_code,
            is_used=False
        )
        
        if email:
            otp_query = otp_query.filter(email=email)
        elif phone:
            otp_query = otp_query.filter(phone=phone)
        
        try:
            otp = otp_query.latest('created_at')
        except PasswordResetOTP.DoesNotExist:
            raise serializers.ValidationError('Invalid or expired OTP code')
        
        if not otp.is_valid():
            raise serializers.ValidationError('OTP code has expired')
        
        attrs['otp'] = otp
        return attrs
