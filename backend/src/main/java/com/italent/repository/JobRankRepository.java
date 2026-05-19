package com.italent.repository;

import com.italent.model.entity.JobRank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRankRepository extends JpaRepository<JobRank, Long> {
    List<JobRank> findByGradeId(Long gradeId);
    List<JobRank> findByCategoryId(Long categoryId);
    List<JobRank> findByOrderBySortOrderAsc();
}
