import json
import os

from django.conf import settings

from .models import Notification


def create_notification(recipient=None, notification_type='system', title='', message='', data=None, is_broadcast=False):
    notification = Notification.objects.create(
        recipient=recipient,
        notification_type=notification_type,
        title=title,
        message=message,
        data=data or {},
        is_broadcast=is_broadcast,
    )
    if recipient and recipient.fcm_token:
        send_push_notification(recipient.fcm_token, title, message, data)
        notification.sent_via_push = True
        notification.save(update_fields=['sent_via_push'])
    return notification


def send_order_notification(order, message):
    create_notification(
        recipient=order.customer,
        notification_type='order_update',
        title=f'Order {order.order_number}',
        message=message,
        data={'order_number': order.order_number, 'status': order.status},
    )


def send_push_notification(fcm_token, title, body, data=None):
    creds_path = settings.FIREBASE_CREDENTIALS_PATH
    if not creds_path or not os.path.exists(creds_path):
        return False
    try:
        import google.auth.transport.requests
        import google.oauth2.service_account
        import requests

        credentials = google.oauth2.service_account.Credentials.from_service_account_file(
            creds_path,
            scopes=['https://www.googleapis.com/auth/firebase.messaging'],
        )
        request = google.auth.transport.requests.Request()
        credentials.refresh(request)
        project_id = settings.FIREBASE_PROJECT_ID
        url = f'https://fcm.googleapis.com/v1/projects/{project_id}/messages:send'
        payload = {
            'message': {
                'token': fcm_token,
                'notification': {'title': title, 'body': body},
                'data': {k: str(v) for k, v in (data or {}).items()},
            }
        }
        headers = {
            'Authorization': f'Bearer {credentials.token}',
            'Content-Type': 'application/json',
        }
        requests.post(url, headers=headers, data=json.dumps(payload), timeout=10)
        return True
    except Exception:
        return False
