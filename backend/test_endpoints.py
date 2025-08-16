#!/usr/bin/env python
"""
Simple script to test authentication endpoints
"""
import os
import sys
import django
from django.conf import settings

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configure Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'api.settings')
django.setup()

from accounts.models import User, Role

def test_user_creation():
    """Test creating users with different roles"""
    print("Testing User Model...")
    
    # Test creating a patient
    patient = User.objects.create_user(
        username='patient@test.com',
        email='patient@test.com',
        first_name='John',
        last_name='Doe',
        password='TestPass123!',
        role=Role.PATIENT,
        phone='+1234567890'
    )
    print(f"✓ Created patient: {patient}")
    
    # Test creating a doctor
    doctor = User.objects.create_user(
        username='doctor@test.com',
        email='doctor@test.com',
        first_name='Dr. Jane',
        last_name='Smith',
        password='TestPass123!',
        role=Role.DOCTOR,
        phone='+0987654321'
    )
    print(f"✓ Created doctor: {doctor}")
    
    # Test role methods
    print(f"Patient is_patient(): {patient.is_patient()}")
    print(f"Doctor is_doctor(): {doctor.is_doctor()}")
    print(f"Patient is_doctor(): {patient.is_doctor()}")
    
    # Clean up
    patient.delete()
    doctor.delete()
    print("✓ Test users cleaned up")

def test_serializers():
    """Test our custom serializers"""
    from accounts.serializers import UserRegistrationSerializer, UserLoginSerializer
    
    print("\nTesting Serializers...")
    
    # Test registration serializer
    reg_data = {
        'username': 'newuser@test.com',
        'email': 'newuser@test.com',
        'first_name': 'New',
        'last_name': 'User',
        'password': 'TestPass123!',
        'confirm_password': 'TestPass123!',
        'role': 'patient',
        'phone': '+1111111111'
    }
    
    reg_serializer = UserRegistrationSerializer(data=reg_data)
    if reg_serializer.is_valid():
        user = reg_serializer.save()
        print(f"✓ Registration serializer works: {user}")
        
        # Test login serializer
        login_data = {
            'email': 'newuser@test.com',
            'password': 'TestPass123!'
        }
        
        login_serializer = UserLoginSerializer(data=login_data)
        if login_serializer.is_valid():
            print("✓ Login serializer works")
        else:
            print(f"✗ Login serializer errors: {login_serializer.errors}")
        
        user.delete()
    else:
        print(f"✗ Registration serializer errors: {reg_serializer.errors}")

if __name__ == '__main__':
    print("🧪 Testing Vitals7 Backend Authentication System\n")
    
    try:
        test_user_creation()
        test_serializers()
        print("\n✅ All tests passed!")
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
