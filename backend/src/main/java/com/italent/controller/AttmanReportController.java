package com.italent.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/attman/reports")
@RequiredArgsConstructor
public class AttmanReportController {

    @GetMapping("/generate")
    public ResponseEntity<Map<String, Object>> generate(@RequestParam(required = false, defaultValue = "name,dept,date") String cols) {
        List<Map<String, Object>> rows = new ArrayList<>();
        String[] columns = cols.split(",");
        for (int i = 0; i < 20; i++) {
            Map<String, Object> row = new LinkedHashMap<>();
            for (String col : columns) {
                switch (col.trim()) {
                    case "name": row.put("name", "员工" + (i + 1)); break;
                    case "dept": row.put("dept", "部门" + ((i % 5) + 1)); break;
                    case "date": row.put("date", "2026-05-" + String.format("%02d", (i % 28) + 1)); break;
                    case "attendance": row.put("attendance", (int)(Math.random() * 22) + 1); break;
                    case "leave": row.put("leave", (int)(Math.random() * 5)); break;
                    case "overtime": row.put("overtime", (int)(Math.random() * 15)); break;
                    default: row.put(col.trim(), "-");
                }
            }
            rows.add(row);
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", rows);
        result.put("total", rows.size());
        return ResponseEntity.ok(result);
    }
}
