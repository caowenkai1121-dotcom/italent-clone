package com.italent.repository;

import com.italent.model.entity.AppFieldMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface AppFieldMappingRepository extends JpaRepository<AppFieldMapping, Long>, JpaSpecificationExecutor<AppFieldMapping> {
}
