package com.italent.controller;

import com.italent.model.entity.Employee;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * Facade matching iTalent target API: /TenantBaseMRest/100000/FrontExt/GetIndexPageCountInfo
 * Returns employee count by each NavView category.
 */
@RestController
@RequiredArgsConstructor
public class TenantBaseController {
    private final EmployeeRepository employeeRepository;

    @PostMapping({"/TenantBaseMRest/100000/FrontExt/GetIndexPageCountInfo", "/api/TenantBaseMRest/100000/FrontExt/GetIndexPageCountInfo"})
    public ResponseEntity<Map<String, Object>> getIndexPageCountInfo(
            @RequestHeader(value = "user_id", required = false) String userId,
            @RequestHeader(value = "tenant_id", required = false) String tenantId,
            @RequestHeader(value = "fapp", required = false) String fapp) {

        List<Employee> allEmployees = employeeRepository.findAll();
        long inService = allEmployees.stream().filter(e -> "在职".equals(e.getEmployeeStatus()) || "试用".equals(e.getEmployeeStatus()) || "试用期".equals(e.getEmployeeStatus())).count();
        long regular = allEmployees.stream().filter(e -> ("正式".equals(e.getEmploymentType()) || "内部员工".equals(e.getEmploymentType())) && !"离职".equals(e.getEmployeeStatus())).count();
        long trainee = allEmployees.stream().filter(e -> ("实习".equals(e.getEmploymentType()) || "实习生".equals(e.getEmploymentType())) && !"离职".equals(e.getEmployeeStatus())).count();
        long labor = allEmployees.stream().filter(e -> ("劳务".equals(e.getEmploymentType()) || "劳务人员".equals(e.getEmploymentType())) && !"离职".equals(e.getEmployeeStatus())).count();
        long external = allEmployees.stream().filter(e -> ("外包".equals(e.getEmploymentType()) || "外部人员".equals(e.getEmploymentType())) && !"离职".equals(e.getEmployeeStatus())).count();
        long transferred = allEmployees.stream().filter(e -> "停薪留职".equals(e.getEmployeeStatus()) || "调出".equals(e.getEmployeeStatus())).count();
        long dimission = allEmployees.stream().filter(e -> "离职".equals(e.getEmployeeStatus())).count();
        long retired = allEmployees.stream().filter(e -> "退休".equals(e.getEmployeeStatus())).count();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("Count", 0);
        result.put("Code", 200);
        result.put("Message", null);

        List<Map<String, Object>> data = new ArrayList<>();
        data.add(countItem("TenantBase.InServiceNavView", "TenantBase.EmploymentRecord", inService));
        data.add(countItem("TenantBase.FormalEmployeelNavView", "TenantBase.EmployeeInformation", regular));
        data.add(countItem("TenantBase.TraineeNavVIew", "TenantBase.EmploymentRecord", trainee));
        data.add(countItem("TenantBase.LaborNavView", "TenantBase.EmploymentRecord", labor));
        data.add(countItem("TenantBase.ExExternalNavView", "TenantBase.EmploymentRecord", external));
        data.add(countItem("TenantBase.TransferredPersonnel", "TenantBase.EmploymentRecord", transferred));
        data.add(countItem("TenantBase.DimissionEmployeeInfoNavView", "TenantBase.EmployeeInformation", dimission));
        data.add(countItem("TenantBase.RetiredEmployeeInfoNavView", "TenantBase.EmployeeInformation", retired));

        result.put("Data", data);
        result.put("SucessDatas", null);
        result.put("ExtendedData", null);
        result.put("ExceptionCode", null);
        result.put("MoreMessage", null);
        result.put("ExtenedDic", null);

        return ResponseEntity.ok(result);
    }

    private Map<String, Object> countItem(String viewName, String metaObjectName, long count) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("isSuccess", true);
        item.put("viewName", viewName);
        item.put("count", count);
        item.put("isDefaultView", true);
        item.put("metaObjectName", metaObjectName);
        return item;
    }
}
