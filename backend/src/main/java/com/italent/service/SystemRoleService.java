package com.italent.service;

import com.italent.model.entity.SystemRole;
import com.italent.repository.SystemRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SystemRoleService {

    private final SystemRoleRepository repository;

    public List<SystemRole> list() {
        return repository.findAll();
    }

    @Transactional
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[][] data = {
            {"超级管理员", "3", "系统最高权限，拥有全部功能访问权限", "用户管理,权限管理,组织架构,企业安全,日志审计,许可管理,系统设置,数据导入,流程管理"},
            {"HR管理员", "5", "人力资源全模块管理权限", "员工档案,薪酬管理,招聘管理,考勤管理,培训管理,合同管理,组织管理,数据分析"},
            {"部门主管", "12", "本部门员工管理和审批权限", "部门员工,部门审批,部门报表,排班管理,绩效考核"},
            {"普通员工", "131", "基本功能访问权限", "个人中心,自助申请,我的审批,我的日程,我的假勤,我的档案"},
            {"招聘专员", "4", "招聘流程管理权限", "招聘需求,简历筛选,面试安排,录用管理,人才库"},
            {"薪酬专员", "3", "薪酬核算与管理权限", "薪资档案,薪酬核算,社保管理,个税申报,薪酬报表"},
            {"培训管理员", "2", "培训资源与计划管理权限", "培训计划,课程管理,讲师管理,考试管理,培训报表"},
            {"考勤管理员", "2", "考勤数据管理与统计权限", "考勤查询,排班管理,假期管理,加班审批,考勤报表"},
        };
        for (String[] row : data) {
            SystemRole r = new SystemRole();
            r.setName(row[0]); r.setUserCount(Integer.parseInt(row[1]));
            r.setDescription(row[2]); r.setPermissions(row[3]);
            repository.save(r);
        }
        return Map.of("count", data.length);
    }
}
