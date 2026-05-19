package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.dto.LoginRequest;
import com.italent.model.entity.Employee;
import com.italent.model.entity.Department;
import com.italent.model.entity.Position;
import com.italent.model.entity.User;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.PositionRepository;
import com.italent.repository.UserRepository;
import com.italent.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
        Map<String, Object> result = authService.login(request.username(), request.password());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/send-sms")
    public ResponseEntity<Map<String, Object>> sendSms(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");
        // Generate a random 6-digit code
        String code = String.format("%06d", (int)(Math.random() * 1_000_000));
        // In production, integrate with SMS gateway here
        System.out.println("[SMS] Verification code " + code + " sent to " + phone);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "验证码已发送");
        result.put("expiresIn", 300);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee emp = employeeRepository.findById(user.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        String deptName = "";
        Optional<Department> dept = departmentRepository.findById(emp.getDepartmentId());
        if (dept.isPresent()) deptName = dept.get().getName();

        String posName = "";
        if (emp.getPositionId() != null) {
            Optional<Position> pos = positionRepository.findById(emp.getPositionId());
            if (pos.isPresent()) posName = pos.get().getName();
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", emp.getId());
        result.put("realName", emp.getRealName());
        result.put("nickname", emp.getNickname());
        result.put("gender", emp.getGender() != null ? emp.getGender() : "");
        result.put("email", emp.getEmail());
        result.put("phone", emp.getPhone());
        result.put("department", deptName);
        result.put("departmentId", emp.getDepartmentId());
        result.put("position", posName);
        result.put("positionId", emp.getPositionId());
        result.put("employmentType", emp.getEmploymentType() != null ? emp.getEmploymentType() : "");
        result.put("personnelType", emp.getEmploymentType() != null ? emp.getEmploymentType() : "");
        result.put("employeeStatus", emp.getEmployeeStatus() != null ? emp.getEmployeeStatus() : "");
        result.put("employeeNumber", emp.getEmployeeNumber() != null ? emp.getEmployeeNumber() : "");
        result.put("hireDate", emp.getHireDate() != null ? emp.getHireDate().toString() : "");
        result.put("leaveDate", emp.getLeaveDate() != null ? emp.getLeaveDate().toString() : "");
        result.put("workLocation", emp.getWorkLocation() != null ? emp.getWorkLocation() : "");
        result.put("birthday", emp.getBirthday() != null ? emp.getBirthday().toString() : "");
        result.put("idType", "");
        result.put("idNumber", "");
        result.put("education", "");
        result.put("jobCategory", emp.getJobCategory() != null ? emp.getJobCategory() : "");
        return ResponseEntity.ok(result);
    }
}
