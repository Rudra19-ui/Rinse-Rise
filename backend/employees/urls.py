from django.urls import path

from .views import EmployeeDetailView, EmployeeListCreateView, EmployeeLocationView

urlpatterns = [
    path('', EmployeeListCreateView.as_view(), name='employee_list'),
    path('<int:pk>/', EmployeeDetailView.as_view(), name='employee_detail'),
    path('<int:pk>/location/', EmployeeLocationView.as_view(), name='employee_location'),
]
