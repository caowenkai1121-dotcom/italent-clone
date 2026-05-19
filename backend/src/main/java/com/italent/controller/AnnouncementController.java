package com.italent.controller;

import com.italent.model.entity.Announcement;
import com.italent.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {
    private final AnnouncementService service;

    @GetMapping
    public ResponseEntity<List<Announcement>> list(@RequestParam(required = false) String category) {
        return ResponseEntity.ok(service.list(category));
    }

    @GetMapping("/latest")
    public ResponseEntity<List<Announcement>> latest() {
        return ResponseEntity.ok(service.latest());
    }
}
