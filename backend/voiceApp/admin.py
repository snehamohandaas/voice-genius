from django.contrib import admin

from .models import AppFormSubmission


@admin.register(AppFormSubmission)
class AppFormSubmissionAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "company", "email", "submitted_at")
    list_filter = ("submitted_at",)
    search_fields = ("first_name", "last_name", "company", "email")
    readonly_fields = ("submitted_at",)
