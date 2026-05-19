package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.LeaveRecord;
import com.italent.model.entity.User;
import com.italent.repository.LeaveRepository;
import com.italent.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/approval")
@RequiredArgsConstructor
public class ApprovalController {

    private final UserRepository userRepository;
    private final LeaveRepository leaveRepository;

    @GetMapping("/pending/count")
    public ResponseEntity<Map<String, Long>> pendingCount() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<LeaveRecord> pendingLeaves = leaveRepository.findByApproverId(user.getEmployeeId())
                .stream()
                .filter(leave -> "待审批".equals(leave.getStatus()))
                .toList();

        return ResponseEntity.ok(Map.of("count", (long) pendingLeaves.size()));
    }
}
