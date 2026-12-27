from django.db import transaction
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .caching import flush
from .models import (Article, Category, Dealer, Decor, Document, Faq, Product, Service,
                     SiteSettings, Translation)


@receiver([post_save, post_delete])
def catalog_changed(sender, **kwargs):
    if sender in (Article, Category, Dealer, Decor, Document, Faq, Product, Service, SiteSettings, Translation):
        transaction.on_commit(flush)
