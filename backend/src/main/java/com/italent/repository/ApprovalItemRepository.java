package com.italent.repository;

import com.italent.model.entity.ApprovalItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ApprovalItemRepository extends JpaRepository<ApprovalItem, Long>, JpaSpecificationExecutor<ApprovalItem> {}
