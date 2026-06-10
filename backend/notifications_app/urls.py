from django.urls import path

from .views import MarkAllReadView, MarkReadView, NotificationListView, SendNotificationView

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification_list'),
    path('send/', SendNotificationView.as_view(), name='send_notification'),
    path('<int:pk>/read/', MarkReadView.as_view(), name='mark_read'),
    path('read-all/', MarkAllReadView.as_view(), name='mark_all_read'),
]
