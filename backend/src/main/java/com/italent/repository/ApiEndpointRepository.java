package com.italent.repository;

import com.italent.model.entity.ApiEndpointEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiEndpointRepository extends JpaRepository<ApiEndpointEntity, Long> {
}
