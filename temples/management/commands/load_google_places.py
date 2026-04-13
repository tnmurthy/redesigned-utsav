import xml.etree.ElementTree as ET
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction
from temples.models import Temple

class Command(BaseCommand):
    help = 'Loads Google Places exported XML data into Temple database'

    def add_arguments(self, parser):
        parser.add_argument('xml_file', type=str, help='Path to the XML file to be parsed')

    def handle(self, *args, **options):
        xml_file = options['xml_file']
        
        self.stdout.write(self.style.NOTICE(f"Parsing XML file: {xml_file}"))
        try:
            tree = ET.parse(xml_file)
            root = tree.getroot()
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Failed to read/parse XML file: {e}"))
            return

        items = root.findall('.//item')
        self.stdout.write(self.style.SUCCESS(f"Found {len(items)} items in the XML."))
        
        created_count = 0
        updated_count = 0
        
        with transaction.atomic():
            for item in items:
                # Helper function to get text or default
                def get_text(tag, default=''):
                    node = item.find(tag)
                    return node.text.strip() if node is not None and node.text else default

                name = get_text('title')
                if not name:
                    continue  # A temple needs a name
                
                # Fetch components
                address_line1 = get_text('street') or get_text('address')
                city = get_text('city')
                state = get_text('state')
                country = get_text('countryCode', 'India') # fallback or mapped
                pincode = get_text('postalCode')
                contact_phone = get_text('phone') or get_text('phoneUnformatted')
                
                # Coordinates processing
                lat = None
                lng = None
                lat_node = item.find('location/lat')
                lng_node = item.find('location/lng')
                
                if lat_node is not None and lat_node.text:
                    try:
                        lat = Decimal(lat_node.text.strip())
                    except:
                        pass
                if lng_node is not None and lng_node.text:
                    try:
                        lng = Decimal(lng_node.text.strip())
                    except:
                        pass
                
                # Ensure fields stay within max_lengths
                name = name[:255]
                address_line1 = address_line1[:255]
                city = city[:100]
                state = state[:100]
                country = country[:100]
                pincode = pincode[:20]
                contact_phone = contact_phone[:20]

                # We can use latitude and longitude as unique matching if needed, 
                # but name + city is usually safer for unique
                temple, created = Temple.objects.update_or_create(
                    name=name,
                    city=city,
                    defaults={
                        'address_line1': address_line1,
                        'state': state,
                        'country': country,
                        'pincode': pincode,
                        'latitude': lat,
                        'longitude': lng,
                        'contact_phone': contact_phone,
                    }
                )
                
                if created:
                    created_count += 1
                else:
                    updated_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Successfully processed XML: Created {created_count} temples, updated {updated_count} temples."
        ))
