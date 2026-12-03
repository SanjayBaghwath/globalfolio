import os
from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from django.core.serializers import serialize
from django.core.paginator import Paginator

from .models import UserProfile, Asset
from .forms import ProfileImageForm


def index(request):
    """Render the landing page with user profile data and paginated database assets."""
    user_assets_json = "[]"
    base_currency = "USD"

    if request.user.is_authenticated:
        # Get or create user profile
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        base_currency = profile.base_currency

        # Fetch assets for authenticated user (ordered for consistent pagination)
        assets_queryset = Asset.objects.filter(user=request.user).order_by('-id')
        user_assets_json = serialize('json', assets_queryset)
    else:
        # Fetch all assets for display preview if anonymous
        assets_queryset = Asset.objects.all().order_by('-id')

    # --- PAGINATION LOGIC ---
    ITEMS_PER_PAGE = 5  # Change this number to display more or fewer records per page
    paginator = Paginator(assets_queryset, ITEMS_PER_PAGE)
    page_number = request.GET.get('page', 1)
    page_obj = paginator.get_page(page_number)  # Safely handles invalid/out-of-range page numbers

    context = {
        'assets': page_obj,      # Contains only the current page's records
        'page_obj': page_obj,    # Used for pagination controls (Next, Previous, Page numbers)
        'user_assets': user_assets_json,
        'base_currency': base_currency,
    }
    return render(request, 'index.html', context)


@require_POST
def api_register(request):
    """API endpoint to register a new user and create their UserProfile."""
    name = request.POST.get('name', '').strip()
    email = request.POST.get('email', '').strip().lower()
    password = request.POST.get('password', '')
    base_currency = request.POST.get('base_currency', 'USD')

    if not email or not password:
        return JsonResponse({'success': False, 'error': 'Email and password are required.'}, status=400)

    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        return JsonResponse({'success': False, 'error': 'An account with this email already exists.'}, status=400)

    # Create User
    first_name = name.split(' ')[0] if name else email.split('@')[0]
    user = User.objects.create_user(username=email, email=email, password=password, first_name=first_name)

    # Create UserProfile with chosen base currency
    UserProfile.objects.create(user=user, base_currency=base_currency)

    # Automatically log the user in
    login(request, user)

    return JsonResponse({
        'success': True,
        'name': user.first_name,
        'message': 'Account created successfully!'
    })


@require_POST
def api_login(request):
    """API endpoint for authenticating user sign in."""
    email = request.POST.get('email', '').strip().lower()
    password = request.POST.get('password', '')

    if not email or not password:
        return JsonResponse({'success': False, 'error': 'Email and password are required.'}, status=400)

    # Authenticate user using email as username
    user = authenticate(request, username=email, password=password)

    if user is not None:
        login(request, user)
        # Ensure profile exists upon login
        UserProfile.objects.get_or_create(user=user)
        return JsonResponse({'success': True, 'message': 'Logged in successfully!'})
    else:
        return JsonResponse({'success': False, 'error': 'Invalid email or password.'}, status=400)


def user_logout(request):
    """Sign out the current user."""
    logout(request)
    return redirect('index')


@login_required
@require_POST
def upload_profile_image(request):
    """API endpoint to upload and validate user profile image."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)

    if 'avatar' not in request.FILES:
        return JsonResponse({'success': False, 'error': 'No image file uploaded.'}, status=400)

    form = ProfileImageForm(request.POST, request.FILES, instance=profile)

    if form.is_valid():
        saved_profile = form.save()
        return JsonResponse({
            'success': True,
            'avatar_url': saved_profile.avatar.url,
            'message': 'Profile picture updated successfully!'
        })
    else:
        # Extract the first validation error message
        errors = [err for field_errs in form.errors.values() for err in field_errs]
        return JsonResponse({'success': False, 'error': errors[0]}, status=400)


@login_required
@require_POST
def remove_profile_image(request):
    """API endpoint to remove custom profile image and revert to default."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    
    if profile.avatar and profile.avatar.name != 'profile_images/default.png':
        if os.path.isfile(profile.avatar.path):
            os.remove(profile.avatar.path)
        profile.avatar = 'profile_images/default.png'
        profile.save()

    return JsonResponse({
        'success': True,
        'avatar_url': '/media/profile_images/default.png',
        'message': 'Profile image removed.'
    })