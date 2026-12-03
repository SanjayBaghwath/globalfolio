from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from portfolio import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.index, name='index'),
    path('api/register/', views.api_register, name='api_register'),
    path('api/login/', views.api_login, name='api_login'),
    path('logout/', views.user_logout, name='logout'),
    
    # Profile Image API Endpoints
    path('api/profile/upload-image/', views.upload_profile_image, name='upload_profile_image'),
    path('api/profile/remove-image/', views.remove_profile_image, name='remove_profile_image'),
]

# Serve media files in development mode
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)