package com.italent.controller;

import com.italent.model.entity.Employee;
import com.italent.model.entity.Department;
import com.italent.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Facade matching iTalent target API: /api/v2/UI/IndexPage and /api/v2/UI/TableList
 */
@RestController
@RequiredArgsConstructor
public class UiFacadeController {
    private final EmployeeService employeeService;

    private static final String TENANT_ID = "433025";

    /**
     * IndexPage — returns page configuration matching iTalent's component tree format.
     * GET /api/v2/UI/IndexPage?metaObjName=TenantBase.EmploymentRecord&app=TenantBase&navViewMenuID=...&viewName=TenantBase.InServiceNavView
     */
    @GetMapping("/api/v2/UI/IndexPage")
    public ResponseEntity<Map<String, Object>> indexPage(
            @RequestParam(defaultValue = "TenantBase.EmploymentRecord") String metaObjName,
            @RequestParam(defaultValue = "TenantBase") String app,
            @RequestParam(required = false) String navViewMenuID,
            @RequestParam(defaultValue = "TenantBase.InServiceNavView") String viewName) {

        String cmpId = UUID.randomUUID().toString();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("cmp_id", cmpId);
        result.put("cmp_name", "TenantBaseAdministratorTenantBase_EmploymentRecordIndex");
        result.put("cmp_type", "IndexPage");

        Map<String, Object> cmpData = new LinkedHashMap<>();
        cmpData.put("isPageBuilderGenerate", false);
        cmpData.put("viewName", "TenantBaseAdministratorTenantBase.EmploymentRecordIndex");
        cmpData.put("viewLabel", "全部在职");
        cmpData.put("layout", "indexPage");
        cmpData.put("titleIcon", "sys-icon-renzhijilv sys-bgcolor-f4");
        cmpData.put("isNavViewListHidden", false);
        cmpData.put("watermarkText", "");
        cmpData.put("groupName", "");
        Map<String, Object> advance = new LinkedHashMap<>();
        advance.put("cmp_render", Map.of("viewPath", "", "status", "enable"));
        advance.put("layout", Collections.emptyMap());
        cmpData.put("advance", advance);
        result.put("cmp_data", cmpData);

        // sub_cmps: nav_view + active_view
        Map<String, Object> subCmps = new LinkedHashMap<>();

        // nav_view with 8 NavViewItems
        Map<String, Object> navView = buildNavView();
        subCmps.put("nav_view", navView);

        // active_view (search form + button list + table list)
        Map<String, Object> activeView = buildActiveView(viewName);
        subCmps.put("active_view", activeView);

        result.put("sub_cmps", subCmps);
        return ResponseEntity.ok(result);
    }

