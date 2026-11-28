package com.projects.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "investments")
public class Investment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;

    private String name;

    private double amountInvested;

    private double currentValue;

    private LocalDate investmentDate;

    private String status;

    private String description;

    @OneToOne(mappedBy = "investment", cascade = CascadeType.ALL, orphanRemoval = true)
    private GoldInvestmentDetails goldDetails;

    @OneToOne(mappedBy = "investment", cascade = CascadeType.ALL, orphanRemoval = true)
    private FixedDepositDetails fixedDepositDetails;

    @OneToOne(mappedBy = "investment", cascade = CascadeType.ALL, orphanRemoval = true)
    private ShareInvestmentDetails shareDetails;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getAmountInvested() {
        return amountInvested;
    }

    public void setAmountInvested(double amountInvested) {
        this.amountInvested = amountInvested;
    }

    public double getCurrentValue() {
        return currentValue;
    }

    public void setCurrentValue(double currentValue) {
        this.currentValue = currentValue;
    }

    public LocalDate getInvestmentDate() {
        return investmentDate;
    }

    public void setInvestmentDate(LocalDate investmentDate) {
        this.investmentDate = investmentDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public GoldInvestmentDetails getGoldDetails() {
        return goldDetails;
    }

    public void setGoldDetails(GoldInvestmentDetails goldDetails) {
        if (goldDetails != null) goldDetails.setInvestment(this);
        this.goldDetails = goldDetails;
    }

    public FixedDepositDetails getFixedDepositDetails() {
        return fixedDepositDetails;
    }

    public void setFixedDepositDetails(FixedDepositDetails fixedDepositDetails) {
        if (fixedDepositDetails != null) fixedDepositDetails.setInvestment(this);
        this.fixedDepositDetails = fixedDepositDetails;
    }

    public ShareInvestmentDetails getShareDetails() {
        return shareDetails;
    }

    public void setShareDetails(ShareInvestmentDetails shareDetails) {
        if (shareDetails != null) shareDetails.setInvestment(this);
        this.shareDetails = shareDetails;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
