from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'order', 'order_number', 'customer_name', 'rating', 'feedback', 'created_at']
        read_only_fields = ['customer']

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.username

    def validate(self, data):
        order = data.get('order') or self.instance.order if self.instance else None
        if order and order.customer != self.context['request'].user:
            raise serializers.ValidationError('Not your order.')
        if order and order.status != 'delivered':
            raise serializers.ValidationError('Can only review delivered orders.')
        if order and hasattr(order, 'review') and not self.instance:
            raise serializers.ValidationError('Order already reviewed.')
        return data

    def create(self, validated_data):
        validated_data['customer'] = self.context['request'].user
        return super().create(validated_data)
