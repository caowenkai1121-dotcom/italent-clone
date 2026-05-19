package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.LanguageSkill;
import com.italent.repository.LanguageSkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/language-skills")
@RequiredArgsConstructor
public class LanguageSkillController {
    private final LanguageSkillRepository languageSkillRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<LanguageSkill> skills;
        if (employeeId != null) {
            skills = languageSkillRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        } else {
            skills = languageSkillRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", skills);
        result.put("total", skills.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody LanguageSkill skill) {
        LanguageSkill saved = languageSkillRepository.save(skill);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody LanguageSkill skill) {
        LanguageSkill existing = languageSkillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Language skill not found"));
        if (skill.getLanguage() != null) existing.setLanguage(skill.getLanguage());
        if (skill.getLevel() != null) existing.setLevel(skill.getLevel());
        if (skill.getCertificate() != null) existing.setCertificate(skill.getCertificate());
        if (skill.getScore() != null) existing.setScore(skill.getScore());
        if (skill.getEmployeeId() != null) existing.setEmployeeId(skill.getEmployeeId());
        languageSkillRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        languageSkillRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (languageSkillRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"英语", "CET-6", "大学英语六级", "580", "1"},
            {"日语", "N2", "日本语能力测试N2", "135", "2"},
            {"英语", "TEM-8", "英语专业八级", "良好", "3"},
            {"法语", "DELF B2", "法语DELF B2文凭", "72", "4"},
            {"韩语", "TOPIK 5", "韩国语能力考试5级", "230", "1"},
            {"英语", "IELTS", "雅思学术类", "7.5", "2"},
            {"德语", "TestDaF 4", "德福考试TDN4", "16", "5"},
            {"西班牙语", "DELE B2", "西班牙语DELE B2", "78", "3"},
            {"俄语", "ТРКИ-2", "俄罗斯联邦对外俄语二级", "82", "11"},
            {"阿拉伯语", "HSK等值B2", "阿拉伯语高级口译证书", "85", "12"},
            {"意大利语", "CELI 3", "佩鲁贾外国人大学CELI B2", "76", "13"},
            {"葡萄牙语", "CAPLE DIPLE", "葡萄牙语高级文凭DIPLE", "良好", "14"},
            {"英语", "剑桥商务英语高级", "BEC Higher商务英语", "A", "15"},
        };
        for (String[] row : data) {
            languageSkillRepository.save(LanguageSkill.builder()
                .language(row[0]).level(row[1]).certificate(row[2]).score(row[3])
                .employeeId(Long.parseLong(row[4]))
                .build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }
}
