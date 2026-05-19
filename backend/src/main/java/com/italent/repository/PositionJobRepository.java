package com.italent.repository;

import com.italent.model.entity.PositionJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PositionJobRepository extends JpaRepository<PositionJob, Long> {
    List<PositionJob> findBySequenceId(Long sequenceId);
    List<PositionJob> findByOrderBySortOrderAsc();
}
