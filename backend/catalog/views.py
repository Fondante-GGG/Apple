from django.core.cache import cache
from django.db import connection
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle

from .caching import cached
from .models import (Article, Category, Dealer, Decor, Document, Faq, Product, Service,
                     SiteSettings, Translation)
from .serializers import (ArticleSerializer, CategorySerializer, DealerSerializer, DecorSerializer,
                          DocumentSerializer, FaqSerializer, ProductSerializer, RequestSerializer, ServiceSerializer,
                          SiteSerializer)


class RequestThrottle(SimpleRateThrottle):
    scope = 'requests'

    def get_cache_key(self, request, view):
        return f'throttle:requests:{self.get_ident(request)}'


def build_catalog():
    return {
        'categories': CategorySerializer(Category.objects.all(), many=True).data,
        'decors': DecorSerializer(Decor.objects.all(), many=True).data,
        'products': ProductSerializer(
            Product.objects.filter(active=True).select_related('category')
            .order_by('category__position', 'position', 'id'), many=True).data,
        'services': ServiceSerializer(Service.objects.filter(active=True), many=True).data,
        'articles': ArticleSerializer(Article.objects.filter(active=True), many=True).data,
        'faq': FaqSerializer(Faq.objects.all(), many=True).data,
        'dealers': DealerSerializer(Dealer.objects.all(), many=True).data,
        'documents': DocumentSerializer(Document.objects.all(), many=True).data,
        'ky': dict(Translation.objects.values_list('ru', 'ky')),
        'site': SiteSerializer(SiteSettings.objects.first() or SiteSettings()).data,
    }


@api_view(['GET'])
def catalog(request):
    """Всё содержимое сайта одним ответом: записей десятки, хватает одного ключа в Redis."""
    return Response(cached('all', build_catalog))


@api_view(['POST'])
@throttle_classes([RequestThrottle])
def create_request(request):
    serializer = RequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response({'id': serializer.save().pk}, status=201)


@api_view(['GET'])
def health(request):
    connection.ensure_connection()
    cache.get('health')
    return Response({'ok': True})
