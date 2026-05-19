package com.italent.repository;

import com.italent.model.entity.SubsetRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubsetRecordRepository extends JpaRepository<SubsetRecord, Long> {
    List<SubsetRecord> findByEmployeeIdAndSubsetTypeOrderByCreatedAtDesc(Long employeeId, String subsetType);
    List<SubsetRecord> findBySubsetTypeOrderByCreatedAtDesc(String subsetType);
    List<SubsetRecord> findByEmployeeId(Long employeeId);
    List<SubsetRecord> findBySubsetType(String subsetType);
}
