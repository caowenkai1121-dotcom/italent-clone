package com.italent.controller;

import com.italent.model.entity.Employee;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/dynamic/online")
@RequiredArgsConstructor
public class OnlineUserController {
    private final EmployeeRepository employeeRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, String>>> list() {
        List<Employee> allEmployees = employeeRepository.findByEmployeeStatus("在职");
        Collections.shuffle(allEmployees);
        int count = Math.min(7 + (int)(Math.random() * 2), allEmployees.size());
        List<Map<String, String>> onlineUsers = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            Employee e = allEmployees.get(i);
            Map<String, String> user = new LinkedHashMap<>();
            user.put("name", e.getRealName());
            user.put("dept", e.getDepartment() != null ? e.getDepartment() : "技术部");
            user.put("avatar", e.getRealName() != null && !e.getRealName().isEmpty()
                    ? e.getRealName().substring(0, 1) : "?");
            onlineUsers.add(user);
        }
        return ResponseEntity.ok(onlineUsers);
    }
}
