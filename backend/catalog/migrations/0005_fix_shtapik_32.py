from django.db import migrations

# 32 мм: толщина стеклопакета, а ширина самого штапика 8 мм.
OLD_TEXT = 'Самый широкий штапик: под одинарное стекло или панель.'
NEW_TEXT = 'Узкий штапик шириной 8 мм под стеклопакет толщиной 32 мм.'
OLD_SHAPE = {"outer": [[0, 22], [0, 9], [3.84, 4], [12.8, 1], [24, 0], [32, 0], [32, 22], [29, 22], [29, 27], [26, 27], [26, 22]], "holes": [[[2, 19.5], [2, 10], [6.4, 5.5], [14.4, 3], [29.8, 2.4], [29.8, 19.5]]], "seals": [[[32, 1], [34.5, 1], [34.5, 6], [32, 6]]]}
NEW_SHAPE = {"outer": [[0, 20], [0, 7], [0.96, 3.5], [3.2, 1], [6, 0], [8, 0], [8, 20], [5.5, 20], [5.5, 27.5], [3, 27.5], [3, 20]], "holes": [[[2, 17.5], [2, 7.5], [2.6, 4.8], [3.9, 3], [5.9, 2.4], [5.9, 17.5]]], "seals": [[[8, 1], [10.5, 1], [10.5, 6], [8, 6]]]}


def fix(apps, schema_editor):
    """seed не обновляет существующие товары. Правки из админки не трогаем."""
    product = apps.get_model('catalog', 'Product').objects.filter(slug='shtapik-32').first()
    if not product:
        return
    if product.text == OLD_TEXT:
        product.text = NEW_TEXT
    if product.shape == OLD_SHAPE:
        product.shape = NEW_SHAPE
    product.save()


class Migration(migrations.Migration):
    dependencies = [('catalog', '0004_kyrgyzstan')]
    operations = [migrations.RunPython(fix, migrations.RunPython.noop)]
