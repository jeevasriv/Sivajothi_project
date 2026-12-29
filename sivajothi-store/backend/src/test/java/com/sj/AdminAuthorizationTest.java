package com.sj;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.math.BigDecimal;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:sivajothi-admin-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.sql.init.mode=never",
    "ADMIN_USERNAME=admin1234@gmail.com",
    "ADMIN_PASSWORD=integration-admin-password"
})
@AutoConfigureMockMvc
class AdminAuthorizationTest {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;

  @Test
  void onlyAdminCanReadAdminDashboard() throws Exception {
    mvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/admin/dashboard").with(httpBasic("staff", "Sivajothi@123")))
        .andExpect(status().isForbidden());
    mvc.perform(get("/api/admin/dashboard").with(httpBasic("admin1234@gmail.com", "integration-admin-password")))
        .andExpect(status().isOk());
  }

  @Test
  void registeredCustomerCannotReadAdminProducts() throws Exception {
    String email = "customer-" + UUID.randomUUID() + "@example.test";
    mvc.perform(post("/api/register").contentType(MediaType.APPLICATION_JSON)
        .content("{\"name\":\"Test Customer\",\"email\":\"" + email + "\",\"password\":\"customer-password-123\"}"))
        .andExpect(status().isCreated());
    mvc.perform(get("/api/admin/products").with(httpBasic(email, "customer-password-123")))
        .andExpect(status().isForbidden());
  }

  @Test
  void adminCanReadProducts() throws Exception {
    mvc.perform(get("/api/admin/products").with(httpBasic("admin1234@gmail.com", "integration-admin-password")))
        .andExpect(status().isOk());
  }

  @Test
  void orderAmountIsProductPriceTimesQuantity() throws Exception {
    String email = "price-check-" + UUID.randomUUID() + "@example.test";
    mvc.perform(post("/api/register").contentType(MediaType.APPLICATION_JSON)
        .content("{\"name\":\"Price Check\",\"email\":\"" + email + "\",\"password\":\"customer-password-123\"}"))
        .andExpect(status().isCreated());
    String productBody = "{\"name\":\"Priced test product " + UUID.randomUUID()
        + "\",\"stock\":20,\"reorderLevel\":2,\"imagePath\":\"photos/test.jpeg\",\"description\":\"Test product\",\"category\":\"Test\",\"price\":12.50,\"hsnCode\":\"481910\"}";
    String productJson = mvc.perform(post("/api/admin/products").with(httpBasic("admin1234@gmail.com", "integration-admin-password"))
        .contentType(MediaType.APPLICATION_JSON).content(productBody)).andExpect(status().isCreated())
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long productId = json.readTree(productJson).get("id").asLong();
    String orderJson = mvc.perform(post("/api/orders").with(httpBasic(email, "customer-password-123"))
        .contentType(MediaType.APPLICATION_JSON).content("{\"productId\":" + productId + ",\"quantity\":3}"))
        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    assertEquals(0, new BigDecimal("37.50").compareTo(json.readTree(orderJson).get("totalAmount").decimalValue()));
    assertEquals(0, new BigDecimal("12.50").compareTo(json.readTree(orderJson).get("unitPriceSnapshot").decimalValue()));
  }

  @Test
  void staffCannotReadAnyAdminModule() throws Exception {
    mvc.perform(get("/api/admin/blogs").with(httpBasic("staff", "Sivajothi@123")))
        .andExpect(status().isForbidden());
    mvc.perform(get("/api/admin/reports/monthly?year=2026&month=12").with(httpBasic("staff", "Sivajothi@123")))
        .andExpect(status().isForbidden());
  }

