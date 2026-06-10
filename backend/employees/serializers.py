from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import Employee


class EmployeeSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    name = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = [
            'id', 'user', 'name', 'employee_type', 'employee_id', 'is_available',
            'current_latitude', 'current_longitude', 'hire_date', 'is_active',
        ]

    def get_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class EmployeeCreateSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(write_only=True, required=False)
    last_name = serializers.CharField(write_only=True, required=False)
    phone = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Employee
        fields = [
            'username', 'email', 'password', 'first_name', 'last_name', 'phone',
            'employee_type', 'employee_id', 'hire_date', 'salary',
        ]

    def create(self, validated_data):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        user_data = {
            'username': validated_data.pop('username'),
            'email': validated_data.pop('email'),
            'password': validated_data.pop('password'),
            'first_name': validated_data.pop('first_name', ''),
            'last_name': validated_data.pop('last_name', ''),
            'phone': validated_data.pop('phone', ''),
            'role': User.Role.EMPLOYEE,
        }
        password = user_data.pop('password')
        user = User(**user_data)
        user.set_password(password)
        user.save()
        return Employee.objects.create(user=user, **validated_data)
