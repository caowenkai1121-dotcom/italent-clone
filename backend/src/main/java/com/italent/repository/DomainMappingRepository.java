package com.italent.repository;

import com.italent.model.entity.DomainMapping;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DomainMappingRepository extends JpaRepository<DomainMapping, Long> {
}
