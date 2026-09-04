from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from catalog.models import Event, EventSeva, Seva
from inventory.models import EventSlot
from payments.models import DonationCampaign
from temples.models import Deity, Temple, TempleSettings


class Command(BaseCommand):
    help = 'Seed demo data for local product and API testing.'

    def add_arguments(self, parser):
        parser.add_argument('--admin-email', default='admin@redesigned-utsav.local')
        parser.add_argument('--admin-password', default='admin12345')

    def handle(self, *args, **options):
        admin = self._ensure_admin(options['admin_email'], options['admin_password'])
        temples = self._ensure_temples()
        created = {
            'admin_email': admin.email,
            'temples': len(temples),
            'events': 0,
            'sevas': 0,
            'slots': 0,
            'campaigns': 0,
        }

        for temple in temples:
            sevas = self._ensure_sevas(temple)
            events = self._ensure_events(temple)
            campaigns = self._ensure_campaigns(temple)
            created['sevas'] += len(sevas)
            created['events'] += len(events)
            created['campaigns'] += len(campaigns)

            for event in events:
                for seva in sevas[:2]:
                    EventSeva.objects.get_or_create(
                        event=event,
                        seva=seva,
                        defaults={
                            'price_override': seva.default_price,
                            'capacity_override': 50,
                            'booking_required': True,
                        },
                    )
                created['slots'] += self._ensure_slots(event, sevas[0])

        self.stdout.write(
            self.style.SUCCESS(
                'Seeded demo data: admin={admin_email}, temples={temples}, '
                'events={events}, sevas={sevas}, slots={slots}, campaigns={campaigns}'.format(
                    **created
                )
            )
        )

    def _ensure_admin(self, email, password):
        User = get_user_model()
        admin, created = User.objects.get_or_create(
            email=email,
            defaults={'is_staff': True, 'is_superuser': True},
        )
        if created:
            admin.set_password(password)
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()
        return admin

    def _ensure_temples(self):
        data = [
            {
                'name': 'Sri Venkateswara Utsav Mandir',
                'city': 'Hyderabad',
                'state': 'Telangana',
                'primary_deity': 'Sri Venkateswara',
                'popularity_score': Decimal('95.00'),
            },
            {
                'name': 'Kailasa Shiva Temple',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'primary_deity': 'Lord Shiva',
                'popularity_score': Decimal('88.00'),
            },
        ]
        temples = []
        for item in data:
            temple, _ = Temple.objects.update_or_create(
                name=item['name'],
                defaults={
                    'legal_trust_name': f"{item['name']} Trust",
                    'description': 'Demo temple for Redesigned-Utsav local testing.',
                    'address_line1': 'Temple Road',
                    'city': item['city'],
                    'state': item['state'],
                    'country': 'India',
                    'primary_deity': item['primary_deity'],
                    'main_language': 'en',
                    'is_featured': True,
                    'popularity_score': item['popularity_score'],
                },
            )
            TempleSettings.objects.get_or_create(temple=temple)
            Deity.objects.get_or_create(
                temple=temple,
                name=item['primary_deity'],
                defaults={'description': 'Primary deity for demo listings.'},
            )
            temples.append(temple)
        return temples

    def _ensure_sevas(self, temple):
        data = [
            ('Archana', Decimal('101.00'), ['Family', 'Blessings']),
            ('Abhishekam', Decimal('501.00'), ['Health', 'Prosperity']),
            ('Annadanam Sponsorship', Decimal('1001.00'), ['Service', 'Community']),
        ]
        sevas = []
        for name, price, benefits in data:
            seva, _ = Seva.objects.update_or_create(
                temple=temple,
                name=name,
                defaults={
                    'description': f'{name} booking for {temple.name}.',
                    'default_price': price,
                    'requires_gotra': name != 'Annadanam Sponsorship',
                    'requires_nakshatra': False,
                    'prasad_included': True,
                    'max_attendees_per_booking': 4,
                    'benefit_tags': benefits,
                },
            )
            sevas.append(seva)
        return sevas

    def _ensure_events(self, temple):
        now = timezone.now()
        data = [
            ('Today Evening Aarti', 'DAILY_SEVA', now.replace(hour=18, minute=0, second=0, microsecond=0)),
            ('Weekend Maha Abhishekam', 'HOMAM', now + timedelta(days=3)),
            ('Festival Annadanam', 'ANNADANAM', now + timedelta(days=7)),
        ]
        events = []
        deity = temple.deities.first()
        for title, event_type, start_at in data:
            event, _ = Event.objects.update_or_create(
                temple=temple,
                title=title,
                defaults={
                    'event_type': event_type,
                    'description': f'{title} at {temple.name}.',
                    'deity': deity,
                    'venue_area': 'Main Mandapam',
                    'start_datetime': start_at,
                    'end_datetime': start_at + timedelta(hours=2),
                    'booking_open_at': now - timedelta(days=1),
                    'booking_close_at': start_at - timedelta(hours=1),
                    'max_capacity_default': 100,
                    'status': 'PUBLISHED',
                    'benefit_tags': ['Community', 'Devotion'],
                    'editorial_description': 'Demo event ready for discovery and booking tests.',
                },
            )
            events.append(event)
        return events

    def _ensure_slots(self, event, seva):
        created_or_existing = 0
        for offset in range(2):
            slot_date = event.start_datetime.date() + timedelta(days=offset)
            EventSlot.objects.update_or_create(
                event=event,
                seva=seva,
                date=slot_date,
                start_time=event.start_datetime.time(),
                defaults={
                    'end_time': event.end_datetime.time(),
                    'capacity_total': 50,
                    'capacity_reserved': 0,
                    'capacity_held': 0,
                    'waitlist_capacity': 10,
                    'status': 'OPEN',
                },
            )
            created_or_existing += 1
        return created_or_existing

    def _ensure_campaigns(self, temple):
        data = [
            ('Annadanam Fund', 'ANNADANAM', Decimal('101.00'), [101, 501, 1001]),
            ('Temple Renovation', 'RENOVATION', Decimal('501.00'), [501, 1001, 5001]),
        ]
        campaigns = []
        for name, category, min_amount, suggested in data:
            campaign, _ = DonationCampaign.objects.update_or_create(
                temple=temple,
                name=name,
                defaults={
                    'description': f'{name} campaign for {temple.name}.',
                    'category': category,
                    'min_amount': min_amount,
                    'suggested_amounts': suggested,
                    'is_recurring_allowed': True,
                },
            )
            campaigns.append(campaign)
        return campaigns
