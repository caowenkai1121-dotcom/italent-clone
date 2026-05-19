package com.italent.repository;

import com.italent.model.entity.OrgFieldConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrgFieldConfigRepository extends JpaRepository<OrgFieldConfig, Long> {
    List<OrgFieldConfig> findAllByOrderBySortOrderAsc();
}
