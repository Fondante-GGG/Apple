from django.db import migrations


def fill(apps, schema_editor):
    Product = apps.get_model('catalog', 'Product')
    for size in ('60', '70'):
        Product.objects.filter(slug__in=[f'{n}-{size}' for n in ('rama', 'stvorka', 'impost')]).update(system=size)


class Migration(migrations.Migration):
    dependencies = [('catalog', '0002_content')]
    operations = [migrations.RunPython(fill, migrations.RunPython.noop)]
