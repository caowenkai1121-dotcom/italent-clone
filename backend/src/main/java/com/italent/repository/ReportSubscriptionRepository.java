package com.italent.repository;

import com.italent.model.entity.ReportSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportSubscriptionRepository extends JpaRepository<ReportSubscription, Long>, JpaSpecificationExecutor<ReportSubscription> {
    List<ReportSubscription> findByStatus(String status);
}
