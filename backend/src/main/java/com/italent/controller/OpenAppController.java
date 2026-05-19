package com.italent.controller;

import com.italent.model.entity.AppFieldMapping;
import com.italent.model.entity.AppSyncLog;
import com.italent.model.entity.IntegrationApp;
import com.italent.model.entity.OpenAccount;
import com.italent.repository.AppFieldMappingRepository;
import com.italent.repository.AppSyncLogRepository;
import com.italent.repository.IntegrationAppRepository;
import com.italent.repository.OpenAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/open")
@RequiredArgsConstructor
public class OpenAppController {

    private final IntegrationAppRepository appRepository;
    private final AppFieldMappingRepository mappingRepository;
    private final AppSyncLogRepository logRepository;
    private final OpenAccountRepository openAccountRepository;

    @GetMapping("/apps")
    public ResponseEntity<Map<String, Object>> listApps() {
        List<IntegrationApp> data = appRepository.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/mappings")
    public ResponseEntity<Map<String, Object>> listMappings() {
        List<AppFieldMapping> data = mappingRepository.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/logs")
    public ResponseEntity<Map<String, Object>> listLogs() {
        List<AppSyncLog> data = logRepository.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/apps")
    public ResponseEntity<IntegrationApp> createApp(@Valid @RequestBody IntegrationApp app) {
        return ResponseEntity.ok(appRepository.save(app));
    }

    @PutMapping("/apps/{id}")
    public ResponseEntity<IntegrationApp> updateApp(@PathVariable Long id, @Valid @RequestBody IntegrationApp app) {
        IntegrationApp existing = appRepository.findById(id).orElseThrow();
        existing.setName(app.getName());
        existing.setDescription(app.getDescription());
        existing.setIcon(app.getIcon());
        existing.setStatus(app.getStatus());
        return ResponseEntity.ok(appRepository.save(existing));
    }

    @DeleteMapping("/apps/{id}")
    public ResponseEntity<Map<String, Object>> deleteApp(@PathVariable Long id) {
        appRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/mappings")
    public ResponseEntity<AppFieldMapping> createMapping(@Valid @RequestBody AppFieldMapping mapping) {
        return ResponseEntity.ok(mappingRepository.save(mapping));
    }

    @PutMapping("/mappings/{id}")
    public ResponseEntity<AppFieldMapping> updateMapping(@PathVariable Long id, @Valid @RequestBody AppFieldMapping mapping) {
        AppFieldMapping existing = mappingRepository.findById(id).orElseThrow();
        existing.setFieldName(mapping.getFieldName());
        existing.setTargetField(mapping.getTargetField());
        existing.setSystemName(mapping.getSystemName());
        existing.setSyncMode(mapping.getSyncMode());
        return ResponseEntity.ok(mappingRepository.save(existing));
    }

    @DeleteMapping("/mappings/{id}")
    public ResponseEntity<Map<String, Object>> deleteMapping(@PathVariable Long id) {
        mappingRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/test-connection")
    public ResponseEntity<Map<String, Object>> testConnection(@Valid @RequestBody Map<String, String> body) {
        String appName = body.getOrDefault("appName", "");
        long start = System.currentTimeMillis();
        boolean success = false;
        String message = "连接成功";
        try {
            URL url = new URL("https://www.baidu.com");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);
            conn.connect();
            int code = conn.getResponseCode();
            success = (code >= 200 && code < 400);
            if (!success) message = "HTTP " + code;
            conn.disconnect();
        } catch (Exception e) {
            success = false;
            message = "连接失败: " + e.getMessage();
        }
        long latency = System.currentTimeMillis() - start;
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", success);
        result.put("message", message);
        result.put("latency", latency + "ms");
        return ResponseEntity.ok(result);
    }

    @PostMapping("/bind")
    public ResponseEntity<Map<String, Object>> bind(@Valid @RequestBody Map<String, String> body) {
        OpenAccount account = new OpenAccount(
                body.getOrDefault("platform", "未知"),
                body.getOrDefault("account", ""),
                java.time.LocalDate.now().toString(),
                "已绑定"
        );
        OpenAccount saved = openAccountRepository.save(account);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @DeleteMapping("/unbind/{id}")
    public ResponseEntity<Map<String, Object>> unbind(@PathVariable Long id) {
        openAccountRepository.findById(id).ifPresent(acc -> {
            acc.setStatus("未绑定");
            openAccountRepository.save(acc);
        });
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("apps", seedApps());
        result.put("mappings", seedMappings());
        result.put("logs", seedLogs());
        return ResponseEntity.ok(result);
    }

    private int seedApps() {
        if (appRepository.count() > 0) return 0;
        String[][] data = {
            {"企业微信", "办公协同平台集成", "💬", "已连接"},
            {"钉钉", "钉钉开放平台对接", "📌", "已连接"},
            {"飞书", "飞书应用集成", "🐦", "未连接"},
            {"微信服务号", "企业微信服务号对接", "📱", "已连接"},
            {"SSO单点登录", "统一身份认证集成", "🔑", "已连接"},
            {"AD域", "微软AD域控集成", "🖥", "未连接"},
            {"HR系统", "第三方HR系统数据同步", "📊", "已连接"},
            {"财务系统", "财务数据接口对接", "💰", "未连接"},
        };
        for (String[] row : data) {
            appRepository.save(new IntegrationApp(row[0], row[1], row[2], row[3]));
        }
        return data.length;
    }

    private int seedMappings() {
        if (mappingRepository.count() > 0) return 0;
        String[][] data = {
            {"员工编号", "employeeId", "企业微信", "双向同步"},
            {"姓名", "name", "钉钉", "单向推送"},
            {"部门", "department", "企业微信", "双向同步"},
            {"手机号", "mobile", "飞书", "单向拉取"},
            {"邮箱", "email", "钉钉", "双向同步"},
            {"职位", "position", "企业微信", "单向推送"},
            {"入职日期", "hireDate", "HR系统", "双向同步"},
            {"身份证号", "idNumber", "AD域", "单向拉取"},
        };
        for (String[] row : data) {
            mappingRepository.save(new AppFieldMapping(row[0], row[1], row[2], row[3]));
        }
        return data.length;
    }

    private int seedLogs() {
        if (logRepository.count() > 0) return 0;
        String[][] data = {
            {"定时同步完成", "企业微信 - 用户数据同步 156条", "success", "2026-05-11T08:00:15"},
            {"数据同步完成", "钉钉 - 组织架构同步 12个部门", "success", "2026-05-10T18:30:00"},
            {"映射表更新", "更新员工编号映射规则", "info", "2026-05-10T09:45:02"},
            {"数据同步完成", "HR系统 - 员工档案同步 203条", "success", "2026-05-09T14:12:33"},
            {"应用连接断开", "飞书应用Token过期，需重新授权", "error", "2026-05-08T18:30:00"},
            {"手动同步完成", "AD域 - 组织架构增量同步", "success", "2026-05-08T10:23:15"},
            {"映射表更新", "新增职位字段映射规则", "info", "2026-05-07T15:45:30"},
            {"连接测试失败", "财务系统接口连接超时", "error", "2026-05-06T11:00:00"},
        };
        for (String[] row : data) {
            AppSyncLog log = new AppSyncLog(row[0], row[1], row[2]);
            log.setCreatedAt(LocalDateTime.parse(row[3]));
            logRepository.save(log);
        }
        return data.length;
    }
}
