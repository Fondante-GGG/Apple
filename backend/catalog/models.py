from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator, RegexValidator
from django.db import models
from django.utils import timezone

hex_color = RegexValidator(r'^#[0-9a-fA-F]{6}$', 'Цвет в формате #rrggbb')


def _check_polygon(poly):
    if not isinstance(poly, list) or len(poly) < 3:
        raise ValidationError('Контур: список не менее чем из трёх точек [x, y]')
    for point in poly:
        if not (isinstance(point, list) and len(point) == 2
                and all(isinstance(n, (int, float)) and not isinstance(n, bool) for n in point)):
            raise ValidationError('Каждая точка: два числа [x, y] в миллиметрах')


def validate_shape(value):
    if not isinstance(value, dict) or 'outer' not in value:
        raise ValidationError('Нужен объект с полем outer')
    _check_polygon(value['outer'])
    for key in ('holes', 'seals'):
        polygons = value.get(key, [])
        if not isinstance(polygons, list):
            raise ValidationError(f'{key}: нужен список контуров')
        for poly in polygons:
            _check_polygon(poly)
    if not isinstance(value.get('long', 1), (int, float)):
        raise ValidationError('long: нужно число')


class Ordered(models.Model):
    slug = models.SlugField('Адрес (slug)', unique=True)
    name = models.CharField('Название', max_length=120)
    position = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        abstract = True
        ordering = ['position', 'id']

    def __str__(self):
        return self.name


class Category(Ordered):
    text = models.CharField('Описание', max_length=200, blank=True)

    class Meta(Ordered.Meta):
        verbose_name, verbose_name_plural = 'категория', 'категории'


class Decor(Ordered):
    color = models.CharField('Цвет', max_length=7, validators=[hex_color])
    wood = models.CharField('Цвет волокон дерева', max_length=7, blank=True, validators=[hex_color])

    class Meta(Ordered.Meta):
        verbose_name, verbose_name_plural = 'декор', 'декоры'


class Product(Ordered):
    category = models.ForeignKey(Category, models.PROTECT, related_name='products', verbose_name='Категория')
    system = models.CharField('Система', max_length=4, blank=True, choices=[('60', '60 мм'), ('70', '70 мм')],
                              help_text='Пусто: подходит к любой системе')
    text = models.TextField('Описание', blank=True)
    unit = models.CharField('Единица', max_length=10, default='м')
    chambers = models.PositiveSmallIntegerField('Камер', null=True, blank=True)
    price = models.DecimalField('Цена, сом', max_digits=9, decimal_places=2, null=True, blank=True,
                                validators=[MinValueValidator(0)], help_text='Если пусто, на сайте «Цена по запросу»')
    paintable = models.BooleanField('Доступны декоры', default=True)
    active = models.BooleanField('Показывать на сайте', default=True)
    image = models.ImageField('Своё фото', upload_to='products/', blank=True,
                              help_text='Если пусто, показывается нарисованное изображение')
    shape = models.JSONField('Сечение, мм', validators=[validate_shape])

    class Meta(Ordered.Meta):
        verbose_name, verbose_name_plural = 'товар', 'товары'


class Service(Ordered):
    text = models.CharField('Кратко', max_length=250)
    body = models.TextField('Подробно', blank=True)
    active = models.BooleanField('Показывать на сайте', default=True)

    class Meta(Ordered.Meta):
        verbose_name, verbose_name_plural = 'услуга', 'услуги'


class Article(models.Model):
    class Kind(models.TextChoices):
        NEWS = 'news', 'Новость'
        ARTICLE = 'article', 'Статья'
        PROJECT = 'project', 'Проект'

    kind = models.CharField('Вид', max_length=8, choices=Kind, default=Kind.NEWS)
    slug = models.SlugField('Адрес (slug)', unique=True)
    title = models.CharField('Заголовок', max_length=160)
    excerpt = models.CharField('Кратко', max_length=300)
    body = models.TextField('Текст', help_text='Абзацы разделяйте пустой строкой. Подзаголовок начинайте с ##')
    image = models.ImageField('Фото', upload_to='articles/', blank=True)
    date = models.DateField('Дата', default=timezone.localdate)
    active = models.BooleanField('Показывать на сайте', default=True)

    class Meta:
        ordering = ['-date', '-id']
        verbose_name, verbose_name_plural = 'публикация', 'новости, статьи, проекты'

    def __str__(self):
        return self.title


