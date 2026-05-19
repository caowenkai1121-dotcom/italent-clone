package com.italent.repository;

import com.italent.model.entity.IntegrationApp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface IntegrationAppRepository extends JpaRepository<IntegrationApp, Long>, JpaSpecificationExecutor<IntegrationApp> {
}
