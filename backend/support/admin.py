from django.contrib import admin

from .models import SupportTicket, SupportTicketReply


class SupportTicketReplyInline(admin.TabularInline):
    model = SupportTicketReply
    extra = 0


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ['ticket_number', 'customer', 'subject', 'status', 'priority', 'created_at']
    list_filter = ['status', 'priority']
    search_fields = ['ticket_number', 'subject', 'customer__username']
    inlines = [SupportTicketReplyInline]


@admin.register(SupportTicketReply)
class SupportTicketReplyAdmin(admin.ModelAdmin):
    list_display = ['ticket', 'author', 'created_at']
