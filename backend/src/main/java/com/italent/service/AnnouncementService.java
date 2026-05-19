package com.italent.service;

import com.italent.model.entity.Announcement;
import com.italent.repository.AnnouncementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AnnouncementService {
    private final AnnouncementRepository repo;

    public List<Announcement> list(String category) {
        if (category != null && !category.isEmpty()) {
            return repo.findByCategoryOrderByPublishDateDesc(category);
        }
        return repo.findAllByOrderByPublishDateDesc();
    }

    public List<Announcement> latest() {
        return repo.findAllByOrderByPublishDateDesc();
    }
}
