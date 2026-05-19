package com.italent.repository;

import com.italent.model.entity.JobGrade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobGradeRepository extends JpaRepository<JobGrade, Long> {
    List<JobGrade> findBySequenceIdOrderByLevelAsc(Long sequenceId);
    List<JobGrade> findByOrderBySortOrderAsc();
}
