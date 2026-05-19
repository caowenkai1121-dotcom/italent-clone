package com.italent.service;

import com.italent.model.entity.Employee;
import com.italent.model.entity.EmployeeInfoChange;
import com.italent.repository.EmployeeInfoChangeRepository;
import com.italent.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApprovalServiceTest {

    @Mock private EmployeeInfoChangeRepository changeRepository;
    @Mock private EmployeeRepository employeeRepository;

    @InjectMocks
    private ApprovalService approvalService;

    private Employee emp;
    private EmployeeInfoChange pendingChange, approvedChange;

    @BeforeEach
    void setUp() {
        emp = new Employee();
        emp.setId(1L); emp.setRealName("张三"); emp.setPhone("13800001111");
        emp.setEmail("zhangsan@test.com");

        pendingChange = EmployeeInfoChange.builder()
            .id(1L).employeeId(1L).employeeName("张三")
            .fieldName("phone").fieldLabel("手机号码")
            .oldValue("13800000000").newValue("13800001111")
            .status("待审批").applicantName("张三")
            .build();

        approvedChange = EmployeeInfoChange.builder()
            .id(2L).employeeId(2L).employeeName("李四")
            .fieldName("email").fieldLabel("邮箱")
            .oldValue("old@test.com").newValue("new@test.com")
            .status("已通过").applicantName("李四").approverName("admin")
            .build();
    }

    @Test
    void listAll() {
        when(changeRepository.findByOrderByCreatedAtDesc())
            .thenReturn(List.of(pendingChange, approvedChange));
        Map<String, Object> result = approvalService.list(0, 20, null, null);
        assertEquals(2, result.get("total"));
    }

    @Test
    void listByStatus() {
        when(changeRepository.findByStatusOrderByCreatedAtDesc("待审批"))
            .thenReturn(List.of(pendingChange));
        Map<String, Object> result = approvalService.list(0, 20, "待审批", null);
        assertEquals(1, result.get("total"));
    }

    @Test
    void submit() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(emp));
        when(changeRepository.save(any(EmployeeInfoChange.class))).thenReturn(pendingChange);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("employeeId", 1);
        body.put("fieldName", "phone");
        body.put("fieldLabel", "手机号码");
        body.put("oldValue", "13800000000");
        body.put("newValue", "13800001111");
        body.put("applicantName", "张三");

        EmployeeInfoChange result = approvalService.submit(body);
        assertNotNull(result);
        assertEquals("待审批", result.getStatus());
    }

    @Test
    void approveAppliesFieldChange() {
        when(changeRepository.findById(1L)).thenReturn(Optional.of(pendingChange));
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(emp));
        when(changeRepository.save(any(EmployeeInfoChange.class))).thenReturn(pendingChange);
        when(employeeRepository.save(any(Employee.class))).thenReturn(emp);

        Map<String, Object> body = Map.of("approverName", "admin");
        Map<String, Object> result = approvalService.approve(1L, body);

        assertEquals("已审批通过", result.get("message"));
        assertEquals("已通过", result.get("status"));
        assertEquals("13800001111", emp.getPhone());
        verify(employeeRepository).save(emp);
    }

    @Test
    void reject() {
        when(changeRepository.findById(1L)).thenReturn(Optional.of(pendingChange));
        when(changeRepository.save(any(EmployeeInfoChange.class))).thenReturn(pendingChange);

        Map<String, Object> body = Map.of("approverName", "admin", "remark", "信息不符");
        Map<String, Object> result = approvalService.reject(1L, body);

        assertEquals("已拒绝", result.get("status"));
        assertEquals("信息不符", pendingChange.getRemark());
    }

    @Test
    void stats() {
        when(changeRepository.findAll()).thenReturn(List.of(pendingChange, approvedChange));
        Map<String, Object> result = approvalService.stats();
        assertEquals(2, result.get("total"));
        assertEquals(1L, result.get("pending"));
        assertEquals(1L, result.get("approved"));
        assertEquals(0L, result.get("rejected"));
    }

    @Test
    void approveNotFoundThrows() {
        when(changeRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () ->
            approvalService.approve(999L, Map.of()));
    }
}