class Faq(models.Model):
    question = models.CharField('Вопрос', max_length=200, unique=True)
    answer = models.TextField('Ответ')
    position = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['position', 'id']
        verbose_name, verbose_name_plural = 'вопрос', 'частые вопросы'

    def __str__(self):
        return self.question


class Dealer(models.Model):
    name = models.CharField('Название', max_length=120)
    city = models.CharField('Город', max_length=80)
    address = models.CharField('Адрес', max_length=200, blank=True)
    phone = models.CharField('Телефон', max_length=30, blank=True)

    class Meta:
        ordering = ['city', 'name']
        verbose_name, verbose_name_plural = 'дилер', 'офисы и дилеры'

    def __str__(self):
        return f'{self.city}, {self.name}'


class Document(models.Model):
    title = models.CharField('Название', max_length=160)
    file = models.FileField('Файл', upload_to='documents/',
                            validators=[FileExtensionValidator(['pdf', 'jpg', 'jpeg', 'png', 'webp'])])
    position = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['position', 'id']
        verbose_name, verbose_name_plural = 'документ', 'документы и сертификаты'

    def __str__(self):
        return self.title


class Translation(models.Model):
    """Перевод строки сайта. Ключ: русский текст целиком. Нет перевода: показывается русский."""
    ru = models.TextField('Русский текст', unique=True)
    ky = models.TextField('Кыргызча')

    class Meta:
        ordering = ['id']
        verbose_name, verbose_name_plural = 'перевод', 'переводы на кыргызский'

    def __str__(self):
        return self.ru[:80]


class SiteSettings(models.Model):
    phone = models.CharField('Телефон', max_length=30, blank=True)
    whatsapp = models.CharField('WhatsApp', max_length=15, blank=True, help_text='Только цифры, например 996700123456',
                                validators=[RegexValidator(r'^\d{10,15}$', 'Только цифры, 10–15 знаков')])
    telegram = models.URLField('Telegram', blank=True, help_text='Полная ссылка: https://t.me/...')
    instagram = models.URLField('Instagram', blank=True, help_text='Полная ссылка')
    email = models.EmailField('Почта', blank=True)
    address = models.CharField('Адрес', max_length=200, blank=True)
    hours = models.CharField('Часы работы', max_length=100, blank=True)

    class Meta:
        verbose_name = verbose_name_plural = 'контакты компании'

    def __str__(self):
        return 'Контакты компании'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)


class Request(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'Новая'
        WORK = 'work', 'В работе'
        DONE = 'done', 'Завершена'

    class Channel(models.TextChoices):
        CALL = 'call', 'Звонок'
        WHATSAPP = 'whatsapp', 'WhatsApp'
        TELEGRAM = 'telegram', 'Telegram'

    created = models.DateTimeField('Создана', auto_now_add=True)
    status = models.CharField('Статус', max_length=8, choices=Status, default=Status.NEW, db_index=True)
    name = models.CharField('Имя', max_length=80)
    phone = models.CharField('Телефон', max_length=30)
    city = models.CharField('Город', max_length=80, blank=True)
    channel = models.CharField('Как связаться', max_length=8, choices=Channel, default=Channel.CALL)
    comment = models.TextField('Комментарий', blank=True, max_length=2000)

    class Meta:
        ordering = ['-created']
        verbose_name, verbose_name_plural = 'заявка', 'заявки'

    def __str__(self):
        return f'№{self.pk}, {self.name}'


class RequestItem(models.Model):
    request = models.ForeignKey(Request, models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, models.PROTECT, verbose_name='Товар')
    decor = models.ForeignKey(Decor, models.PROTECT, null=True, blank=True, verbose_name='Декор')
    quantity = models.PositiveIntegerField('Количество', validators=[MinValueValidator(1), MaxValueValidator(100000)])

    class Meta:
        verbose_name, verbose_name_plural = 'позиция', 'позиции'

    def __str__(self):
        return f'{self.product}: {self.quantity} {self.product.unit}'
