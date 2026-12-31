from collections import defaultdict

from django.core.management.base import BaseCommand

from menu.models import Category, MenuItem

# ============================================================
# Offer data embedded from src/lib/initialData.ts (local master)
# These dishes have offerActive=true and discountPercentage>0
# ============================================================
LOCAL_OFFERS = {
    "Nizami Chicken Dum Biryani": {"discount_percentage": 20, "offer_active": True},
    "Hyderabadi Mutton Dum Biryani": {"discount_percentage": 10, "offer_active": True},
    "Tarkari Vegetable Dum Biryani": {"discount_percentage": 20, "offer_active": True},
    "Murgh Chicken Tikka Biryani": {"discount_percentage": 15, "offer_active": True},
    "Coastal Malabar Prawn Biryani": {"discount_percentage": 10, "offer_active": True},
    "Garlic Butter Naan Basket": {"discount_percentage": 10, "offer_active": True},
    "Fragrant Jeera Rice": {"discount_percentage": 15, "offer_active": True},
    "Amritsari Butter Onion Kulcha": {"discount_percentage": 10, "offer_active": True},
    "Shahi Assorted Roti & Naan Basket": {"discount_percentage": 20, "offer_active": True},
    "Pani Puri": {"discount_percentage": 10, "offer_active": True},
    "Bhel Puri": {"discount_percentage": 15, "offer_active": True},
    "Dahi Puri": {"discount_percentage": 20, "offer_active": True},
    "Pav Bhaji": {"discount_percentage": 10, "offer_active": True},
    "Old Delhi Butter Chicken": {"discount_percentage": 15, "offer_active": True},
    "Royal Paneer Butter Masala": {"discount_percentage": 10, "offer_active": True},
    "Kadhai Paneer Peshawari": {"discount_percentage": 15, "offer_active": True},
    "Kashmiri Mutton Rogan Josh": {"discount_percentage": 10, "offer_active": True},
    "Goan Coastal Fish Curry": {"discount_percentage": 20, "offer_active": True},
    "Shahi Gulab Jamun with Saffron Rabdi": {"discount_percentage": 25, "offer_active": True},
    "Halwai Style Soft Rasmalai": {"discount_percentage": 15, "offer_active": True},
    "Kesar Pista Matka Kulfi": {"discount_percentage": 20, "offer_active": True},
    "Crispy Saffron Jalebi with Rabdi": {"discount_percentage": 10, "offer_active": True},
    "Royal Awadhi Shahi Tukda": {"discount_percentage": 15, "offer_active": True},
    "Veg Steamed Momos": {"discount_percentage": 10, "offer_active": True},
    "Chicken Steamed Momos": {"discount_percentage": 15, "offer_active": True},
    "Paneer Fried Momos": {"discount_percentage": 20, "offer_active": True},
    "Tandoori Chicken Momos": {"discount_percentage": 10, "offer_active": True},
    "Paneer Tikka Roll": {"discount_percentage": 15, "offer_active": True},
    "Chicken Kathi Roll": {"discount_percentage": 10, "offer_active": True},
    "Egg Roll": {"discount_percentage": 20, "offer_active": True},
    "Veg Frankie": {"discount_percentage": 10, "offer_active": True},
    "Tomato Soup": {"discount_percentage": 10, "offer_active": True},
    "Sweet Corn Soup": {"discount_percentage": 15, "offer_active": True},
    "Hot & Sour Soup": {"discount_percentage": 20, "offer_active": True},
    "Chicken Manchow Soup": {"discount_percentage": 10, "offer_active": True},
    "Angaar Paneer Tikka": {"discount_percentage": 15, "offer_active": True},
    "Tandoori Murgh (Half Handi)": {"discount_percentage": 10, "offer_active": True},
    "Classic Murgh Chicken Tikka": {"discount_percentage": 15, "offer_active": True},
    "Afghani Malai Paneer Tikka": {"discount_percentage": 20, "offer_active": True},
    "Amritsari Tawa Fish Tikka": {"discount_percentage": 15, "offer_active": True},
    "Veg Thali": {"discount_percentage": 10, "offer_active": True},
    "Chicken Thali": {"discount_percentage": 15, "offer_active": True},
    "South Indian Meals": {"discount_percentage": 20, "offer_active": True},
    "Biryani Combo": {"discount_percentage": 10, "offer_active": True},
    "Kesariya Mango Lassi": {"discount_percentage": 10, "offer_active": True},
    "Amritsari Sweet Malai Lassi": {"discount_percentage": 20, "offer_active": True},
    "Spiced Masala Chaas (Buttermilk)": {"discount_percentage": 15, "offer_active": True},
    "Royal Saffron Badam Milk": {"discount_percentage": 15, "offer_active": True},
    "Fresh Mint Lime Soda": {"discount_percentage": 10, "offer_active": True},
}

