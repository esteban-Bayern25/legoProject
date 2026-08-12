package com.example.legoProject.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class LegoSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String setNumber;
    private String name;
    private BigDecimal msrp;
    private String theme;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSetNumber() { return setNumber; }
    public void setSetNumber(String setNumber) { this.setNumber = setNumber; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getMsrp() { return msrp; }
    public void setMsrp(BigDecimal msrp) { this.msrp = msrp; }

    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
}