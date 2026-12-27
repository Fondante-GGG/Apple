from django.urls import path

from . import views

urlpatterns = [
    path('catalog/', views.catalog),
    path('requests/', views.create_request),
    path('health/', views.health),
]
