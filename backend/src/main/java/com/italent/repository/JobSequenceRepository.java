package com.italent.repository;

import com.italent.model.entity.JobSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobSequenceRepository extends JpaRepository<JobSequence, Long> {
    List<JobSequence> findByOrderBySortOrderAsc();
}
