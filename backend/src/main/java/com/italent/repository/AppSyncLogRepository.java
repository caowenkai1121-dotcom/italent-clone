package com.italent.repository;

import com.italent.model.entity.AppSyncLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface AppSyncLogRepository extends JpaRepository<AppSyncLog, Long>, JpaSpecificationExecutor<AppSyncLog> {
}
