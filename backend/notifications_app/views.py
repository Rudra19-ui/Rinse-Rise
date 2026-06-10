from django.contrib.auth import get_user_model
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from .models import Notification
from .serializers import NotificationSerializer, SendNotificationSerializer
from .services import create_notification, send_push_notification

User = get_user_model()


class NotificationListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        user = self.request.user
        return Notification.objects.filter(recipient=user) | Notification.objects.filter(
            is_broadcast=True, recipient__isnull=True
        )


class MarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        notification = Notification.objects.filter(pk=pk, recipient=request.user).first()
        if not notification:
            return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        notification.is_read = True
        notification.save(update_fields=['is_read'])
        return Response(NotificationSerializer(notification).data)


class MarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All notifications marked as read.'})


class SendNotificationView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = SendNotificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data.get('broadcast'):
            create_notification(
                recipient=None,
                notification_type=data['notification_type'],
                title=data['title'],
                message=data['message'],
                is_broadcast=True,
            )
            for user in User.objects.exclude(fcm_token=''):
                send_push_notification(user.fcm_token, data['title'], data['message'])
        else:
            user_ids = data.get('user_ids', [])
            for user in User.objects.filter(id__in=user_ids):
                create_notification(
                    recipient=user,
                    notification_type=data['notification_type'],
                    title=data['title'],
                    message=data['message'],
                )
        return Response({'message': 'Notifications sent.'})
