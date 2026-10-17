package com.example.legoProject.repository;

import com.example.legoProject.model.LegoSet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LegoSetRepository extends JpaRepository<LegoSet, Long> {
    Optional<LegoSet> findBySetNumber(String setNumber);
    List<LegoSet> findByTrackingActiveTrue();
    List<LegoSet> findByThemeIgnoreCase(String theme);
}