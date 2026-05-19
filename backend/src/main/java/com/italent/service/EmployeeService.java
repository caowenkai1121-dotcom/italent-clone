package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.*;
import com.italent.repository.*;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final ContractRepository contractRepository;
    private final EducationRepository educationRepository;
    private final WorkExperienceRepository workExperienceRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;

    // ==================== List with Search & Pagination ====================

    public Page<Employee> list(String search, Long departmentId, String status,
                                String employmentType, String position, String gender,
                                String personnelType, String jobCategory, String sortParam,
                                String hireDateStart, String hireDateEnd,
                                int page, int size) {
        Specification<Employee> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (search != null && !search.isEmpty()) {
                String pattern = "%" + search + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("realName")), pattern),
                        cb.like(cb.lower(root.get("nickname")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern),
                        cb.like(root.get("employeeNumber"), pattern)
                ));
            }
            if (departmentId != null) {
                predicates.add(cb.equal(root.get("departmentId"), departmentId));
            }
            if (status != null && !status.isEmpty()) {
                predicates.add(cb.equal(root.get("employeeStatus"), status));
            }
            if (employmentType != null && !employmentType.isEmpty()) {
                predicates.add(cb.equal(root.get("employmentType"), employmentType));
            }
            if (position != null && !position.isEmpty()) {
                predicates.add(cb.equal(root.get("positionId"), parseLong(position)));
            }
            if (gender != null && !gender.isEmpty()) {
                predicates.add(cb.equal(root.get("gender"), gender));
            }
            if (personnelType != null && !personnelType.isEmpty()) {
                predicates.add(cb.equal(root.get("personnelType"), personnelType));
            }
            if (jobCategory != null && !jobCategory.isEmpty()) {
                predicates.add(cb.equal(root.get("jobCategory"), jobCategory));
            }
            if (hireDateStart != null && !hireDateStart.isEmpty()) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("hireDate"), LocalDate.parse(hireDateStart)));
            }
            if (hireDateEnd != null && !hireDateEnd.isEmpty()) {
                predicates.add(cb.lessThanOrEqualTo(root.get("hireDate"), LocalDate.parse(hireDateEnd)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Sort sortObj = Sort.by(Sort.Direction.ASC, "id");
        if (sortParam != null && sortParam.contains(",")) {
            String[] parts = sortParam.split(",");
            String field = parts[0];
            Sort.Direction dir = parts.length > 1 && "desc".equalsIgnoreCase(parts[1]) ? Sort.Direction.DESC : Sort.Direction.ASC;
            if ("nickname".equals(field) || "realName".equals(field) || "employeeNumber".equals(field) || "hireDate".equals(field) || "email".equals(field)) {
                sortObj = Sort.by(dir, field);
            }
        }
        Page<Employee> result = employeeRepository.findAll(spec, PageRequest.of(page, size, sortObj));
        enrichNames(result.getContent());
        return result;
    }

    // ==================== CRUD ====================

    public Employee get(Long id) {
        Employee e = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        enrichNames(List.of(e));
        return e;
    }

    private void enrichNames(List<Employee> employees) {
        if (employees.isEmpty()) return;
        Map<Long, String> deptMap = new HashMap<>();
        Map<Long, String> posMap = new HashMap<>();
        for (Employee e : employees) {
            if (e.getDepartmentId() != null && !deptMap.containsKey(e.getDepartmentId())) {
                departmentRepository.findById(e.getDepartmentId())
                        .ifPresent(d -> deptMap.put(e.getDepartmentId(), d.getName()));
            }
            if (e.getPositionId() != null && !posMap.containsKey(e.getPositionId())) {
                positionRepository.findById(e.getPositionId())
                        .ifPresent(p -> posMap.put(e.getPositionId(), p.getName()));
            }
        }
        for (Employee e : employees) {
            e.setDepartment(deptMap.getOrDefault(e.getDepartmentId(), "-"));
            e.setPosition(posMap.getOrDefault(e.getPositionId(), "-"));
        }
    }

    @Transactional
    public Employee create(Employee employee) {
        employee.setId(null);
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        return employeeRepository.save(employee);
    }

    @Transactional
    public Employee update(Long id, Employee updated) {
        Employee existing = get(id);
        if (updated.getEmployeeNumber() != null) existing.setEmployeeNumber(updated.getEmployeeNumber());
        if (updated.getRealName() != null) existing.setRealName(updated.getRealName());
        if (updated.getNickname() != null) existing.setNickname(updated.getNickname());
        if (updated.getGender() != null) existing.setGender(updated.getGender());
        if (updated.getEmail() != null) existing.setEmail(updated.getEmail());
        if (updated.getPhone() != null) existing.setPhone(updated.getPhone());
        if (updated.getIdType() != null) existing.setIdType(updated.getIdType());
        if (updated.getIdNumber() != null) existing.setIdNumber(updated.getIdNumber());
        if (updated.getBirthday() != null) existing.setBirthday(updated.getBirthday());
        if (updated.getDepartmentId() != null) existing.setDepartmentId(updated.getDepartmentId());
        if (updated.getPositionId() != null) existing.setPositionId(updated.getPositionId());
        if (updated.getEmploymentType() != null) existing.setEmploymentType(updated.getEmploymentType());
        if (updated.getEmployeeStatus() != null) existing.setEmployeeStatus(updated.getEmployeeStatus());
        if (updated.getHireDate() != null) existing.setHireDate(updated.getHireDate());
        if (updated.getLeaveDate() != null) existing.setLeaveDate(updated.getLeaveDate());
        if (updated.getWorkLocation() != null) existing.setWorkLocation(updated.getWorkLocation());
        if (updated.getEducation() != null) existing.setEducation(updated.getEducation());
        if (updated.getJobCategory() != null) existing.setJobCategory(updated.getJobCategory());
        if (updated.getPersonnelType() != null) existing.setPersonnelType(updated.getPersonnelType());
        existing.setUpdatedAt(LocalDateTime.now());
        return employeeRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        employeeRepository.deleteById(id);
    }

    // ==================== Batch Operations ====================

    @Transactional
    public int batchDelete(List<Long> ids) {
        List<Employee> employees = employeeRepository.findAllById(ids);
        employeeRepository.deleteAll(employees);
        return employees.size();
    }

    @Transactional
    public int batchUpdateStatus(List<Long> ids, String status) {
        int count = 0;
        for (Long id : ids) {
            Employee emp = employeeRepository.findById(id).orElse(null);
            if (emp != null) {
                emp.setEmployeeStatus(status);
                emp.setUpdatedAt(LocalDateTime.now());
                employeeRepository.save(emp);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public int batchUpdate(List<Long> ids, Map<String, String> data) {
        int count = 0;
        for (Long id : ids) {
            var opt = employeeRepository.findById(id);
            if (opt.isEmpty()) continue;
            Employee e = opt.get();
            if (data.containsKey("realName")) e.setRealName(data.get("realName"));
            if (data.containsKey("employeeNumber")) e.setEmployeeNumber(data.get("employeeNumber"));
            if (data.containsKey("gender")) e.setGender(data.get("gender"));
            if (data.containsKey("workLocation")) e.setWorkLocation(data.get("workLocation"));
            if (data.containsKey("employeeStatus")) e.setEmployeeStatus(data.get("employeeStatus"));
            if (data.containsKey("employmentType")) e.setEmploymentType(data.get("employmentType"));
            if (data.containsKey("jobCategory")) e.setJobCategory(data.get("jobCategory"));
            if (data.containsKey("department")) {
                var depts = departmentRepository.findByName(data.get("department"));
                if (!depts.isEmpty()) e.setDepartmentId(depts.get(0).getId());
            }
            if (data.containsKey("position")) {
                var positions = positionRepository.findByName(data.get("position"));
                if (!positions.isEmpty()) e.setPositionId(positions.get(0).getId());
            }
            employeeRepository.save(e);
            count++;
        }
        return count;
    }

    // ==================== Import / Export ====================

    public String exportCsv() {
        List<Employee> all = employeeRepository.findAll();
        StringBuilder sb = new StringBuilder("ID,姓名,工号,部门ID,职位ID,状态,雇佣类型,邮箱,电话\n");
        for (Employee e : all) {
            sb.append(String.join(",",
                    nvl(e.getId()), nvl(e.getRealName()), nvl(e.getEmployeeNumber()),
                    nvl(e.getDepartmentId()), nvl(e.getPositionId()),
                    nvl(e.getEmployeeStatus()), nvl(e.getEmploymentType()),
                    nvl(e.getEmail()), nvl(e.getPhone()))).append("\n");
        }
        return sb.toString();
    }

    @Transactional
    public List<Employee> importFromCsv(String csv) {
        String[] lines = csv.split("\\n");
        List<Employee> result = new ArrayList<>();
        for (int i = 1; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            String[] fields = line.split(",", -1);
            Employee e = Employee.builder()
                    .employeeNumber(field(fields, 2))
                    .realName(field(fields, 1))
                    .departmentId(parseLong(field(fields, 3)))
                    .positionId(parseLong(field(fields, 4)))
                    .employeeStatus(field(fields, 5))
                    .employmentType(field(fields, 6))
                    .email(field(fields, 7))
                    .phone(field(fields, 8))
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            result.add(employeeRepository.save(e));
        }
        return result;
    }

    @Transactional
    public int importFromRecords(List<Map<String, String>> records) {
        int count = 0;
        for (Map<String, String> record : records) {
            Employee e = Employee.builder()
                    .realName(record.getOrDefault("realName", record.get("姓名")))
                    .nickname(record.getOrDefault("nickname", record.get("花名")))
                    .employeeNumber(record.getOrDefault("employeeNumber", record.get("工号")))
                    .gender(record.getOrDefault("gender", record.get("性别")))
                    .email(record.getOrDefault("email", record.get("邮箱")))
                    .phone(record.getOrDefault("phone", record.get("手机")))
                    .hireDate(record.get("hireDate") != null ? java.time.LocalDate.parse(record.get("hireDate")) : null)
                    .employeeStatus(record.getOrDefault("employeeStatus", "在职"))
                    .employmentType(record.getOrDefault("employmentType", "内部员工"))
                    .jobCategory(record.getOrDefault("jobCategory", ""))
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            String deptName = record.getOrDefault("department", record.get("部门"));
            if (deptName != null && !deptName.isEmpty()) {
                var depts = departmentRepository.findByName(deptName);
                if (!depts.isEmpty()) e.setDepartmentId(depts.get(0).getId());
            }
            String posName = record.getOrDefault("position", record.get("职位"));
            if (posName != null && !posName.isEmpty()) {
                var positions = positionRepository.findByName(posName);
                if (!positions.isEmpty()) e.setPositionId(positions.get(0).getId());
            }
            employeeRepository.save(e);
            count++;
        }
        return count;
    }

    // ==================== Summary ====================

    public Map<String, Object> summary() {
        Map<String, Object> result = new HashMap<>();

        long totalEmployees = employeeRepository.count();
        long totalActive = employeeRepository.countByStatus("在职");
        long probation = employeeRepository.countByStatus("试用期");
        long resigned = employeeRepository.countByStatus("离职");

        result.put("totalEmployees", totalEmployees);
        result.put("totalActive", totalActive);
        result.put("probation", employeeRepository.countByStatus("试用期") + employeeRepository.countByStatus("试用"));
        result.put("resigned", resigned);
        result.put("retired", employeeRepository.countByStatus("退休"));
        result.put("transferredOut", employeeRepository.countByStatus("停薪留职"));

        List<Object[]> typeCounts = employeeRepository.countByEmploymentType();
        Map<String, Long> typeMap = new HashMap<>();
        for (Object[] row : typeCounts) {
            typeMap.put(String.valueOf(row[0]), (Long) row[1]);
        }
        result.put("regular", typeMap.getOrDefault("正式", typeMap.getOrDefault("内部员工", 0L)));
        result.put("intern", typeMap.getOrDefault("实习", typeMap.getOrDefault("实习生", 0L)));
        result.put("labor", typeMap.getOrDefault("外包", typeMap.getOrDefault("劳务", typeMap.getOrDefault("劳务人员", 0L))));
        result.put("external", typeMap.getOrDefault("外部人员", typeMap.getOrDefault("外部", 0L)));
        result.put("employmentTypeMap", typeMap);

        List<Object[]> deptCounts = employeeRepository.countByDepartment();
        result.put("departmentCount", deptCounts.size());
        result.put("departmentBreakdown", deptCounts.stream()
                .map(r -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("departmentId", r[0]);
                    m.put("count", r[1]);
                    return m;
                })
                .collect(Collectors.toList()));

        return result;
    }

    // ==================== Related Entities ====================

    public List<Contract> getContracts(Long employeeId) {
        return contractRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Contract addContract(Long employeeId, Contract c) {
        c.setEmployeeId(employeeId);
        c.setCreatedAt(LocalDateTime.now());
        c.setUpdatedAt(LocalDateTime.now());
        return contractRepository.save(c);
    }

    public List<Education> getEducations(Long employeeId) {
        return educationRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Education addEducation(Long employeeId, Education e) {
        e.setEmployeeId(employeeId);
        e.setCreatedAt(LocalDateTime.now());
        e.setUpdatedAt(LocalDateTime.now());
        return educationRepository.save(e);
    }

    public List<WorkExperience> getWorkExperiences(Long employeeId) {
        return workExperienceRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public WorkExperience addWorkExperience(Long employeeId, WorkExperience w) {
        w.setEmployeeId(employeeId);
        w.setCreatedAt(LocalDateTime.now());
        w.setUpdatedAt(LocalDateTime.now());
        return workExperienceRepository.save(w);
    }

    // ==================== Related Entity Update/Delete ====================

    @Transactional
    public Contract updateContract(Long contractId, Contract updated) {
        Contract existing = contractRepository.findById(contractId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found with id: " + contractId));
        if (updated.getContractType() != null) existing.setContractType(updated.getContractType());
        if (updated.getContractNumber() != null) existing.setContractNumber(updated.getContractNumber());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getTerm() != null) existing.setTerm(updated.getTerm());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getSignDate() != null) existing.setSignDate(updated.getSignDate());
        if (updated.getRemarks() != null) existing.setRemarks(updated.getRemarks());
        existing.setUpdatedAt(LocalDateTime.now());
        return contractRepository.save(existing);
    }

    @Transactional
    public void deleteContract(Long contractId) {
        if (!contractRepository.existsById(contractId)) {
            throw new ResourceNotFoundException("Contract not found with id: " + contractId);
        }
        contractRepository.deleteById(contractId);
    }

    @Transactional
    public Education updateEducation(Long eduId, Education updated) {
        Education existing = educationRepository.findById(eduId)
                .orElseThrow(() -> new ResourceNotFoundException("Education not found with id: " + eduId));
        if (updated.getSchool() != null) existing.setSchool(updated.getSchool());
        if (updated.getMajor() != null) existing.setMajor(updated.getMajor());
        if (updated.getDegree() != null) existing.setDegree(updated.getDegree());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        existing.setUpdatedAt(LocalDateTime.now());
        return educationRepository.save(existing);
    }

    @Transactional
    public void deleteEducation(Long eduId) {
        if (!educationRepository.existsById(eduId)) {
            throw new ResourceNotFoundException("Education not found with id: " + eduId);
        }
        educationRepository.deleteById(eduId);
    }

    @Transactional
    public WorkExperience updateWorkExperience(Long expId, WorkExperience updated) {
        WorkExperience existing = workExperienceRepository.findById(expId)
                .orElseThrow(() -> new ResourceNotFoundException("WorkExperience not found with id: " + expId));
        if (updated.getCompany() != null) existing.setCompany(updated.getCompany());
        if (updated.getPosition() != null) existing.setPosition(updated.getPosition());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        existing.setUpdatedAt(LocalDateTime.now());
        return workExperienceRepository.save(existing);
    }

    @Transactional
    public void deleteWorkExperience(Long expId) {
        if (!workExperienceRepository.existsById(expId)) {
            throw new ResourceNotFoundException("WorkExperience not found with id: " + expId);
        }
        workExperienceRepository.deleteById(expId);
    }

    // ==================== Helpers ====================

    private String nvl(Object val) {
        return val == null ? "" : val.toString();
    }

    private String field(String[] fields, int index) {
        return index < fields.length ? fields[index] : null;
    }

    private Long parseLong(String val) {
        if (val == null || val.isBlank()) return null;
        try { return Long.parseLong(val); } catch (NumberFormatException ex) { return null; }
    }
}
