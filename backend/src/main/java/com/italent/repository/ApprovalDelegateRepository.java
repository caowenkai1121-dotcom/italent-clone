package com.italent.repository;

import com.italent.model.entity.ApprovalDelegate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ApprovalDelegateRepository extends JpaRepository<ApprovalDelegate, Long>, JpaSpecificationExecutor<ApprovalDelegate> {}
