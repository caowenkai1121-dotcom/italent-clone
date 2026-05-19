package com.italent.controller;

import com.italent.model.entity.LeavePolicy;
import com.italent.repository.LeavePolicyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-policies")
@RequiredArgsConstructor
public class LeavePolicyController {

    private final LeavePolicyRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<LeavePolicy> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            LeavePolicy.builder().leaveType("年假").quota(10).unit("天").description("按工龄5-15天/年").build(),
            LeavePolicy.builder().leaveType("事假").quota(5).unit("天").description("按实际天数").build(),
            LeavePolicy.builder().leaveType("病假").quota(12).unit("天").description("按实际天数").build(),
            LeavePolicy.builder().leaveType("婚假").quota(3).unit("天").description("婚假3天").build(),
            LeavePolicy.builder().leaveType("产假").quota(98).unit("天").description("产假98天").build(),
            LeavePolicy.builder().leaveType("陪产假").quota(15).unit("天").description("陪产假15天").build(),
            LeavePolicy.builder().leaveType("丧假").quota(3).unit("天").description("丧假3天").build(),
            LeavePolicy.builder().leaveType("调休").quota(-1).unit("天").description("按加班时长").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 8));
    }
}
