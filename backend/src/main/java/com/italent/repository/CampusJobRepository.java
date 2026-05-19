package com.italent.repository;

import com.italent.model.entity.CampusJob;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CampusJobRepository extends JpaRepository<CampusJob, Long> {
}