  @Test
  void invoicePaymentsCanBeRecordedAndCancelledWithoutDeletingRows() throws Exception {
    String email = "invoice-check-" + UUID.randomUUID() + "@example.test";
    mvc.perform(post("/api/register").contentType(MediaType.APPLICATION_JSON)
        .content("{\"name\":\"Invoice Check\",\"email\":\"" + email + "\",\"password\":\"customer-password-123\"}"))
        .andExpect(status().isCreated());
    String productBody = "{\"name\":\"Invoice product " + UUID.randomUUID()
        + "\",\"stock\":20,\"reorderLevel\":2,\"imagePath\":\"photos/test.jpeg\",\"description\":\"Test product\",\"category\":\"Test\",\"price\":5.00,\"hsnCode\":\"481910\"}";
    String productJson = mvc.perform(post("/api/admin/products").with(httpBasic("admin1234@gmail.com", "integration-admin-password"))
        .contentType(MediaType.APPLICATION_JSON).content(productBody)).andExpect(status().isCreated())
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long productId = json.readTree(productJson).get("id").asLong();
    String orderJson = mvc.perform(post("/api/orders").with(httpBasic(email, "customer-password-123"))
        .contentType(MediaType.APPLICATION_JSON).content("{\"productId\":" + productId + ",\"quantity\":2}"))
        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long orderId = json.readTree(orderJson).get("id").asLong();
    String invoiceJson = mvc.perform(post("/api/admin/invoices").with(httpBasic("admin1234@gmail.com", "integration-admin-password"))
        .contentType(MediaType.APPLICATION_JSON).content("{\"orderId\":" + orderId + ",\"gstRate\":18}"))
        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long invoiceId = json.readTree(invoiceJson).get("id").asLong();
    assertEquals(0, new BigDecimal("11.80").compareTo(json.readTree(invoiceJson).get("totalAmount").decimalValue()));
    String paymentJson = mvc.perform(post("/api/admin/invoices/" + invoiceId + "/payments")
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password")).contentType(MediaType.APPLICATION_JSON)
        .content("{\"amount\":4.00,\"method\":\"CASH\",\"reference\":\"cash book\"}"))
        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long paymentId = json.readTree(paymentJson).get("id").asLong();
    mvc.perform(get("/api/admin/invoices").with(httpBasic("admin1234@gmail.com", "integration-admin-password")))
        .andExpect(status().isOk());
    mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/api/admin/payments/" + paymentId + "/cancel")
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password"))).andExpect(status().isOk());
    String afterCancel = mvc.perform(get("/api/admin/invoices/" + invoiceId + "/payments")
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password"))).andExpect(status().isOk())
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    assertEquals(true, json.readTree(afterCancel).get(0).get("cancelled").asBoolean());
    mvc.perform(get("/api/admin/invoices/" + invoiceId + "/pdf").with(httpBasic("admin1234@gmail.com", "integration-admin-password")))
        .andExpect(status().isOk());
  }

  @Test
  void acceptedQuotationConvertsToPricedOrderWithoutAddingGstTwice() throws Exception {
    String enquiryJson = mvc.perform(post("/api/enquiries").contentType(MediaType.APPLICATION_JSON)
        .content("{\"name\":\"Quote Check\",\"company\":\"Test Co\",\"email\":\"quote@example.test\",\"phone\":\"9876543210\",\"description\":\"Need packaging\",\"requirements\":\"Printed carton\"}"))
        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long enquiryId = json.readTree(enquiryJson).get("id").asLong();
    String productBody = "{\"name\":\"Quote product " + UUID.randomUUID()
        + "\",\"stock\":20,\"reorderLevel\":2,\"imagePath\":\"photos/test.jpeg\",\"description\":\"Test product\",\"category\":\"Test\",\"price\":8.00,\"hsnCode\":\"481910\"}";
    String productJson = mvc.perform(post("/api/admin/products").with(httpBasic("admin1234@gmail.com", "integration-admin-password"))
        .contentType(MediaType.APPLICATION_JSON).content(productBody)).andExpect(status().isCreated())
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long productId = json.readTree(productJson).get("id").asLong();
    String quoteJson = mvc.perform(post("/api/admin/quotations/from-enquiry/" + enquiryId)
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password")).contentType(MediaType.APPLICATION_JSON)
        .content("{\"gstRate\":18,\"terms\":\"30 days\"}"))
        .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    long quoteId = json.readTree(quoteJson).get("id").asLong();
    mvc.perform(post("/api/admin/quotations/" + quoteId + "/items").with(httpBasic("admin1234@gmail.com", "integration-admin-password"))
        .contentType(MediaType.APPLICATION_JSON).content("{\"productId\":" + productId + ",\"description\":\"Printed carton\",\"quantity\":2,\"rate\":5.00}"))
        .andExpect(status().isOk());
    mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/api/admin/quotations/" + quoteId)
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password")).contentType(MediaType.APPLICATION_JSON)
        .content("{\"status\":\"ACCEPTED\"}")).andExpect(status().isOk());
    String orderJson = mvc.perform(post("/api/admin/quotations/" + quoteId + "/convert-order")
        .with(httpBasic("admin1234@gmail.com", "integration-admin-password"))).andExpect(status().isOk())
        .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    JsonNode order = json.readTree(orderJson);
    assertEquals(2, order.get("quantity").asInt());
    assertEquals(0, new BigDecimal("10.00").compareTo(order.get("totalAmount").decimalValue()));
  }
}
