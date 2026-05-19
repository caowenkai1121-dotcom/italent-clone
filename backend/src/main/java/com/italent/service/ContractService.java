package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Contract;
import com.italent.repository.ContractRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContractService {

    private final ContractRepository contractRepository;

    // ==================== Queries ====================

    public List<Contract> findAll() {
        return contractRepository.findAll();
    }

    public List<Contract> findByEmployee(Long employeeId) {
        return contractRepository.findByEmployeeId(employeeId);
    }

    public Contract findById(Long id) {
        return contractRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found with id: " + id));
    }

    // ==================== CRUD ====================

    @Transactional
    public Contract create(Contract contract) {
        contract.setId(null);
        contract.setCreatedAt(LocalDateTime.now());
        contract.setUpdatedAt(LocalDateTime.now());
        return contractRepository.save(contract);
    }

    @Transactional
    public Contract update(Long id, Contract updated) {
        Contract existing = findById(id);
        if (updated.getEmployeeId() != null) existing.setEmployeeId(updated.getEmployeeId());
        if (updated.getContractType() != null) existing.setContractType(updated.getContractType());
        if (updated.getContractNumber() != null) existing.setContractNumber(updated.getContractNumber());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getTerm() != null) existing.setTerm(updated.getTerm());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getSignDate() != null) existing.setSignDate(updated.getSignDate());
        if (updated.getRemarks() != null) existing.setRemarks(updated.getRemarks());
        if (updated.getSignAttachment() != null) existing.setSignAttachment(updated.getSignAttachment());
        if (updated.getSignRecord() != null) existing.setSignRecord(updated.getSignRecord());
        if (updated.getCompletedTasks() != null) existing.setCompletedTasks(updated.getCompletedTasks());
        existing.setUpdatedAt(LocalDateTime.now());
        return contractRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!contractRepository.existsById(id)) {
            throw new ResourceNotFoundException("Contract not found with id: " + id);
        }
        contractRepository.deleteById(id);
    }

    // ==================== Lifecycle ====================

    public List<Contract> findExpiringSoon() {
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysLater = today.plusDays(30);
        return contractRepository.findByEndDateBetween(today, thirtyDaysLater);
    }

    @Transactional
    public int batchRenew(List<Long> ids) {
        int count = 0;
        for (Long id : ids) {
            contractRepository.findById(id).ifPresent(contract -> {
                contract.setStatus("已续签");
                if (contract.getEndDate() != null) {
                    contract.setEndDate(contract.getEndDate().plusYears(1));
                }
                contractRepository.save(contract);
            });
            count++;
        }
        return count;
    }
}
