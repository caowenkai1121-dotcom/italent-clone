package com.italent.repository;

import com.italent.model.entity.OpenAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface OpenAccountRepository extends JpaRepository<OpenAccount, Long>, JpaSpecificationExecutor<OpenAccount> {
}
