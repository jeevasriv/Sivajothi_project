package com.sj.config;

import com.sj.entity.Product;
import com.sj.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ProductCatalogInitializer implements ApplicationRunner {
  private final ProductRepository products;
  public ProductCatalogInitializer(ProductRepository products) { this.products = products; }

  private record Catalog(String name, String image, String description, String category, String hsn) {}
  private static final List<Catalog> CATALOG = List.of(
      new Catalog("Telescopic and custom boxes", "photos/product-0.jpeg", "Two-piece box where one part slides over the other, made to your size.", "Custom boxes", "481910"),
      new Catalog("Heavy duty industrial boxes", "photos/product-1.jpeg", "Large, strong carton with a lid, shown here on a pallet.", "Industrial", "481910"),
      new Catalog("Printed boxes", "photos/product-2.jpeg", "Carton printed with your brand and handling marks.", "Printed packaging", "481910"),
      new Catalog("PDQ trays", "photos/product-3.jpeg", "Open-front display trays that move straight to the shelf.", "Retail display", "481910"),
      new Catalog("Die cut boxes", "photos/product-4.jpeg", "Cut and creased to shape, with hand holes and locking tabs.", "Die cut", "481910"),
      new Catalog("Corrugated rolls", "photos/product-5.jpeg", "Flexible fluted paper supplied in rolls.", "Protective packaging", "480810"),
      new Catalog("Tray type boxes", "photos/product-6.jpeg", "Shallow open box for garments, food packs and stacked goods.", "Tray boxes", "481910"),
      new Catalog("Corrugated partition", "photos/product-7.jpeg", "Interlocking dividers that keep items apart inside a carton.", "Partitions", "481910"),
      new Catalog("Multi colour oil boxes", "photos/product-8.jpeg", "Multi-colour printed cartons for oil packs.", "Printed packaging", "481910"));

  @Override @Transactional
  public void run(ApplicationArguments args) {
    if (products.count() == 0) {
      saveInventorySeed("Regular slotted box", 500, 100);
      saveInventorySeed("Die cutting box", 300, 100);
      saveInventorySeed("Tray type box", 80, 100);
    }
    for (Catalog item : CATALOG) {
      Product p = products.findAll().stream().filter(x -> item.name().equals(x.name)).findFirst().orElseGet(() -> {
        Product fresh = new Product(); fresh.name = item.name(); fresh.stock = 100; fresh.reorderLevel = 20; fresh.reserved = 0; fresh.active = true;
        return fresh;
      });
      if (p.imagePath == null || p.imagePath.isBlank()) p.imagePath = item.image();
      if (p.description == null || p.description.isBlank()) p.description = item.description();
      if (p.category == null || p.category.isBlank()) p.category = item.category();
      if (p.hsnCode == null || p.hsnCode.isBlank()) p.hsnCode = item.hsn();
      if (p.price == null) p.price = BigDecimal.ZERO;
      if (p.active == null) p.active = true;
      products.save(p);
    }
  }

  private void saveInventorySeed(String name, int stock, int reorder) {
    Product p = new Product(); p.name = name; p.stock = stock; p.reorderLevel = reorder;
    p.reserved = 0; p.active = true; products.save(p);
  }
}
