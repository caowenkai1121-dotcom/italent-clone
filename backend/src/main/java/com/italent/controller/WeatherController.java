package com.italent.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class WeatherController {

    @GetMapping("/weather/current")
    public ResponseEntity<Map<String, Object>> currentWeather() {
        Map<String, Object> weather = new LinkedHashMap<>();
        weather.put("city", "北京市");
        weather.put("temperature", 27);
        weather.put("condition", "阴");
        weather.put("icon", "🌥️");
        weather.put("humidity", 22);
        weather.put("windLevel", 3);
        return ResponseEntity.ok(weather);
    }
}
