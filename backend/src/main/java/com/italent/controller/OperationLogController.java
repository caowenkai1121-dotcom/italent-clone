package com.italent.controller;

import com.italent.model.entity.OperationLog;
import com.italent.service.OperationLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class OperationLogController {
    private final OperationLogService service;

    @GetMapping
    public ResponseEntity<List<OperationLog>> list(
            @RequestParam(required = false) String operator,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to) {
        LocalDateTime fromDt = from != null && !from.isEmpty() ? LocalDateTime.parse(from + "T00:00:00") : null;
        LocalDateTime toDt = to != null && !to.isEmpty() ? LocalDateTime.parse(to + "T23:59:59") : null;
        return ResponseEntity.ok(service.list(operator, action, category, fromDt, toDt));
    }
}
