package com.italent.repository;

import com.italent.model.entity.UserNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserNotificationRepository extends JpaRepository<UserNotification, Long> {
    List<UserNotification> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
    long countByEmployeeIdAndReadFalse(Long employeeId);
}
