package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Shift;
import com.italent.repository.ShiftRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ShiftService {
    private final ShiftRepository repo;

    public List<Shift> list() { return repo.findAll(); }
    public Shift get(Long id) { return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Shift not found")); }
    public Shift create(Shift shift) { return repo.save(shift); }
    public Shift update(Long id, Shift updated) {
        Shift existing = get(id);
        if (updated.getName() != null) existing.setName(updated.getName());
        if (updated.getTimeStart() != null) existing.setTimeStart(updated.getTimeStart());
        if (updated.getTimeEnd() != null) existing.setTimeEnd(updated.getTimeEnd());
        if (updated.getBreakStart() != null) existing.setBreakStart(updated.getBreakStart());
        if (updated.getBreakEnd() != null) existing.setBreakEnd(updated.getBreakEnd());
        if (updated.getWorkHours() != null) existing.setWorkHours(updated.getWorkHours());
        if (updated.getType() != null) existing.setType(updated.getType());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        return repo.save(existing);
    }
    public void delete(Long id) { repo.deleteById(id); }
}
