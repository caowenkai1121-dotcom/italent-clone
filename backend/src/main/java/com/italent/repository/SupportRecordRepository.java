package com.italent.repository;

import com.italent.model.entity.SupportRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SupportRecordRepository extends JpaRepository<SupportRecord, Long> {
    List<SupportRecord> findByStatus(String status);
    List<SupportRecord> findByApplicant(String applicant);
}
