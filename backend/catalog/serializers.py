import re

from django.db import transaction
from rest_framework import serializers

from .models import Article, Category, Dealer, Decor, Document, Faq, Product, Request, RequestItem, Service, SiteSettings


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['slug', 'name', 'text']


class DecorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Decor
        fields = ['slug', 'name', 'color', 'wood']


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(slug_field='slug', read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ['slug', 'name', 'category', 'system', 'text', 'unit', 'chambers', 'price', 'paintable', 'image', 'shape']

    def get_image(self, obj):
        return obj.image.url if obj.image else None


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['slug', 'name', 'text', 'body']


class ArticleSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = ['kind', 'slug', 'title', 'excerpt', 'body', 'image', 'date']

    def get_image(self, obj):
        return obj.image.url if obj.image else None


class FaqSerializer(serializers.ModelSerializer):
    class Meta:
        model = Faq
        fields = ['question', 'answer']


class DealerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dealer
        fields = ['id', 'name', 'city', 'address', 'phone']


class DocumentSerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ['id', 'title', 'file']

    def get_file(self, obj):
        return obj.file.url


class SiteSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = ['phone', 'whatsapp', 'telegram', 'instagram', 'email', 'address', 'hours']


class ItemSerializer(serializers.ModelSerializer):
    product = serializers.SlugRelatedField(slug_field='slug', queryset=Product.objects.filter(active=True))
    decor = serializers.SlugRelatedField(slug_field='slug', queryset=Decor.objects.all(), allow_null=True, required=False)

    class Meta:
        model = RequestItem
        fields = ['product', 'decor', 'quantity']

    def validate(self, data):
        if not data['product'].paintable:
            data['decor'] = None
        return data


def normalize_phone(value):
    """0700 123 456, 700123456 и 996700123456 -> +996700123456. Другие страны: только с плюсом."""
    digits = re.sub(r'\D', '', value)
    if value.strip().startswith('+') and not digits.startswith('996'):
        if 10 <= len(digits) <= 15:
            return '+' + digits
    else:
        local = re.sub(r'^(996|0)', '', digits)
        if re.fullmatch(r'[2-9]\d{8}', local):
            return '+996' + local
    raise serializers.ValidationError('Проверьте номер. Пример: 0700 123 456 или +996 700 123 456.')


class RequestSerializer(serializers.ModelSerializer):
    items = ItemSerializer(many=True, required=False, max_length=100)
    consent = serializers.BooleanField(write_only=True)

    class Meta:
        model = Request
        fields = ['id', 'name', 'phone', 'city', 'channel', 'comment', 'consent', 'items']
        read_only_fields = ['id']

    def validate_phone(self, value):
        return normalize_phone(value)

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError('Нужно согласие на обработку данных.')
        return value

    @transaction.atomic
    def create(self, data):
        data.pop('consent')
        items = data.pop('items', [])
        request = Request.objects.create(**data)
        RequestItem.objects.bulk_create(RequestItem(request=request, **item) for item in items)
        return request
