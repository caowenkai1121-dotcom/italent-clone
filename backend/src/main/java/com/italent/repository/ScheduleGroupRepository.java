package com.italent.repository;

import com.italent.model.entity.ScheduleGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ScheduleGroupRepository extends JpaRepository<ScheduleGroup, Long> {
}
