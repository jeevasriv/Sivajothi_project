package com.sj.dto;

import com.sj.entity.Order;
import com.sj.entity.Product;
import com.sj.entity.Enquiry;
import com.sj.entity.AdminActivity;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardSummary(long totalOrders, long pendingOrders, long newEnquiries,
    BigDecimal revenueThisMonth, Long unpaidInvoices, long lowStockProducts,
    Map<String, Long> orderStatusCounts, List<Order> recentOrders,
    List<Enquiry> recentEnquiries, List<Product> lowStockItems, List<AdminActivity> recentActivities) {}
