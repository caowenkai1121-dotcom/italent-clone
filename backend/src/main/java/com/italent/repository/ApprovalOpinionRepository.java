package com.italent.repository;

import com.italent.model.entity.ApprovalOpinion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ApprovalOpinionRepository extends JpaRepository<ApprovalOpinion, Long>, JpaSpecificationExecutor<ApprovalOpinion> {}
