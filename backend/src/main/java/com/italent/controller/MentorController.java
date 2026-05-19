package com.italent.controller;

import com.italent.model.entity.Mentor;
import com.italent.repository.MentorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mentors")
@RequiredArgsConstructor
public class MentorController {

    private final MentorRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<Mentor> list = employeeId != null
            ? repository.findByEmployeeId(employeeId)
            : repository.findAll();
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
            Mentor.builder().employeeId(1L).name("李总监").department("技术部").position("技术总监").startDate("2026-05-10").build(),
            Mentor.builder().employeeId(2L).name("王经理").department("产品部").position("产品经理").startDate("2026-04-15").build(),
            Mentor.builder().employeeId(3L).name("张主管").department("市场部").position("市场主管").startDate("2026-03-20").build(),
            Mentor.builder().employeeId(4L).name("赵总监").department("设计部").position("设计总监").startDate("2026-02-10").build(),
            Mentor.builder().employeeId(5L).name("钱经理").department("运营部").position("运营经理").startDate("2026-01-05").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 5));
    }
}
