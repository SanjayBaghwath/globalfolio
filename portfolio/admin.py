from django.contrib import admin
from .models import UserProfile, Asset

admin.site.register(UserProfile)
admin.site.register(Asset)