package com.example.legoProject.controller;

import com.example.legoProject.model.LegoSet;
import com.example.legoProject.repository.LegoSetRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sets")
public class LegoSetController {

    private final LegoSetRepository repository;

    public LegoSetController(LegoSetRepository repository) {
        this.repository = repository;
    }

    // GET /api/v1/sets - Retrieve all tracked sets
    @GetMapping
    public List<LegoSet> getAllSets() {
        return repository.findAll();
    }

    // GET /api/v1/sets/{setNumber} - Retrieve a specific set by setNumber
    @GetMapping("/{setNumber}")
    public ResponseEntity<LegoSet> getSetByNumber(@PathVariable String setNumber) {
        return repository.findBySetNumber(setNumber)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/v1/sets - Add a new LEGO set to track
    @PostMapping
    public ResponseEntity<LegoSet> trackNewSet(@Valid @RequestBody LegoSet legoSet) {
        LegoSet savedSet = repository.save(legoSet);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedSet);
    }

    // DELETE /api/v1/sets/{id} - Remove set tracking by ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSet(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}