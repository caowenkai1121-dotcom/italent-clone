package com.italent.repository;

import com.italent.model.entity.CompSettlementRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompSettlementRecordRepository extends JpaRepository<CompSettlementRecord, Long> {
    List<CompSettlementRecord> findBySettleMonth(String settleMonth);
}
