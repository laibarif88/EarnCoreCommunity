import os
import sys
import django

# Add the project root to PYTHONPATH
sys.path.append("F:/INTERNSHIP/NEKSOGIX INTERNSHIP/Clients Projects/Chris-Grey/Aville/aiville")
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'aiville.settings')

# Setup Django
django.setup()

from accounts.models import IconColor, Community


def populate_data():
    # Icon colors dictionary
    icon_colors = {
        "business": "#2c3e50",  # Dark Blue
        "chart": "#009688",     # Teal
        "briefcase": "#795548", # Brown
        "pen": "#ff5722",       # Deep Orange
        "heart": "#f44336",     # Red
        "users": "#9c27b0",     # Purple
        "dollarSign": "#4caf50", # Green
        "house": "#e91e63",     # Pink
        "ecommerce": "#ff9800", # Orange
        "scale": "#673ab7",     # Deep Purple
    }

    # Populate IconColor table
    for name, color_code in icon_colors.items():
        IconColor.objects.get_or_create(name=name, color_code=color_code)

    # Communities list
    communities = [
        {"label": "Entrepreneurs", "icon_name": "briefcase", "members_count": "4.2M members"},
        {"label": "Startups", "icon_name": "chart", "members_count": "1.7M members"},
        {"label": "Small Business", "icon_name": "business", "members_count": "1.8M members"},
        {"label": "Business", "icon_name": "briefcase", "members_count": "2.3M members"},
        {"label": "Marketing", "icon_name": "chart", "members_count": "1.5M members"},
        {"label": "Entrepreneurial Ride", "icon_name": "heart", "members_count": "525K members"},
        {"label": "Business Ideas", "icon_name": "users", "members_count": "278K members"},
        {"label": "SaaS Owners", "icon_name": "users", "members_count": "176K members"},
        {"label": "Personal Finance", "icon_name": "dollarSign", "members_count": "20M members"},
        {"label": "Law Advice", "icon_name": "scale", "members_count": "2.8M members"},
        {"label": "Work From Home", "icon_name": "house", "members_count": "606K members"},
        {"label": "Side Hustle", "icon_name": "chart", "members_count": "2.5M members"},
        {"label": "Freelance", "icon_name": "briefcase", "members_count": "570K members"},
        {"label": "Sales", "icon_name": "dollarSign", "members_count": "364K members"},
        {"label": "Ecommerce", "icon_name": "ecommerce", "members_count": "492K members"},
    ]

    # Populate Community table
    for community in communities:
        icon_color = IconColor.objects.get(name=community["icon_name"])
        Community.objects.get_or_create(
            label=community["label"],
            icon_name=community["icon_name"],
            icon_color=icon_color,
            members_count=community["members_count"],
        )

    print("Database populated successfully!")


if __name__ == "__main__":
    populate_data()
