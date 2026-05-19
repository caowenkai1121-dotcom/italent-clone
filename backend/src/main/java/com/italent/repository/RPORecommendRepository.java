package com.italent.repository;

import com.italent.model.entity.RPORecommend;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RPORecommendRepository extends JpaRepository<RPORecommend, Long> {
    List<RPORecommend> findByStatus(String status);
}
