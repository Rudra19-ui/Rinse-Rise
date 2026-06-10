from django.urls import path

from .views import (
    AnalyticsView,
    DailyReportView,
    DashboardView,
    MonthlyReportView,
    RevenueReportView,
    WeeklyReportView,
)

urlpatterns = [
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('daily/', DailyReportView.as_view(), name='daily_report'),
    path('weekly/', WeeklyReportView.as_view(), name='weekly_report'),
    path('monthly/', MonthlyReportView.as_view(), name='monthly_report'),
    path('revenue/', RevenueReportView.as_view(), name='revenue_report'),
    path('analytics/', AnalyticsView.as_view(), name='analytics'),
]
