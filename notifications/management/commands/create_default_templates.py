from django.core.management.base import BaseCommand

from notifications.models import NotificationTemplate


class Command(BaseCommand):
    help = 'Create default notification templates'

    TEMPLATES = [
        {
            'key': 'BOOKING_CONFIRMATION',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} is confirmed. Date: {{event_date}} at {{event_time}}.',
                },
                'EMAIL': {
                    'subject': 'Booking Confirmation - {{seva_name}}',
                    'body': 'Dear User,\n\nYour booking for {{seva_name}} at {{temple_name}} has been confirmed.\n\nBooking ID: {{booking_id}}\nDate: {{event_date}}\nTime: {{event_time}}\n\nThank you for your booking.',
                },
                'WHATSAPP': {
                    'body': 'Namaste! Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} is confirmed for {{event_date}} at {{event_time}}.',
                },
                'PUSH': {
                    'body': 'Booking {{booking_id}} confirmed for {{seva_name}} on {{event_date}}.',
                },
            },
        },
        {
            'key': 'PAYMENT_SUCCESS',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Payment of Rs.{{total_amount}} received for booking {{booking_id}}. Thank you!',
                },
                'EMAIL': {
                    'subject': 'Payment Received - Booking {{booking_id}}',
                    'body': 'Dear User,\n\nWe have received your payment of Rs.{{total_amount}} for booking {{booking_id}}.\n\nSeva: {{seva_name}}\nTemple: {{temple_name}}\nDate: {{payment_date}}\n\nThank you for your donation.',
                },
                'WHATSAPP': {
                    'body': 'Payment of Rs.{{total_amount}} received for {{seva_name}}. Booking: {{booking_id}}. Thank you!',
                },
                'PUSH': {
                    'body': 'Payment of Rs.{{total_amount}} received for {{seva_name}}.',
                },
            },
        },
        {
            'key': 'REMINDER_24H',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Reminder: Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} is tomorrow at {{event_time}}.',
                },
                'EMAIL': {
                    'subject': 'Reminder - Your Booking Tomorrow',
                    'body': 'Dear User,\n\nThis is a reminder that your booking for {{seva_name}} at {{temple_name}} is scheduled for tomorrow.\n\nBooking ID: {{booking_id}}\nDate: {{event_date}}\nTime: {{event_time}}\n\nWe look forward to serving you.',
                },
                'WHATSAPP': {
                    'body': 'Reminder: Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} is tomorrow at {{event_time}}.',
                },
                'PUSH': {
                    'body': 'Reminder: {{seva_name}} booking tomorrow at {{event_time}}.',
                },
            },
        },
        {
            'key': 'REMINDER_3H',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Reminder: Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} is in {{hours_until}} hours at {{event_time}}.',
                },
                'EMAIL': {
                    'subject': 'Reminder - Your Booking in {{hours_until}} Hours',
                    'body': 'Dear User,\n\nThis is a reminder that your booking for {{seva_name}} at {{temple_name}} is scheduled in {{hours_until}} hours.\n\nBooking ID: {{booking_id}}\nDate: {{event_date}}\nTime: {{event_time}}\n\nPlease arrive early.',
                },
                'WHATSAPP': {
                    'body': 'Reminder: {{seva_name}} booking at {{temple_name}} in {{hours_until}} hours. See you soon!',
                },
                'PUSH': {
                    'body': '{{seva_name}} booking in {{hours_until}} hours at {{event_time}}.',
                },
            },
        },
        {
            'key': 'CHECKIN_SUCCESS',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Check-in successful for {{seva_name}} at {{temple_name}}. Thank you!',
                },
                'EMAIL': {
                    'subject': 'Check-in Confirmation',
                    'body': 'Dear User,\n\nYour check-in for {{seva_name}} at {{temple_name}} has been recorded.\n\nBooking ID: {{booking_id}}\nCheck-in Point: {{checkin_point}}\nTime: {{scanned_at}}\n\nThank you for visiting.',
                },
                'WHATSAPP': {
                    'body': 'Namaste! Check-in successful for {{seva_name}} at {{temple_name}}. Pranaams!',
                },
                'PUSH': {
                    'body': 'Checked in for {{seva_name}} at {{temple_name}}.',
                },
            },
        },
        {
            'key': 'BOOKING_CANCELLED',
            'channels': ['SMS', 'EMAIL', 'WHATSAPP', 'PUSH'],
            'templates': {
                'SMS': {
                    'body': 'Your booking {{booking_id}} for {{seva_name}} at {{temple_name}} has been cancelled.',
                },
                'EMAIL': {
                    'subject': 'Booking Cancelled',
                    'body': 'Dear User,\n\nYour booking for {{seva_name}} at {{temple_name}} has been cancelled.\n\nBooking ID: {{booking_id}}\nOriginal Date: {{event_date}}\nCancellation Date: {{cancellation_date}}\n\nIf you have any questions, please contact us.',
                },
                'WHATSAPP': {
                    'body': 'Your booking {{booking_id}} for {{seva_name}} has been cancelled. Contact us for assistance.',
                },
                'PUSH': {
                    'body': 'Booking {{booking_id}} for {{seva_name}} has been cancelled.',
                },
            },
        },
    ]

    def handle(self, *args, **options):
        created_count = 0
        updated_count = 0

        for template_data in self.TEMPLATES:
            key = template_data['key']
            channels = template_data['channels']
            templates = template_data['templates']

            for channel in channels:
                channel_templates = templates.get(channel, {})
                subject = channel_templates.get('subject', '')
                body = channel_templates.get('body', '')

                obj, created = NotificationTemplate.objects.update_or_create(
                    temple__isnull=True,
                    channel=channel,
                    key=key,
                    language='en',
                    defaults={
                        'subject': subject,
                        'body': body,
                    }
                )

                if created:
                    created_count += 1
                    self.stdout.write(f'Created {key} ({channel})')
                else:
                    updated_count += 1
                    self.stdout.write(f'Updated {key} ({channel})')

        self.stdout.write(
            self.style.SUCCESS(
                f'Done! Created {created_count} templates, updated {updated_count} templates.'
            )
        )