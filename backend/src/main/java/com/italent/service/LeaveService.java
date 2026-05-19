package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.LeaveRecord;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;

    // ==================== List ====================

    public List<LeaveRecord> list(Long employeeId, String status) {
        List<LeaveRecord> records;
        if (employeeId != null) {
            records = leaveRepository.findByEmployeeId(employeeId);
        } else if (status != null && !status.isEmpty()) {
            records = leaveRepository.findByStatus(status);
        } else {
            records = leaveRepository.findAll();
        }
        enrichLeaves(records);
        return records;
    }

    private void enrichLeaves(List<LeaveRecord> records) {
        if (records.isEmpty()) return;
        Map<Long, String> nameMap = new HashMap<>();
        for (LeaveRecord r : records) {
            if (r.getEmployeeId() != null && !nameMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> {
                    nameMap.put(e.getId(), e.getRealName());
                });
            }
        }
        for (LeaveRecord r : records) {
            r.setRealName(nameMap.getOrDefault(r.getEmployeeId(), "-"));
            r.setNickname("-");
        }
    }

    // ==================== CRUD ====================

    @Transactional
    public LeaveRecord create(LeaveRecord record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) {
            record.setStatus("pending");
        }
        return leaveRepository.save(record);
    }

    @Transactional
    public LeaveRecord update(Long id, LeaveRecord updated) {
        LeaveRecord existing = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave record not found with id: " + id));
        if (updated.getEmployeeId() != null) existing.setEmployeeId(updated.getEmployeeId());
        if (updated.getLeaveType() != null) existing.setLeaveType(updated.getLeaveType());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getDays() != null) existing.setDays(updated.getDays());
        if (updated.getReason() != null) existing.setReason(updated.getReason());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getApproverId() != null) existing.setApproverId(updated.getApproverId());
        existing.setUpdatedAt(LocalDateTime.now());
        return leaveRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!leaveRepository.existsById(id)) {
            throw new ResourceNotFoundException("Leave record not found with id: " + id);
        }
        leaveRepository.deleteById(id);
    }

    // ==================== Approval Workflow (single-arg versions for controller) ====================

    @Transactional
    public LeaveRecord approve(Long id) {
        LeaveRecord record = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave record not found with id: " + id));
        if (!"pending".equals(record.getStatus())) {
            throw new IllegalStateException(
                    "Cannot approve leave record with status: " + record.getStatus()
                            + ". Only pending records can be approved.");
        }
        record.setStatus("approved");
        record.setUpdatedAt(LocalDateTime.now());
        return leaveRepository.save(record);
    }

    @Transactional
    public LeaveRecord reject(Long id) {
        LeaveRecord record = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave record not found with id: " + id));
        if (!"pending".equals(record.getStatus())) {
            throw new IllegalStateException(
                    "Cannot reject leave record with status: " + record.getStatus()
                            + ". Only pending records can be rejected.");
        }
        record.setStatus("rejected");
        record.setUpdatedAt(LocalDateTime.now());
        return leaveRepository.save(record);
    }

    // ==================== Additional query methods ====================

    public List<LeaveRecord> findAll() {
        return leaveRepository.findAll();
    }

    public List<LeaveRecord> findByEmployee(Long employeeId) {
        return leaveRepository.findByEmployeeId(employeeId);
    }

    public List<LeaveRecord> findByStatus(String status) {
        return leaveRepository.findByStatus(status);
    }

    public List<LeaveRecord> findByApprover(Long approverId) {
        return leaveRepository.findByApproverId(approverId);
    }

    public List<LeaveRecord> findPending() {
        return leaveRepository.findByStatus("pending");
    }
}
