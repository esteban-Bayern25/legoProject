package com.example.legoProject.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "lego_sets")
public class LegoSet {
    // ... rest of class remains the same

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Set number is required (e.g., 75192-1)")
    @Column(nullable = false, unique = true)
    private String setNumber;

    @NotBlank(message = "Set name is required")
    @Column(nullable = false)
    private String name;

    private String theme;

    private Integer pieceCount;

    @NotNull(message = "MSRP is required")
    @Positive(message = "MSRP must be greater than zero")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal msrp;

    @Column(precision = 10, scale = 2)
    private BigDecimal targetPrice;

    private boolean trackingActive = true;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // Default constructor required by JPA
    public LegoSet() {}

    public LegoSet(String setNumber, String name, String theme, Integer pieceCount, BigDecimal msrp, BigDecimal targetPrice) {
        this.setNumber = setNumber;
        this.name = name;
        this.theme = theme;
        this.pieceCount = pieceCount;
        this.msrp = msrp;
        this.targetPrice = targetPrice;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public String getSetNumber() { return setNumber; }
    public void setSetNumber(String setNumber) { this.setNumber = setNumber; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public Integer getPieceCount() { return pieceCount; }
    public void setPieceCount(Integer pieceCount) { this.pieceCount = pieceCount; }
    public BigDecimal getMsrp() { return msrp; }
    public void setMsrp(BigDecimal msrp) { this.msrp = msrp; }
    public BigDecimal getTargetPrice() { return targetPrice; }
    public void setTargetPrice(BigDecimal targetPrice) { this.targetPrice = targetPrice; }
    public boolean isTrackingActive() { return trackingActive; }
    public void setTrackingActive(boolean trackingActive) { this.trackingActive = trackingActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}