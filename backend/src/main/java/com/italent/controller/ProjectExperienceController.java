package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.ProjectExperience;
import com.italent.repository.ProjectExperienceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/project-experiences")
@RequiredArgsConstructor
public class ProjectExperienceController {
    private final ProjectExperienceRepository projectExperienceRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<ProjectExperience> experiences;
        if (employeeId != null) {
            experiences = projectExperienceRepository.findByEmployeeIdOrderByStartDateDesc(employeeId);
        } else {
            experiences = projectExperienceRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", experiences);
        result.put("total", experiences.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody ProjectExperience experience) {
        ProjectExperience saved = projectExperienceRepository.save(experience);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody ProjectExperience experience) {
        ProjectExperience existing = projectExperienceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project experience not found"));
        if (experience.getName() != null) existing.setName(experience.getName());
        if (experience.getRole() != null) existing.setRole(experience.getRole());
        if (experience.getStartDate() != null) existing.setStartDate(experience.getStartDate());
        if (experience.getEndDate() != null) existing.setEndDate(experience.getEndDate());
        if (experience.getDescription() != null) existing.setDescription(experience.getDescription());
        if (experience.getEmployeeId() != null) existing.setEmployeeId(experience.getEmployeeId());
        projectExperienceRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        projectExperienceRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (projectExperienceRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"ERP系统升级项目", "项目经理", "2024-01-01", "2024-06-30", "主导企业ERP系统从SAP ECC到S/4HANA的升级迁移", "1"},
            {"移动办公平台", "技术负责人", "2024-03-01", "2024-09-30", "基于React Native开发跨平台移动办公应用", "2"},
            {"数据中台建设", "数据架构师", "2023-06-01", "2024-02-28", "搭建企业级数据中台，统一数据治理", "1"},
            {"智能招聘系统", "产品经理", "2024-05-01", "2024-11-30", "AI驱动的智能招聘平台设计与实施", "3"},
            {"云基础设施迁移", "DevOps工程师", "2023-09-01", "2024-04-30", "将本地数据中心迁移至阿里云", "2"},
            {"供应链管理系统", "技术总监", "2023-11-01", "2024-07-31", "构建端到端智慧供应链平台，整合采购、仓储、物流全链路", "6"},
            {"客户关系管理系统", "高级开发工程师", "2024-02-01", "2024-08-15", "基于微服务架构重构CRM系统，支持千万级客户数据", "7"},
            {"企业知识库平台", "全栈工程师", "2023-08-01", "2024-03-31", "搭建企业级知识管理与协同平台，集成AI智能搜索", "8"},
            {"财务数字化转型", "解决方案架构师", "2024-04-01", "2024-10-30", "推动集团财务共享中心数字化，实现银企直连与自动对账", "9"},
            {"智能制造物联网平台", "IoT开发主管", "2023-05-01", "2024-01-31", "建设工业物联网数据采集与监控平台，接入5000+设备", "10"},
        };
        for (String[] row : data) {
            projectExperienceRepository.save(ProjectExperience.builder()
                .name(row[0]).role(row[1])
                .startDate(java.time.LocalDate.parse(row[2]))
                .endDate(java.time.LocalDate.parse(row[3]))
                .description(row[4])
                .employeeId(Long.parseLong(row[5]))
                .build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }
}
