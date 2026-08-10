# Generated migration for daily_number field

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0012_receiptsettings'),
    ]

    operations = [
        migrations.AddField(
            model_name='order',
            name='daily_number',
            field=models.PositiveIntegerField(default=0),
        ),
    ]
