from django.db import models
from django.utils import timezone


class AppFormSubmission(models.Model):
    """A contact form submission.

    This model stores personal data supplied by visitors (name, company, email
    and free-text message). See SECURITY.md for the retention expectations that
    come with deploying it.
    """

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    company = models.CharField(max_length=200)
    email = models.EmailField()
    # Comma-separated list of selected products. Kept as plain text (rather than
    # a related table) because it is display-only and never queried by element;
    # changing the field would require a migration for no functional gain.
    project = models.TextField()
    message = models.TextField()
    submitted_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-submitted_at"]  # newest first

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.company}"
