package com.italent.repository;

import com.italent.model.entity.TransferRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransferRecordRepository extends JpaRepository<TransferRecord, Long> {
    List<TransferRecord> findAllByOrderByCreatedAtDesc();
    List<TransferRecord> findByStatusOrderByCreatedAtDesc(String status);
}
