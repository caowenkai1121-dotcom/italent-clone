package com.italent.controller;

import com.italent.model.entity.FamilyMember;
import com.italent.repository.FamilyMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/family-members")
@RequiredArgsConstructor
public class FamilyMemberController {
    private final FamilyMemberRepository familyMemberRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<FamilyMember> members;
        if (employeeId != null) {
            members = familyMemberRepository.findByEmployeeIdOrderByIdAsc(employeeId);
        } else {
            members = familyMemberRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", members);
        result.put("total", members.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (familyMemberRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"张父", "父亲", "139****9999", "退休", "1"},
            {"李母", "母亲", "136****8888", "退休", "1"},
            {"张小明", "配偶", "137****7777", "某金融公司", "1"},
            {"小小张", "子女", "——", "北京大学", "1"},
        };
        for (String[] row : data) {
            familyMemberRepository.save(FamilyMember.builder()
                .name(row[0])
                .relation(row[1])
                .phone(row[2])
                .company(row[3])
                .employeeId(Long.parseLong(row[4]))
                .build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }
}
