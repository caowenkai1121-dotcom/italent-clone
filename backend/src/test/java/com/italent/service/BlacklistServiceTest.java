package com.italent.service;

import com.italent.model.entity.Blacklist;
import com.italent.model.entity.Employee;
import com.italent.repository.BlacklistRepository;
import com.italent.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BlacklistServiceTest {

    @Mock private BlacklistRepository blacklistRepository;
    @Mock private EmployeeRepository employeeRepository;

    @InjectMocks
    private BlacklistService blacklistService;

    private Blacklist bl1, bl2;
    private Employee emp;

    @BeforeEach
    void setUp() {
        emp = new Employee();
        emp.setId(1L); emp.setRealName("张三"); emp.setEmployeeNumber("EMP001");
        emp.setEmployeeStatus("离职"); emp.setDepartmentId(1L);

        bl1 = Blacklist.builder()
            .id(1L).employeeId(1L).employeeName("张三")
            .reason("严重违纪").operatorName("admin")
            .build();

        bl2 = Blacklist.builder()
            .id(2L).employeeId(2L).employeeName("李四")
            .reason("泄密").operatorName("admin")
            .build();
    }

    @Test
    void listWithoutSearch() {
        when(blacklistRepository.findAll()).thenReturn(List.of(bl1, bl2));
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(emp));
        Map<String, Object> result = blacklistService.list(0, 20, null);
        assertEquals(2, result.get("total"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) result.get("data");
        assertEquals(2, data.size());
        assertEquals("张三", data.get(0).get("employeeName"));
        assertEquals("EMP001", data.get(0).get("employeeNumber"));
    }

    @Test
    void listWithSearch() {
        when(blacklistRepository.findAll()).thenReturn(List.of(bl1, bl2));
        Map<String, Object> result = blacklistService.list(0, 20, "张三");
        assertEquals(1, result.get("total"));
    }

    @Test
    void addSuccess() {
        when(blacklistRepository.existsByEmployeeId(1L)).thenReturn(false);
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(emp));
        when(blacklistRepository.save(any(Blacklist.class))).thenReturn(bl1);

        Blacklist result = blacklistService.add(1L, "严重违纪", "admin");
        assertNotNull(result);
        assertEquals("张三", result.getEmployeeName());
        assertEquals("严重违纪", result.getReason());
    }

    @Test
    void addDuplicateThrows() {
        when(blacklistRepository.existsByEmployeeId(1L)).thenReturn(true);
        assertThrows(RuntimeException.class, () ->
            blacklistService.add(1L, "test", "admin"));
    }

    @Test
    void remove() {
        blacklistService.remove(1L);
        verify(blacklistRepository).deleteById(1L);
    }

    @Test
    void batchAdd() {
        when(blacklistRepository.existsByEmployeeId(anyLong())).thenReturn(false);
        when(employeeRepository.findById(anyLong())).thenReturn(Optional.of(emp));
        when(blacklistRepository.save(any(Blacklist.class))).thenReturn(bl1);

        int count = blacklistService.batchOperation(List.of(1L, 2L), "add", "违纪", "admin");
        assertEquals(2, count);
        verify(blacklistRepository, times(2)).save(any(Blacklist.class));
    }

    @Test
    void batchRemove() {
        int count = blacklistService.batchOperation(List.of(1L, 2L), "remove", "", "");
        assertEquals(2, count);
    }
}
