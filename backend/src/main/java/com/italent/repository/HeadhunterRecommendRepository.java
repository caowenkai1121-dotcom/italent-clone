package com.italent.repository;

import com.italent.model.entity.HeadhunterRecommend;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HeadhunterRecommendRepository extends JpaRepository<HeadhunterRecommend, Long> {
    List<HeadhunterRecommend> findByStatus(String status);
}
