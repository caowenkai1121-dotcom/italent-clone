package com.italent.repository;

import com.italent.model.entity.Ambassador;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AmbassadorRepository extends JpaRepository<Ambassador, Long> {
}
