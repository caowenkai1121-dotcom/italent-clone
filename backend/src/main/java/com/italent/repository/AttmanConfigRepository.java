package com.italent.repository;

import com.italent.model.entity.AttmanConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AttmanConfigRepository extends JpaRepository<AttmanConfig, Long> {
    List<AttmanConfig> findByCategoryOrderBySortOrderAsc(String category);

    @Query("SELECT DISTINCT a.category FROM AttmanConfig a")
    List<String> findDistinctCategories();
}