    private Map<String, Object> buildNavView() {
        Map<String, Object> navView = new LinkedHashMap<>();
        navView.put("cmp_id", UUID.randomUUID() + "_NavView");
        navView.put("cmp_name", "TenantBaseAdministratorTenantBase_EmploymentRecordIndex_NavView");
        navView.put("cmp_type", "NavView");

        Map<String, Object> navData = new LinkedHashMap<>();
        navData.put("advance", Map.of("cmp_render", Map.of("viewPath", "", "status", "enable"), "layout", Collections.emptyMap()));
        navData.put("ifTileViews", true);
        navData.put("tileNum", 6);
        navData.put("currentViewName", "TenantBase.InServiceNavView");
        navView.put("cmp_data", navData);

        // 8 NavViewItems matching target
        List<Map<String, Object>> items = new ArrayList<>();
        String[][] navItems = {
            {"TenantBase.InServiceNavView", "全部在职", "TenantBase.EmploymentRecord"},
            {"TenantBase.FormalEmployeelNavView", "正式人员", "TenantBase.EmployeeInformation"},
            {"TenantBase.TraineeNavVIew", "实习生", "TenantBase.EmploymentRecord"},
            {"TenantBase.LaborNavView", "劳务人员", "TenantBase.EmploymentRecord"},
            {"TenantBase.ExExternalNavView", "外部人员", "TenantBase.EmploymentRecord"},
            {"TenantBase.TransferredPersonnel", "调出人员", "TenantBase.EmploymentRecord"},
            {"TenantBase.DimissionEmployeeInfoNavView", "离职人员", "TenantBase.EmployeeInformation"},
            {"TenantBase.RetiredEmployeeInfoNavView", "退休人员", "TenantBase.EmployeeInformation"},
        };
        for (String[] ni : navItems) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("cmp_id", UUID.randomUUID() + "_" + ni[0]);
            item.put("cmp_name", ni[0].replace(".", "_"));
            item.put("cmp_type", "NavViewItem");
            item.put("version", "20250603132747155");
            Map<String, Object> itemData = new LinkedHashMap<>();
            itemData.put("isCustomView", false);
            itemData.put("isPageBuilderGenerate", false);
            itemData.put("isNavViewListHidden", false);
            itemData.put("allowCustomView", false);
            itemData.put("name", ni[0]);
            itemData.put("metaObjName", ni[2]);
            itemData.put("title", ni[1]);
            item.put("cmp_data", itemData);
            items.add(item);
        }
        navView.put("sub_cmps", items);
        return navView;
    }

    private Map<String, Object> buildActiveView(String viewName) {
        Map<String, Object> activeView = new LinkedHashMap<>();
        String cmpId = UUID.randomUUID().toString();
        activeView.put("cmp_id", cmpId);
        activeView.put("cmp_name", viewName.replace(".", "_"));
        activeView.put("cmp_type", "IndexView");
        activeView.put("cmp_data", Map.of("viewName", viewName, "metaObjName", "TenantBase.EmploymentRecord"));

        Map<String, Object> subCmps = new LinkedHashMap<>();
        subCmps.put("search_form", buildSearchForm());
        subCmps.put("button_list", buildButtonList());
        subCmps.put("table_list", buildTableListConfig(viewName));
        activeView.put("sub_cmps", subCmps);
        return activeView;
    }

    private Map<String, Object> buildSearchForm() {
        Map<String, Object> form = new LinkedHashMap<>();
        form.put("cmp_id", UUID.randomUUID().toString());
        form.put("cmp_name", "TenantBase_AllInServiceSearchView");
        form.put("cmp_type", "SearchForm");
        form.put("cmp_data", Map.of("title", "全部在职人员视图搜索表单", "viewName", "TenantBase.AllInServiceSearchView", "layout", "default"));

        List<Map<String, Object>> fields = new ArrayList<>();
        String[][] searchFields = {
            {"UserID", "BC_UserSelect", "人员"},
            {"extzhenshixingming_" + TENANT_ID + "_1506550712", "BC_TextBox", "真实姓名"},
            {"EmploymentType", "BC_DropDownList", "人员类别"},
            {"extgangweileibie_" + TENANT_ID + "_338156057", "BC_DropDownList", "岗位类别"},
            {"Email", "BC_Email", "电子邮件"},
            {"OIdDepartment", "BC_MultiDepartmentSearch", "部门"},
            {"OIdJobPosition", "BC_LookUpV2", "职位"},
            {"EmployeeStatus", "BC_DropDownList", "人员状态"},
            {"EmployType", "BC_DropDownList", "雇佣关系"},
            {"ServiceType", "BC_DropDownList", "任职类型"},
            {"MobilePhone", "BC_TextBox", "手机号码"},
            {"EntryDate", "BC_DateRange", "入职日期"},
        };
        for (String[] f : searchFields) {
            Map<String, Object> field = new LinkedHashMap<>();
            field.put("cmp_id", UUID.randomUUID().toString());
            field.put("cmp_name", f[0]);
            field.put("cmp_type", f[1]);
            field.put("cmp_data", Map.of("title", f[2], "name", f[0]));
            fields.add(field);
        }
        form.put("sub_cmps", fields);
        return form;
    }

    private Map<String, Object> buildButtonList() {
        Map<String, Object> btnList = new LinkedHashMap<>();
        btnList.put("cmp_id", UUID.randomUUID().toString());
        btnList.put("cmp_name", "TenantBaseAdministratorTenantBase_EmploymentRecordIndex_ButtonList");
        btnList.put("cmp_type", "ButtonList");

        List<Map<String, Object>> buttons = new ArrayList<>();
        String[][] btnDefs = {
            {"dropdown_969274585", "发起信息采集"},
            {"BatchEditMultifield", "批量编辑"},
            {"RosterBatchDownload", "批量下载附件"},
            {"EmpInfo_CreateStaff", "新增员工"},
            {"ImportEmployeeV2", "导入"},
            {"EmploymentRecordExport", "导出"},
            {"EmpRecordBatchPrintBadge", "打印工牌"},
        };
        for (String[] b : btnDefs) {
            Map<String, Object> btn = new LinkedHashMap<>();
            btn.put("cmp_id", UUID.randomUUID().toString());
            btn.put("cmp_name", b[0]);
            btn.put("cmp_type", "ButtonItem");
            btn.put("cmp_data", Map.of("title", b[1], "name", b[0]));
            buttons.add(btn);
        }
        btnList.put("sub_cmps", buttons);
        return btnList;
    }

    private Map<String, Object> buildTableListConfig(String viewName) {
        Map<String, Object> table = new LinkedHashMap<>();
        table.put("cmp_id", UUID.randomUUID().toString());
        table.put("cmp_name", "TenantBase_SingleObjectListView_AllInserviceListView");
        table.put("cmp_type", "TableList");
        table.put("version", "20250603132743619");

        Map<String, Object> tableData = new LinkedHashMap<>();
        tableData.put("hasCheckColumn", true);
        tableData.put("paging", Map.of("total", 246, "capacity", 300, "page", 0,
                "capacityList", List.of(15, 30, 60, 100, 300)));
        tableData.put("metaObjName", "TenantBase.EmploymentRecord");
        tableData.put("viewName", viewName);
        tableData.put("isCustomListView", true);
        tableData.put("isCustomListViewExisted", false);
        tableData.put("isAvatars", false);
        tableData.put("hasRowHandler", true);
        tableData.put("isSyncRowHandler", true);
        tableData.put("isFrozenOperationColumnHandler", true);
        tableData.put("operateColumWidth", 140);
        tableData.put("isEnableGlobleCheck", false);
        tableData.put("description", "全部在职人员列表");
        tableData.put("ext_data", Map.of("ListViewLabel", "全部在职人员列表"));
        tableData.put("advance", Map.of("cmp_render", Map.of("viewPath", "", "status", "enable"), "layout", Collections.emptyMap()));
        table.put("cmp_data", tableData);

        // Column definitions matching target's visible columns
        List<Map<String, Object>> columns = new ArrayList<>();
        String[][] colDefs = {
            {"_id", "MetaColumn", "_id", null},
            {"parent_Name", "TextBox", "花名", "link"},
            {"parent_extzhenshixingming_" + TENANT_ID + "_1506550712", "TextBox", "真实姓名", null},
            {"JobNumber", "TextBox", "工号", null},
            {"0c07b8e1-4e0f-4e44-9a26-f953fd193006~Name", "TextBox", "职位", null},
            {"OIdDepartment", "SingleDepartment", "部门", null},
            {"parent_MobilePhone", "TextBox", "手机号码", null},
            {"parent_Email", "Email", "邮箱", null},
            {"EntryDate", "StandradDate", "入职日期", null},
            {"EmployeeStatus", "DropDownList", "员工状态", null},
        };
        for (int i = 0; i < colDefs.length; i++) {
            String[] c = colDefs[i];
            Map<String, Object> col = new LinkedHashMap<>();
            col.put("cmp_id", UUID.randomUUID().toString());
            col.put("cmp_name", c[0]);
            col.put("cmp_type", c[1]);
            Map<String, Object> colData = new LinkedHashMap<>();
            colData.put("title", c[2]);
            colData.put("name", c[0]);
            colData.put("visible", true);
            colData.put("frozen", i <= 1);
            colData.put("showIndex", i);
            colData.put("sortable", true);
            colData.put("columnType", i == 0 ? "MetaColumn" : "ParentMetaColumn");
            if (c[3] != null) {
                colData.put("isLink", true);
                colData.put("type", c[3]);
                colData.put("linkURL", "https://cloud.italent.cn/PageHome/Index?product=TenantBase&keyName=Nusion&nusionDatasource=Page&pageCode=corehrDetailPage");
                colData.put("linkType", "customPage");
                colData.put("OpenMode", "_self");
            }
            col.put("cmp_data", colData);
            columns.add(col);
        }
        table.put("sub_cmps", columns);
        return table;
    }

    /**
     * TableList — returns paginated employee data matching target response format.
     * POST /api/v2/UI/TableList?viewName=...&metaObjName=...
     */
    @PostMapping("/api/v2/UI/TableList")
    public ResponseEntity<Map<String, Object>> tableList(
            @RequestParam(defaultValue = "TenantBase.SingleObjectListView.AllInserviceListView") String viewName,
            @RequestParam(defaultValue = "TenantBase.EmploymentRecord") String metaObjName,
            @RequestBody(required = false) Map<String, Object> body) {

        int page = 0;
        int size = 20;
        String search = null;
        String status = null;
        String employmentType = null;
        String departmentFilter = null;
        String position = null;
        String sort = "EntryDate,DESC";

        if (body != null) {
            if (body.get("page") instanceof Number p) page = p.intValue();
            if (body.get("size") instanceof Number s) size = s.intValue();
            if (body.get("search") instanceof String q) search = q;
            if (body.get("EmployeeStatus") instanceof String es) status = es;
            if (body.get("EmployType") instanceof String et) employmentType = et;
            if (body.get("OIdDepartment") instanceof String dept) departmentFilter = dept;
            if (body.get("OIdJobPosition") instanceof String pos) position = pos;
        }

        Page<Employee> empPage = employeeService.list(search, null, status, employmentType,
                position, null, null, null, sort, null, null, page, size);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("Code", 200);
        result.put("Message", null);

        List<Map<String, Object>> data = new ArrayList<>();
        for (Employee e : empPage.getContent()) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("PObjectDataID", e.getId().toString());
            row.put("parent_Name", e.getNickname() != null ? e.getNickname() : e.getRealName());
            row.put("parent_extzhenshixingming_" + TENANT_ID + "_1506550712", e.getRealName());
            row.put("JobNumber", e.getEmployeeNumber());
            row.put("0c07b8e1-4e0f-4e44-9a26-f953fd193006~Name", e.getPosition());
            row.put("OIdDepartment", e.getDepartment());
            row.put("parent_MobilePhone", e.getPhone());
            row.put("parent_Email", e.getEmail());
            row.put("EntryDate", e.getHireDate() != null ? e.getHireDate().toString() : null);
            row.put("EmployeeStatus", e.getEmployeeStatus());
            row.put("EmployType", e.getEmploymentType());
            row.put("Gender", e.getGender());
            row.put("PersonnelType", e.getPersonnelType());
            row.put("JobCategory", e.getJobCategory());
            row.put("IDType", e.getIdType());
            row.put("IDNumber", e.getIdNumber());
            row.put("Birthday", e.getBirthday() != null ? e.getBirthday().toString() : null);
            row.put("WorkLocation", e.getWorkLocation());
            row.put("Education", e.getEducation());
            row.put("__signFormat0", "{}");
            data.add(row);
        }

        result.put("Data", data);
        result.put("Total", (int) empPage.getTotalElements());
        result.put("Page", page);
        result.put("Size", size);
        result.put("SucessDatas", null);
        result.put("ExtendedData", null);
        result.put("ExceptionCode", null);
        result.put("MoreMessage", null);
        result.put("ExtenedDic", null);

        return ResponseEntity.ok(result);
    }
}
