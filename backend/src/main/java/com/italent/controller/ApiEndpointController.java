package com.italent.controller;

import com.italent.model.entity.ApiEndpointEntity;
import com.italent.repository.ApiEndpointRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/api-endpoints")
@RequiredArgsConstructor
public class ApiEndpointController {

    private final ApiEndpointRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ApiEndpointEntity> list = repository.findAll();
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
            ApiEndpointEntity.builder().name("获取员工列表").path("/api/employees").method("GET").module("员工管理").description("分页查询员工信息").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("创建员工").path("/api/employees").method("POST").module("员工管理").description("新增员工记录").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("更新员工信息").path("/api/employees/{id}").method("PUT").module("员工管理").description("修改员工基本信息").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("删除员工").path("/api/employees/{id}").method("DELETE").module("员工管理").description("删除员工记录").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("获取考勤记录").path("/api/attendance").method("GET").module("考勤管理").description("查询考勤打卡数据").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("打卡签到").path("/api/attendance/check-in").method("POST").module("考勤管理").description("员工打卡签到").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("提交请假申请").path("/api/attendance/leaves").method("POST").module("假期管理").description("提交请假申请记录").version("v1.0").status("启用").build(),
            ApiEndpointEntity.builder().name("获取组织架构").path("/api/organization/tree").method("GET").module("组织管理").description("获取公司组织架构树").version("v1.0").status("启用").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 8));
    }

    @PostMapping
    public ResponseEntity<ApiEndpointEntity> create(@Valid @RequestBody ApiEndpointEntity entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody ApiEndpointEntity entity) {
        ApiEndpointEntity existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getPath() != null) existing.setPath(entity.getPath());
        if (entity.getMethod() != null) existing.setMethod(entity.getMethod());
        if (entity.getModule() != null) existing.setModule(entity.getModule());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getVersion() != null) existing.setVersion(entity.getVersion());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
