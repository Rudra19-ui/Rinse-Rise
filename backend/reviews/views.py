from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from rinse_rise.permissions import IsAdminUser
from .models import Review
from .serializers import ReviewSerializer


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Review.objects.select_related('order', 'customer')
        if user.is_authenticated and user.is_admin:
            return qs
        if user.is_authenticated:
            return qs.filter(customer=user)
        return qs.none()

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        if self.request.user.is_authenticated and self.request.user.is_admin:
            return [IsAdminUser()]
        return [AllowAny()]
