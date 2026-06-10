from django.utils import timezone
from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import SupportTicket, SupportTicketReply


class SupportTicketReplySerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicketReply
        fields = ['id', 'author', 'author_name', 'message', 'created_at']
        read_only_fields = ['id', 'author', 'created_at']

    def get_author_name(self, obj):
        return obj.author.get_full_name() or obj.author.username


class SupportTicketSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True, allow_null=True)
    assigned_to_name = serializers.SerializerMethodField()
    replies = SupportTicketReplySerializer(many=True, read_only=True)
    reply_count = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = [
            'id', 'ticket_number', 'customer', 'customer_name', 'customer_email', 'customer_phone',
            'order', 'order_number', 'subject', 'message', 'status', 'priority',
            'assigned_to', 'assigned_to_name', 'replies', 'reply_count',
            'created_at', 'updated_at', 'closed_at',
        ]
        read_only_fields = ['id', 'ticket_number', 'created_at', 'updated_at', 'closed_at']

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.username

    def get_assigned_to_name(self, obj):
        if obj.assigned_to:
            return obj.assigned_to.get_full_name() or obj.assigned_to.username
        return None

    def get_reply_count(self, obj):
        return obj.replies.count()


class SupportTicketCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ['subject', 'message', 'order', 'priority']


class SupportTicketReplyCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicketReply
        fields = ['message']


class SupportTicketUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ['status', 'priority', 'assigned_to']

    def update(self, instance, validated_data):
        new_status = validated_data.get('status', instance.status)
        if new_status == SupportTicket.Status.CLOSED and instance.status != SupportTicket.Status.CLOSED:
            instance.closed_at = timezone.now()
        elif new_status != SupportTicket.Status.CLOSED:
            instance.closed_at = None
        return super().update(instance, validated_data)
