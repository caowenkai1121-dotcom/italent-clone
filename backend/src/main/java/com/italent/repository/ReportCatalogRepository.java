package com.italent.repository;

import com.italent.model.entity.ReportCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportCatalogRepository extends JpaRepository<ReportCatalog, Long> {
    List<ReportCatalog> findByCategory(String category);
}
