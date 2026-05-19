package com.italent.repository;

import com.italent.model.entity.QuickApp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QuickAppRepository extends JpaRepository<QuickApp, Long> {
    List<QuickApp> findByCategoryOrderBySortOrderAsc(String category);
    List<QuickApp> findAllByOrderBySortOrderAsc();
}
