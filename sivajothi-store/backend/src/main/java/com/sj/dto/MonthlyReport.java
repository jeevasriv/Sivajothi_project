package com.sj.dto;

import java.math.BigDecimal;
import java.util.List;

public record MonthlyReport(int year,int month,long totalOrders,long completedOrders,long pendingOrders,
    long cancelledOrders,BigDecimal totalSales,BigDecimal paymentsReceived,BigDecimal pendingPayments,
    long totalEnquiries,long totalQuotations,List<ProductTotal> topProducts) {
  public record ProductTotal(String product,long quantity,BigDecimal sales) {}
}
