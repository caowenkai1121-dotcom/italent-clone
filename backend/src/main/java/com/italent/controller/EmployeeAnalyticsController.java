package com.italent.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/employee-analytics")
public class EmployeeAnalyticsController {

    @GetMapping("/summary")
    public Map<String, Object> getSummary() {
        Map<String, Object> result = new HashMap<>();
        result.put("totalEmployees", 1247);
        result.put("activeCount", 1189);
        result.put("avgTenure", 3.7);
        result.put("avgAge", 32.4);
        result.put("turnoverRate", 0.085);
        result.put("growthRate", 0.12);
        result.put("maleRatio", 0.58);
        result.put("femaleRatio", 0.42);
        result.put("avgSalary", 18500);
        return result;
    }

    @GetMapping("/department-distribution")
    public List<Map<String, Object>> getDeptDistribution() {
        String[][] depts = {{"技术部", "286", "22.9"}, {"产品部", "142", "11.4"}, {"市场部", "198", "15.9"},
            {"销售部", "215", "17.2"}, {"人事部", "78", "6.3"}, {"财务部", "65", "5.2"}, {"运营部", "156", "12.5"}, {"设计部", "107", "8.6"}};
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] d : depts) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", d[0]);
            item.put("count", Integer.parseInt(d[1]));
            item.put("percentage", d[2]);
            list.add(item);
        }
        return list;
    }

    @GetMapping("/tenure-distribution")
    public List<Map<String, Object>> getTenureDistribution() {
        String[][] data = {{"<1年", "186", "15.0"}, {"1-3年", "342", "27.4"}, {"3-5年", "398", "31.9"},
            {"5-10年", "245", "19.6"}, {">10年", "76", "6.1"}};
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] d : data) {
            Map<String, Object> item = new HashMap<>();
            item.put("label", d[0]);
            item.put("count", Integer.parseInt(d[1]));
            item.put("percentage", d[2]);
            list.add(item);
        }
        return list;
    }

    @GetMapping("/age-distribution")
    public List<Map<String, Object>> getAgeDistribution() {
        String[][] data = {{"20-25岁", "156", "12.5"}, {"26-30岁", "387", "31.0"}, {"31-35岁", "342", "27.4"},
            {"36-40岁", "213", "17.1"}, {"41-50岁", "112", "9.0"}, {">50岁", "37", "3.0"}};
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] d : data) {
            Map<String, Object> item = new HashMap<>();
            item.put("label", d[0]);
            item.put("count", Integer.parseInt(d[1]));
            item.put("percentage", d[2]);
            list.add(item);
        }
        return list;
    }

    @GetMapping("/edu-distribution")
    public List<Map<String, Object>> getEduDistribution() {
        String[][] data = {{"博士", "32", "2.6"}, {"硕士", "198", "15.9"}, {"本科", "687", "55.1"},
            {"大专", "265", "21.2"}, {"高中及以下", "65", "5.2"}};
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] d : data) {
            Map<String, Object> item = new HashMap<>();
            item.put("label", d[0]);
            item.put("count", Integer.parseInt(d[1]));
            item.put("percentage", d[2]);
            list.add(item);
        }
        return list;
    }

    @GetMapping("/monthly-trend")
    public List<Map<String, Object>> getMonthlyTrend() {
        String[] months = {"2025-07","2025-08","2025-09","2025-10","2025-11","2025-12","2026-01","2026-02","2026-03","2026-04","2026-05","2026-06"};
        List<Map<String, Object>> list = new ArrayList<>();
        Random rng = new Random(42);
        for (String m : months) {
            Map<String, Object> item = new HashMap<>();
            item.put("month", m);
            item.put("hired", 8 + rng.nextInt(25));
            item.put("left", 3 + rng.nextInt(12));
            list.add(item);
        }
        return list;
    }

    @GetMapping("/skill-distribution")
    public List<Map<String, Object>> getSkillDistribution() {
        String[][] data = {{"Java", "286"}, {"Python", "198"}, {"JavaScript", "342"}, {"Go", "87"},
            {"C++", "65"}, {"Rust", "32"}, {"SQL", "412"}, {"DevOps", "145"}};
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] d : data) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", d[0]);
            item.put("count", Integer.parseInt(d[1]));
            list.add(item);
        }
        return list;
    }
}
