from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from rinse_rise.permissions import IsAdminUser
from .models import Employee
from .serializers import EmployeeCreateSerializer, EmployeeSerializer


class EmployeeListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return EmployeeCreateSerializer
        return EmployeeSerializer

    def get_queryset(self):
        qs = Employee.objects.select_related('user')
        employee_type = self.request.query_params.get('type')
        if employee_type:
            qs = qs.filter(employee_type=employee_type)
        return qs


class EmployeeDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = EmployeeSerializer
    queryset = Employee.objects.select_related('user')


class EmployeeLocationView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        employee = Employee.objects.filter(user=request.user, pk=pk).first()
        if not employee and not request.user.is_admin:
            return Response({'error': 'Not authorized.'}, status=403)
        if request.user.is_admin:
            employee = Employee.objects.filter(pk=pk).first()
        if not employee:
            return Response({'error': 'Employee not found.'}, status=404)
        lat = request.data.get('latitude')
        lng = request.data.get('longitude')
        if lat is not None:
            employee.current_latitude = lat
        if lng is not None:
            employee.current_longitude = lng
        employee.save()
        return Response(EmployeeSerializer(employee).data)
