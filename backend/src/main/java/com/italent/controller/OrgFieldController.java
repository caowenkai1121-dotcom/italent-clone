package com.italent.controller;

import com.italent.model.entity.OrgFieldConfig;
import com.italent.service.OrgFieldConfigService;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/org-fields")
@RequiredArgsConstructor
public class OrgFieldController {
    private final OrgFieldConfigService service;

    @GetMapping
    public List<OrgFieldConfig> list() {
        return service.list();
    }

    @PostMapping
    public OrgFieldConfig create(@Valid @RequestBody OrgFieldConfig config) {
        return service.save(config);
    }

    @PutMapping("/{id}")
    public OrgFieldConfig update(@PathVariable Long id, @Valid @RequestBody OrgFieldConfig config) {
        config.setId(id);
        return service.save(config);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/permissions")
    public java.util.List<com.italent.model.entity.PermissionConfig> getPermissions() {
        return service.loadPermissions();
    }

    @GetMapping("/permissions/{roleName}")
    public java.util.List<com.italent.model.entity.PermissionConfig> getPermissionsByRole(@PathVariable String roleName) {
        return service.loadPermissionsByRole(roleName);
    }

    @PutMapping("/permissions")
    public java.util.Map<String, Object> savePermissions(@Valid @RequestBody java.util.List<java.util.Map<String, Object>> permissions) {
        service.savePermissions(permissions);
        return java.util.Map.of("success", true);
    }
}
