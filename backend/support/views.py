from django.db import models
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from .models import SupportTicket, SupportTicketReply
from .serializers import (
    SupportTicketCreateSerializer,
    SupportTicketReplyCreateSerializer,
    SupportTicketReplySerializer,
    SupportTicketSerializer,
    SupportTicketUpdateSerializer,
)


class SupportTicketListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return SupportTicketCreateSerializer
        return SupportTicketSerializer

    def get_queryset(self):
        qs = SupportTicket.objects.select_related(
            'customer', 'order', 'assigned_to'
        ).prefetch_related('replies__author')
        user = self.request.user
        if user.is_admin:
            status_filter = self.request.query_params.get('status')
            priority = self.request.query_params.get('priority')
            if status_filter:
                qs = qs.filter(status=status_filter)
            if priority:
                qs = qs.filter(priority=priority)
            search = self.request.query_params.get('search')
            if search:
                qs = qs.filter(
                    models.Q(subject__icontains=search)
                    | models.Q(ticket_number__icontains=search)
                    | models.Q(customer__username__icontains=search)
                )
            return qs
        return qs.filter(customer=user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class SupportTicketDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    lookup_field = 'ticket_number'

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            if self.request.user.is_admin:
                return SupportTicketUpdateSerializer
        return SupportTicketSerializer

    def get_queryset(self):
        qs = SupportTicket.objects.select_related(
            'customer', 'order', 'assigned_to'
        ).prefetch_related('replies__author')
        if self.request.user.is_admin:
            return qs
        return qs.filter(customer=self.request.user)


class SupportTicketReplyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, ticket_number):
        qs = SupportTicket.objects.all() if request.user.is_admin else SupportTicket.objects.filter(
            customer=request.user
        )
        ticket = qs.filter(ticket_number=ticket_number).first()
        if not ticket:
            return Response({'error': 'Ticket not found.'}, status=status.HTTP_404_NOT_FOUND)
        if ticket.status == SupportTicket.Status.CLOSED:
            return Response({'error': 'Ticket is closed.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = SupportTicketReplyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reply = SupportTicketReply.objects.create(
            ticket=ticket,
            author=request.user,
            message=serializer.validated_data['message'],
        )
        if request.user.is_admin and ticket.status == SupportTicket.Status.OPEN:
            ticket.status = SupportTicket.Status.IN_PROGRESS
            ticket.save(update_fields=['status', 'updated_at'])
        ticket.updated_at = timezone.now()
        ticket.save(update_fields=['updated_at'])
        return Response(SupportTicketReplySerializer(reply).data, status=status.HTTP_201_CREATED)


class EscalateTicketView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, ticket_number):
        ticket = SupportTicket.objects.filter(ticket_number=ticket_number).first()
        if not ticket:
            return Response({'error': 'Ticket not found.'}, status=status.HTTP_404_NOT_FOUND)
        ticket.status = SupportTicket.Status.ESCALATED
        ticket.priority = SupportTicket.Priority.HIGH
        ticket.save(update_fields=['status', 'priority', 'updated_at'])
        return Response(SupportTicketSerializer(ticket).data)


class CloseTicketView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, ticket_number):
        ticket = SupportTicket.objects.filter(ticket_number=ticket_number).first()
        if not ticket:
            return Response({'error': 'Ticket not found.'}, status=status.HTTP_404_NOT_FOUND)
        ticket.status = SupportTicket.Status.CLOSED
        ticket.closed_at = timezone.now()
        ticket.save(update_fields=['status', 'closed_at', 'updated_at'])
        return Response(SupportTicketSerializer(ticket).data)
