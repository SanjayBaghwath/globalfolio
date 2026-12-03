import os
from django.db import models
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from PIL import Image

def validate_profile_image(image):
    # 1. File Size Validation (Max 5MB)
    max_size_mb = 5
    if image.size > max_size_mb * 1024 * 1024:
        raise ValidationError(f"Image file size cannot exceed {max_size_mb}MB.")

    # 2. Extension Validation
    ext = os.path.splitext(image.name)[1].lower()
    valid_extensions = ['.jpg', '.jpeg', '.png', '.webp']
    if ext not in valid_extensions:
        raise ValidationError("Unsupported file format. Please upload JPG, JPEG, PNG, or WEBP.")

    # 3. Image Integrity Check
    try:
        img = Image.open(image)
        img.verify()
    except Exception:
        raise ValidationError("Uploaded file is not a valid image.")

def user_avatar_path(instance, filename):
    ext = filename.split('.')[-1]
    return f'profile_images/user_{instance.user.id}.{ext}'

CURRENCY_CHOICES = [
    ('USD', 'USD ($)'),
    ('EUR', 'EUR (€)'),
    ('GBP', 'GBP (£)'),
    ('JPY', 'JPY (¥)'),
    ('INR', 'INR (₹)'),
    ('CAD', 'CAD ($)'),
    ('AUD', 'AUD ($)'),
]

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    base_currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='USD')
    avatar = models.ImageField(
        upload_to=user_avatar_path,
        validators=[validate_profile_image],
        default='profile_images/default.png',
        blank=True
    )

    def save(self, *args, **kwargs):
        # Delete old avatar image file when updating with a new one
        if self.pk:
            try:
                old_avatar = UserProfile.objects.get(pk=self.pk).avatar
                if old_avatar and old_avatar != self.avatar and old_avatar.name != 'profile_images/default.png':
                    if os.path.isfile(old_avatar.path):
                        os.remove(old_avatar.path)
            except UserProfile.DoesNotExist:
                pass
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.username}'s Profile"


class Asset(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assets')
    name = models.CharField(max_length=100)
    sub_text = models.CharField(max_length=100)
    category = models.CharField(max_length=50) # e.g., 'us-stock', 'eu-stock', 'uk-stock', 'crypto'
    amount_usd = models.DecimalField(max_digits=12, decimal_places=2)
    weight_percentage = models.IntegerField(default=20)

    def __str__(self):
        return f"{self.name} - ${self.amount_usd}"