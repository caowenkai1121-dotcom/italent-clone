package com.italent.repository;

import com.italent.model.entity.PermissionConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PermissionConfigRepository extends JpaRepository<PermissionConfig, Long> {
    List<PermissionConfig> findByRoleName(String roleName);
    Optional<PermissionConfig> findByConfigKeyAndFieldName(String configKey, String fieldName);
    List<PermissionConfig> findAllByOrderByCreatedAtAsc();
}
