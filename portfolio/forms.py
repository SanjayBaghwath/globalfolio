from django import forms
from .models import UserProfile

class ProfileImageForm(forms.ModelForm):
    class Meta:
        model = UserProfile
        fields = ['avatar']

    def clean_avatar(self):
        avatar = self.cleaned_data.get('avatar')
        if avatar and hasattr(avatar, 'content_type'):
            allowed_types = ['image/jpeg', 'image/png', 'image/webp']
            if avatar.content_type not in allowed_types:
                raise forms.ValidationError("Invalid file type. Allowed formats: JPEG, PNG, WEBP.")
        return avatar