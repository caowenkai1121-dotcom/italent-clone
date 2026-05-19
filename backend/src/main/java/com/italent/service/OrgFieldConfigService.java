package com.italent.service;

import com.italent.model.entity.OrgFieldConfig;
import com.italent.model.entity.PermissionConfig;
import com.italent.repository.OrgFieldConfigRepository;
import com.italent.repository.PermissionConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class OrgFieldConfigService {
    private final OrgFieldConfigRepository repo;
    private final PermissionConfigRepository permissionRepo;

    public List<OrgFieldConfig> list() {
        return repo.findAllByOrderBySortOrderAsc();
    }

    public OrgFieldConfig save(OrgFieldConfig config) {
        return repo.save(config);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public void savePermissions(List<Map<String, Object>> permissions) {
        // permissions format: [{roleId, fieldId, level}, ...]
        // level: "read" -> visible=true, editable=false
        // level: "write" -> visible=true, editable=true
        // level: "hidden" -> visible=false, editable=false
        for (Map<String, Object> perm : permissions) {
            String roleId = String.valueOf(perm.getOrDefault("roleId", ""));
            String fieldId = String.valueOf(perm.getOrDefault("fieldId", ""));
            String level = String.valueOf(perm.getOrDefault("level", "read"));
            boolean visible = !"hidden".equals(level);
            boolean editable = "write".equals(level);
            String configKey = roleId + ":" + fieldId;
            permissionRepo.findByConfigKeyAndFieldName(configKey, fieldId).ifPresentOrElse(
                existing -> {
                    existing.setVisible(visible);
                    existing.setEditable(editable);
                    permissionRepo.save(existing);
                },
                () -> {
                    PermissionConfig pc = PermissionConfig.builder()
                        .configKey(configKey)
                        .fieldName(fieldId)
                        .visible(visible)
                        .editable(editable)
                        .roleName(roleId)
                        .build();
                    permissionRepo.save(pc);
                }
            );
        }
    }

    public List<PermissionConfig> loadPermissions() {
        return permissionRepo.findAllByOrderByCreatedAtAsc();
    }

    public List<PermissionConfig> loadPermissionsByRole(String roleName) {
        return permissionRepo.findByRoleName(roleName);
    }
}
