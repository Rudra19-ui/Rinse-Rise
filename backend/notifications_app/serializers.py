from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message', 'data',
            'is_read', 'created_at',
        ]
        read_only_fields = ['notification_type', 'title', 'message', 'data', 'created_at']


class SendNotificationSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    message = serializers.CharField()
    notification_type = serializers.ChoiceField(
        choices=['offer', 'promotion', 'system'], default='promotion'
    )
    user_ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, allow_empty=True
    )
    broadcast = serializers.BooleanField(default=False)
