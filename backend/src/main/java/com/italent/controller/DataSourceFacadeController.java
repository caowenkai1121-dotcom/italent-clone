package com.italent.controller;

import com.italent.model.entity.Department;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * Facade matching iTalent target API: /api/v2/data/datasource/datasourceOnSearch
 * Returns filter dropdown option values for each filter field.
 */
@RestController
@RequiredArgsConstructor
public class DataSourceFacadeController {
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @PostMapping("/api/v2/data/datasource/datasourceOnSearch")
    public ResponseEntity<List<Map<String, Object>>> datasourceOnSearch(
            @RequestParam(defaultValue = "exact") String queryMode,
            @RequestParam(defaultValue = "TenantBase.EmploymentRecord") String metaObjName,
            @RequestParam(defaultValue = "TenantBase") String app,
            @RequestParam(defaultValue = "search") String scence,
            @RequestBody(required = false) Map<String, Object> body) {

        List<Map<String, Object>> result = new ArrayList<>();

        // EmploymentType options
        result.add(buildFieldOptions("TenantBase.EmploymentTypeTriggerDataSource",
                "TenantBase.EmploymentRecord.EmploymentType", 8,
                List.of(
                    Map.of("text", "长沙办公室", "value", "36c49b5c-901f-4b92-9e62-6df9215a489c"),
                    Map.of("text", "德州工厂-计件人员", "value", "360087c8-a200-4a62-aec8-993dd4a3f957"),
                    Map.of("text", "德州职能岗", "value", "2dcc6593-c8b4-457d-94e2-ea145d6c936d"),
                    Map.of("text", "德州工厂-计时人员", "value", "75b7a8bd-7ac6-4583-979e-5872af465b36")
                )));

        // EmployeeStatus options
        result.add(buildFieldOptions("TenantBase.EmployeeStatus",
                "TenantBase.EmploymentRecord.EmployeeStatus", 1,
                List.of(
                    Map.of("text", "待入职", "value", "1"),
                    Map.of("text", "试用", "value", "2"),
                    Map.of("text", "正式", "value", "3"),
                    Map.of("text", "调出", "value", "4"),
                    Map.of("text", "待调入", "value", "5"),
                    Map.of("text", "退休", "value", "6"),
                    Map.of("text", "离职", "value", "8"),
                    Map.of("text", "非正式", "value", "12")
                )));

        // EmployType options
        result.add(buildFieldOptions("TenantBase.EmployType",
                "TenantBase.EmploymentRecord.EmployType", 1,
                List.of(
                    Map.of("text", "内部员工", "value", "0"),
                    Map.of("text", "实习生", "value", "2"),
                    Map.of("text", "外部人员", "value", "1")
                )));

        // ServiceType options
        result.add(buildFieldOptions("TenantBase.ServiceTypeTriggerDataSource",
                "TenantBase.EmploymentRecord.ServiceType", 8,
                List.of(
                    Map.of("text", "主职", "value", "0"),
                    Map.of("text", "兼职", "value", "1")
                )));

        // Gender options
        result.add(buildFieldOptions("Gender",
                "TenantBase.EmploymentRecord.Gender", 1,
                List.of(
                    Map.of("text", "男", "value", "1"),
                    Map.of("text", "女", "value", "2")
                )));

        // Department options from Department table
        List<Map<String, String>> deptOptions = new ArrayList<>();
        List<Department> departments = departmentRepository.findByOrderBySortOrderAsc();
        for (Department dept : departments) {
            deptOptions.add(Map.of("text", dept.getName(), "value", String.valueOf(dept.getId())));
        }
        if (deptOptions.isEmpty()) {
            deptOptions.add(Map.of("text", "总经办", "value", "总经办"));
            deptOptions.add(Map.of("text", "人力资源部", "value", "人力资源部"));
            deptOptions.add(Map.of("text", "技术部", "value", "技术部"));
        }
        result.add(buildFieldOptions("TenantBase.OIdDepartment",
                "TenantBase.EmploymentRecord.OIdDepartment", 2, deptOptions));

        // JobCategory options from DB
        List<Map<String, String>> jcOptions = new ArrayList<>();
        List<String> jcNames = employeeRepository.findDistinctJobCategories();
        for (String name : jcNames) {
            jcOptions.add(Map.of("text", name, "value", name));
        }
        if (jcOptions.isEmpty()) {
            jcOptions.add(Map.of("text", "管理类", "value", "管理类"));
            jcOptions.add(Map.of("text", "技术类", "value", "技术类"));
            jcOptions.add(Map.of("text", "专业类", "value", "专业类"));
            jcOptions.add(Map.of("text", "操作类", "value", "操作类"));
        }
        result.add(buildFieldOptions("TenantBase.JobCategory",
                "TenantBase.EmploymentRecord.JobCategory", 2, jcOptions));

        // PersonnelType options from DB
        List<Map<String, String>> ptOptions = new ArrayList<>();
        List<String> ptNames = employeeRepository.findDistinctPersonnelTypes();
        for (String name : ptNames) {
            ptOptions.add(Map.of("text", name, "value", name));
        }
        if (ptOptions.isEmpty()) {
            ptOptions.add(Map.of("text", "正式员工", "value", "正式员工"));
            ptOptions.add(Map.of("text", "实习生", "value", "实习生"));
            ptOptions.add(Map.of("text", "劳务人员", "value", "劳务人员"));
            ptOptions.add(Map.of("text", "外部人员", "value", "外部人员"));
        }
        result.add(buildFieldOptions("TenantBase.PersonnelType",
                "TenantBase.EmploymentRecord.PersonnelType", 2, ptOptions));

        // WorkLocation options from DB
        List<Map<String, String>> wlOptions = new ArrayList<>();
        List<String> wlNames = employeeRepository.findDistinctWorkLocations();
        for (String name : wlNames) {
            wlOptions.add(Map.of("text", name, "value", name));
        }
        if (wlOptions.isEmpty()) {
            wlOptions.add(Map.of("text", "北京", "value", "北京"));
            wlOptions.add(Map.of("text", "上海", "value", "上海"));
            wlOptions.add(Map.of("text", "广州", "value", "广州"));
            wlOptions.add(Map.of("text", "深圳", "value", "深圳"));
        }
        result.add(buildFieldOptions("TenantBase.WorkLocation",
                "TenantBase.EmploymentRecord.WorkLocation", 2, wlOptions));

        // Education options
        result.add(buildFieldOptions("TenantBase.Education",
                "TenantBase.EmploymentRecord.Education", 1,
                List.of(
                    Map.of("text", "博士", "value", "博士"),
                    Map.of("text", "硕士", "value", "硕士"),
                    Map.of("text", "本科", "value", "本科"),
                    Map.of("text", "大专", "value", "大专"),
                    Map.of("text", "高中", "value", "高中"),
                    Map.of("text", "其他", "value", "其他")
                )));

        return ResponseEntity.ok(result);
    }

    private Map<String, Object> buildFieldOptions(String key, String fieldName, int dataSourceType,
                                                   List<Map<String, String>> options) {
        Map<String, Object> field = new LinkedHashMap<>();
        field.put("key", key);
        field.put("fieldName", fieldName);
        field.put("dataSourceType", dataSourceType);

        List<Map<String, Object>> items = new ArrayList<>();
        for (Map<String, String> opt : options) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("text", opt.get("text"));
            item.put("value", opt.get("value"));
            item.put("textJson", opt.get("text"));
            item.put("isActive", "1");
            item.put("isSystem", false);
            items.add(item);
        }
        field.put("dataSourceResults", items);
        return field;
    }
}
