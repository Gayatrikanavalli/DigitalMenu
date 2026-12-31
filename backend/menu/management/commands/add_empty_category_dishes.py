import urllib.request
from django.conf import settings
from django.core.management.base import BaseCommand

from menu.models import Category, MenuItem

# Category definitions mirroring src/lib/initialData.ts INITIAL_CATEGORIES
CATEGORIES_BY_SLUG = {
    "thalis-combos": {
        "name": "Thalis & Combos",
        "icon": "UtensilsCrossed",
    },
    "chaat-street-food": {
        "name": "Chaat & Street Food",
        "icon": "UtensilsCrossed",
    },
    "soups": {
        "name": "Soups",
        "icon": "Soup",
    },
    "rolls-wraps": {
        "name": "Rolls & Wraps",
        "icon": "UtensilsCrossed",
    },
    "momos": {
        "name": "Momos",
        "icon": "UtensilsCrossed",
    },
}

EMPTY_CATEGORY_SLUGS = list(CATEGORIES_BY_SLUG.keys())

DISHES_BY_CATEGORY = {
    "thalis-combos": [
        {
            "slug": "veg-thali",
            "name": "Veg Thali",
            "description": "A wholesome platter of dal, seasonal sabzi, rice, roti, pickle, and dessert.",
            "price": 220,
            "image": "https://images.pexels.com/photos/32797056/pexels-photo-32797056.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 15,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "chicken-thali",
            "name": "Chicken Thali",
            "description": "Hearty chicken curry thali served with rice, roti, dal, salad, and pickle.",
            "price": 290,
            "image": "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "non-veg",
            "spiciness": "medium",
            "preparation_time_mins": 18,
            "discount_percentage": 15,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "south-indian-meals",
            "name": "South Indian Meals",
            "description": "Traditional banana-leaf style meal with rice, sambar, rasam, poriyal, and curd.",
            "price": 180,
            "image": "https://images.pexels.com/photos/5410418/pexels-photo-5410418.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 12,
            "discount_percentage": 20,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "biryani-combo",
            "name": "Biryani Combo",
            "description": "Flavorful biryani served with raita, salan, and a boiled egg for a complete meal.",
            "price": 320,
            "image": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80&auto=format&fit=crop",
            "food_type": "non-veg",
            "spiciness": "medium",
            "preparation_time_mins": 20,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
    ],
    "chaat-street-food": [
        {
            "slug": "pani-puri",
            "name": "Pani Puri",
            "description": "Crisp puris filled with spiced potato and tangy mint-tamarind water.",
            "price": 60,
            "image": "https://images.pexels.com/photos/13063302/pexels-photo-13063302.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 5,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "bhel-puri",
            "name": "Bhel Puri",
            "description": "Puffed rice tossed with onions, chutneys, sev, and a squeeze of lemon.",
            "price": 80,
            "image": "https://images.pexels.com/photos/34270742/pexels-photo-34270742.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 5,
            "discount_percentage": 15,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "dahi-puri",
            "name": "Dahi Puri",
            "description": "Crisp puris topped with spiced potato, chilled yogurt, chutneys, and sev.",
            "price": 90,
            "image": "https://images.pexels.com/photos/40000375/pexels-photo-40000375.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "veg",
            "spiciness": "mild",
            "preparation_time_mins": 6,
            "discount_percentage": 20,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "pav-bhaji",
            "name": "Pav Bhaji",
            "description": "Buttery mashed vegetable curry served with toasted pav and chopped onions.",
            "price": 150,
            "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Bambayya_Pav_bhaji.jpg/960px-Bambayya_Pav_bhaji.jpg",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 12,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
    ],
    "soups": [
        {
            "slug": "tomato-soup",
            "name": "Tomato Soup",
            "description": "Smooth tomato soup simmered with herbs and finished with a light seasoning.",
            "price": 110,
            "image": "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "mild",
            "preparation_time_mins": 8,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "sweet-corn-soup",
            "name": "Sweet Corn Soup",
            "description": "Comforting sweet corn soup with tender kernels in a light, savory broth.",
            "price": 120,
            "image": "https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "mild",
            "preparation_time_mins": 8,
            "discount_percentage": 15,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "hot-and-sour-soup",
            "name": "Hot & Sour Soup",
            "description": "Tangy, peppery Indo-Chinese soup with vegetables, vinegar, and chili heat.",
            "price": 130,
            "image": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "spicy",
            "preparation_time_mins": 10,
            "discount_percentage": 20,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "chicken-manchow-soup",
            "name": "Chicken Manchow Soup",
            "description": "Spicy chicken soup with garlic, soy, and crunchy fried noodles on top.",
            "price": 160,
            "image": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80&auto=format&fit=crop",
            "food_type": "non-veg",
            "spiciness": "spicy",
            "preparation_time_mins": 12,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
    ],
    "rolls-wraps": [
        {
            "slug": "paneer-tikka-roll",
            "name": "Paneer Tikka Roll",
            "description": "Smoky paneer tikka wrapped in a soft roti with onions and mint chutney.",
            "price": 160,
            "image": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 10,
            "discount_percentage": 15,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "chicken-kathi-roll",
            "name": "Chicken Kathi Roll",
            "description": "Spiced chicken kathi filling rolled in a flaky paratha with onions and sauce.",
            "price": 190,
            "image": "https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "non-veg",
            "spiciness": "spicy",
            "preparation_time_mins": 12,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "egg-roll",
            "name": "Egg Roll",
            "description": "Flaky paratha layered with egg, wrapped with onions, cucumber, and sauces.",
            "price": 120,
            "image": "https://images.pexels.com/photos/2955819/pexels-photo-2955819.jpeg?auto=compress&cs=tinysrgb&w=800",
            "food_type": "non-veg",
            "spiciness": "medium",
            "preparation_time_mins": 8,
            "discount_percentage": 20,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "veg-frankie",
            "name": "Veg Frankie",
            "description": "Mumbai-style potato and veggie filling rolled in a soft roti with tangy masala.",
            "price": 110,
            "image": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 8,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
    ],
    "momos": [
        {
            "slug": "veg-steamed-momos",
            "name": "Veg Steamed Momos",
            "description": "Steamed dumplings stuffed with seasoned mixed vegetables, served with spicy chutney.",
            "price": 120,
            "image": "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "mild",
            "preparation_time_mins": 12,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "chicken-steamed-momos",
            "name": "Chicken Steamed Momos",
            "description": "Juicy steamed chicken dumplings seasoned with herbs and served with red chutney.",
            "price": 150,
            "image": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&q=80&auto=format&fit=crop",
            "food_type": "non-veg",
            "spiciness": "medium",
            "preparation_time_mins": 12,
            "discount_percentage": 15,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "paneer-fried-momos",
            "name": "Paneer Fried Momos",
            "description": "Crispy fried momos filled with spiced paneer, served with a fiery dip.",
            "price": 160,
            "image": "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=800&q=80&auto=format&fit=crop",
            "food_type": "veg",
            "spiciness": "medium",
            "preparation_time_mins": 14,
            "discount_percentage": 20,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
        {
            "slug": "tandoori-chicken-momos",
            "name": "Tandoori Chicken Momos",
            "description": "Chicken momos tossed in smoky tandoori marinade and char-grilled for bold flavor.",
            "price": 190,
            "image": "https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?w=800&q=80&auto=format&fit=crop",
            "food_type": "non-veg",
            "spiciness": "spicy",
            "preparation_time_mins": 15,
            "discount_percentage": 10,
            "is_available": True,
            "is_active": True,
            "is_special": False,
            "is_popular": False,
        },
    ],
}


def check_image_url(url):
    """Return True if the image URL responds with HTTP 200."""
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status == 200
    except Exception:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                return resp.status == 200
        except Exception:
            return False


class Command(BaseCommand):
    help = "Add missing dishes for empty categories (Thalis & Combos, Chaat & Street Food, Soups, Rolls & Wraps, Momos)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--apply",
            action="store_true",
            help="Actually insert missing dishes. Without this flag, only a preview is shown.",
        )
        parser.add_argument(
            "--check-images",
            action="store_true",
            help="Verify image URLs are reachable (may be slow).",
        )

    def handle(self, *args, **options):
        apply_mode = options["apply"]
        check_images = options["check_images"]

        existing_slugs = set(
            MenuItem.objects.values_list("slug", flat=True)
        )
        existing_category_slugs = set(
            Category.objects.values_list("slug", flat=True)
        )

        total_categories_to_create = 0
        total_dishes_to_create = 0
        total_dishes_to_skip = 0
        image_issues = []

        self.stdout.write(self.style.HTTP_INFO("=" * 60))
        self.stdout.write(self.style.HTTP_INFO("MISSING DISH PREVIEW"))
        self.stdout.write(self.style.HTTP_INFO("=" * 60))

        for cat_slug in EMPTY_CATEGORY_SLUGS:
            cat_info = CATEGORIES_BY_SLUG[cat_slug]
            cat_exists = cat_slug in existing_category_slugs

            if not cat_exists:
                total_categories_to_create += 1
                self.stdout.write(
                    self.style.WARNING(
                        f"\n[CREATE CATEGORY] {cat_info['name']} (slug: {cat_slug})"
                    )
                )
            else:
                self.stdout.write(
                    self.style.HTTP_INFO(
                        f"\n[CATEGORY EXISTS] {cat_info['name']} (slug: {cat_slug})"
                    )
                )

            dishes = DISHES_BY_CATEGORY.get(cat_slug, [])
            cat_to_create = []
            cat_to_skip = []

            for dish in dishes:
                if dish["slug"] in existing_slugs:
                    cat_to_skip.append(dish["slug"])
                    total_dishes_to_skip += 1
                    continue

                if check_images:
                    ok = check_image_url(dish["image"])
                    status = "OK" if ok else "BROKEN"
                    if not ok:
                        image_issues.append((dish["slug"], dish["image"]))
                    self.stdout.write(
                        f"  [{status}] {dish['name']} (₹{dish['price']}) - image check: {ok}"
                    )
                else:
                    self.stdout.write(
                        f"  [+] {dish['name']} (₹{dish['price']}) - {dish['image']}"
                    )

                cat_to_create.append(dish)
                total_dishes_to_create += 1

            self.stdout.write(
                f"Category '{cat_slug}': {len(cat_to_create)} dish(es) to add, "
                f"{len(cat_to_skip)} already exist."
            )

        self.stdout.write(self.style.HTTP_INFO("=" * 60))
        self.stdout.write(f"Categories to create: {total_categories_to_create}")
        self.stdout.write(f"Total dishes to create: {total_dishes_to_create}")
        self.stdout.write(f"Total dishes to skip (already exist): {total_dishes_to_skip}")

        if image_issues:
            self.stdout.write(
                self.style.ERROR(
                    f"\nImage URL issues found ({len(image_issues)}):"
                )
            )
            for slug, url in image_issues:
                self.stdout.write(f"  - {slug}: {url}")

        if not apply_mode:
            self.stdout.write(
                self.style.WARNING(
                    "\nDRY RUN ONLY - no changes made. Re-run with --apply to insert."
                )
            )
            return

        # Apply mode: create missing categories first, then insert dishes
        created_categories = 0
        created_dishes = 0

        for cat_slug in EMPTY_CATEGORY_SLUGS:
            cat_info = CATEGORIES_BY_SLUG[cat_slug]

            category, cat_was_created = Category.objects.get_or_create(
                slug=cat_slug,
                defaults={
                    "name": cat_info["name"],
                    "icon": cat_info.get("icon", "UtensilsCrossed"),
                },
            )
            if cat_was_created:
                created_categories += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f"Created category: {cat_info['name']} (slug: {cat_slug})"
                    )
                )

            for dish in DISHES_BY_CATEGORY.get(cat_slug, []):
                if dish["slug"] in existing_slugs:
                    continue

                MenuItem.objects.create(
                    category=category,
                    name=dish["name"],
                    slug=dish["slug"],
                    description=dish["description"],
                    price=dish["price"],
                    image_url=dish["image"],
                    food_type=dish["food_type"],
                    is_available=dish["is_available"],
                    is_active=dish["is_active"],
                    is_special=dish["is_special"],
                    is_popular=dish["is_popular"],
                    spiciness=dish["spiciness"],
                    preparation_time_mins=dish["preparation_time_mins"],
                )
                created_dishes += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"\nCreated {created_categories} category/categories and "
                f"inserted {created_dishes} new menu item(s)."
            )
        )
