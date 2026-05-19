package com.italent.controller;

import com.italent.model.entity.SubsetType;
import com.italent.repository.SubsetTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subset-types")
@RequiredArgsConstructor
public class SubsetTypeController {

    private final SubsetTypeRepository repository;

    @GetMapping
    public Map<String, Object> list() {
        List<SubsetType> data = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[] types = {"教育经历","工作经历","家庭成员","考核结果","培训经历","表彰与奖励","证书资质","项目经验","专业技能","语言能力","材料管理","猎头费用","办公用品申领","奖惩记录","推荐费子集"};
        for (int i = 0; i < types.length; i++) {
            repository.save(new SubsetType(types[i], i));
        }
        return Map.of("count", types.length);
    }
}