class Command(BaseCommand):
    help = "Copy offer fields from local (initialData.ts) to live database by matching dish name."

    def add_arguments(self, parser):
        parser.add_argument(
            "--apply",
            action="store_true",
            help="Actually update offer fields. Without this flag, only a preview is shown.",
        )

    def handle(self, *args, **options):
        apply_mode = options["apply"]

        # Fetch all live menu items with their categories
        live_items = list(
            MenuItem.objects.select_related("category").filter(is_deleted=False)
        )
        live_by_name = {}
        for item in live_items:
            live_by_name[item.name] = item

        # Step 1: Match local offers to live dishes by name
        matched = []  # (live_item, offer_data)
        unmatched_local = []  # local dish names not found in live DB
        for dish_name, offer in LOCAL_OFFERS.items():
            if dish_name in live_by_name:
                matched.append((live_by_name[dish_name], offer))
            else:
                unmatched_local.append(dish_name)

        # Step 2: Count offers per category after matching
        cat_offer_count = defaultdict(int)
        for item, _ in matched:
            if item.category:
                cat_offer_count[item.category.slug] += 1

        # Step 3: For ALL live categories with fewer than 4 offers, suggest more
        suggestions = []  # (live_item, suggested_discount)

        # Build a set of dish names already getting offers (matched + already suggested)
        dishes_with_offers = {item.name for item, _ in matched}

        # Get all categories from live database
        live_categories = list(
            Category.objects.filter(items__is_deleted=False).distinct()
        )

        for cat in live_categories:
            cat_slug = cat.slug
            current_count = cat_offer_count.get(cat_slug, 0)
            if current_count >= 4:
                continue

            needed = 4 - current_count

            # Find dishes in this category that don't already have offers
            cat_dishes = [
                item
                for item in live_items
                if item.category and item.category.slug == cat_slug
                and item.name not in dishes_with_offers
            ]

            for item in cat_dishes:
                if needed <= 0:
                    break
                suggestions.append((item, 10))  # 10% default discount
                dishes_with_offers.add(item.name)
                needed -= 1

        # Step 4: Build the full list of changes
        changes = []
        for item, offer in matched:
            changes.append(
                {
                    "item": item,
                    "discount_percentage": offer["discount_percentage"],
                    "offer_active": offer["offer_active"],
                    "offer_start_date": None,
                    "offer_end_date": None,
                    "source": "local",
                }
            )
        for item, disc in suggestions:
            changes.append(
                {
                    "item": item,
                    "discount_percentage": disc,
                    "offer_active": True,
                    "offer_start_date": None,
                    "offer_end_date": None,
                    "source": "suggested",
                }
            )

        # Step 5: Print preview
        self.stdout.write(self.style.HTTP_INFO("=" * 60))
        self.stdout.write(self.style.HTTP_INFO("COPY OFFERS TO LIVE - PREVIEW"))
        self.stdout.write(self.style.HTTP_INFO("=" * 60))
        self.stdout.write(f"Live dishes total: {len(live_items)}")
        self.stdout.write(f"Local offers to copy: {len(matched)}")
        self.stdout.write(f"Local offers unmatched (not in live DB): {len(unmatched_local)}")
        self.stdout.write(f"Suggested offers (< 4 per category): {len(suggestions)}")
        self.stdout.write(f"Total changes: {len(changes)}")
        self.stdout.write("")

        if unmatched_local:
            self.stdout.write(self.style.WARNING("Unmatched local dishes (not in live DB):"))
            for name in unmatched_local:
                self.stdout.write(f"  - {name}")
            self.stdout.write("")

        self.stdout.write("Changes to make (offer fields only):")
        for ch in changes:
            item = ch["item"]
            cat_name = item.category.name if item.category else "—"
            self.stdout.write(
                f"  [{ch['source']:>9}] {item.name} | {cat_name} | "
                f"disc={ch['discount_percentage']}% | active={ch['offer_active']} | "
                f"start={ch['offer_start_date']} | end={ch['offer_end_date']}"
            )

        self.stdout.write("")
        self.stdout.write(self.style.HTTP_INFO("=" * 60))
        self.stdout.write("Update only: discount_percentage, offer_active,")
        self.stdout.write("offer_start_date, offer_end_date")
        self.stdout.write("No adding, deleting, or price changes.")
        self.stdout.write(self.style.HTTP_INFO("=" * 60))

        if not apply_mode:
            self.stdout.write(
                self.style.WARNING(
                    "\nDRY RUN ONLY - no changes made. Re-run with --apply to update."
                )
            )
            return

        # Step 6: Apply changes
        updated = 0
        for ch in changes:
            item = ch["item"]
            item.discount_percentage = ch["discount_percentage"]
            item.offer_active = ch["offer_active"]
            item.offer_start_date = ch["offer_start_date"]
            item.offer_end_date = ch["offer_end_date"]
            item.save()
            updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"\nUpdated {updated} menu item(s) with offer fields."
            )
        )