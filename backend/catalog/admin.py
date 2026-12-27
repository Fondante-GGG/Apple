from django.contrib import admin

from .models import (Article, Category, Dealer, Decor, Document, Faq, Product, Request,
                     RequestItem, Service, SiteSettings, Translation)


@admin.register(Category, Decor, Service)
class OrderedAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'position']
    list_editable = ['position']
    prepopulated_fields = {'slug': ['name']}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'system', 'chambers', 'price', 'active', 'position']
    list_editable = ['price', 'active', 'position']
    list_filter = ['category', 'system', 'active']
    list_select_related = ['category']
    search_fields = ['name', 'text']
    prepopulated_fields = {'slug': ['name']}


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ['title', 'kind', 'date', 'active']
    list_filter = ['kind', 'active']
    search_fields = ['title', 'body']
    prepopulated_fields = {'slug': ['title']}


@admin.register(Faq)
class FaqAdmin(admin.ModelAdmin):
    list_display = ['question', 'position']
    list_editable = ['position']


@admin.register(Dealer)
class DealerAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'phone']
    list_filter = ['city']


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'position']
    list_editable = ['position']


@admin.register(Translation)
class TranslationAdmin(admin.ModelAdmin):
    list_display = ['ru', 'ky']
    search_fields = ['ru', 'ky']


class ItemInline(admin.TabularInline):
    model = RequestItem
    extra = 0


@admin.register(Request)
class RequestAdmin(admin.ModelAdmin):
    list_display = ['id', 'created', 'name', 'phone', 'city', 'channel', 'status']
    list_display_links = ['id', 'name']
    list_editable = ['status']
    list_filter = ['status', 'channel', 'city', 'created']
    search_fields = ['name', 'phone']
    readonly_fields = ['created']
    inlines = [ItemInline]
