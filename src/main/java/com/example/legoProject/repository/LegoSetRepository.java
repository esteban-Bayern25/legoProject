package com.example.legoProject.repository;

import com.example.legoProject.model.LegoSet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LegoSetRepository extends JpaRepository<LegoSet, Long> {
}