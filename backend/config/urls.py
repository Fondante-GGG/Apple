from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

admin.site.site_header = admin.site.site_title = 'Apple Profiles'
admin.site.index_title = 'Управление сайтом'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('catalog.urls')),
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]
