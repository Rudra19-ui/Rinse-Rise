from django.urls import path

from .views import (
    CloseTicketView,
    EscalateTicketView,
    SupportTicketDetailView,
    SupportTicketListCreateView,
    SupportTicketReplyView,
)

urlpatterns = [
    path('tickets/', SupportTicketListCreateView.as_view(), name='support_tickets'),
    path('tickets/<str:ticket_number>/', SupportTicketDetailView.as_view(), name='support_ticket_detail'),
    path('tickets/<str:ticket_number>/reply/', SupportTicketReplyView.as_view(), name='support_ticket_reply'),
    path('tickets/<str:ticket_number>/escalate/', EscalateTicketView.as_view(), name='support_ticket_escalate'),
    path('tickets/<str:ticket_number>/close/', CloseTicketView.as_view(), name='support_ticket_close'),
]
