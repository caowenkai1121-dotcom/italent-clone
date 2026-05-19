package com.italent.repository;

import com.italent.model.entity.RankCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RankCategoryRepository extends JpaRepository<RankCategory, Long> {
    List<RankCategory> findByOrderBySortOrderAsc();
}
