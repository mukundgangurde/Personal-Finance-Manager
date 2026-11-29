package com.projects.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "fd_details")
public class FixedDepositDetails {

    @Id
    @Column(name = "investment_id")
    private Long investmentId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "investment_id")
    private Investment investment;

    @Column(nullable = false)
    private String institution;

    @Column(name = "holder_name", nullable = false)
    private String holderName;

    @Column(name = "annual_interest_rate", nullable = false)
    private double annualInterestRate;

    @Column(name = "period_years", nullable = false)
    private int periodYears;

    @Column(name = "period_months", nullable = false)
    private int periodMonths;

    @Column(name = "compounding_frequency", nullable = false)
    private String compoundingFrequency = "QUARTERLY";

    @Column(name = "maturity_date", nullable = false)
    private LocalDate maturityDate;

    @Column(name = "manual_maturity_value")
    private Double manualMaturityValue;

    public Long getInvestmentId() {
        return investmentId;
    }

    public Investment getInvestment() {
        return investment;
    }

    public void setInvestment(Investment investment) {
        this.investment = investment;
    }

    public String getInstitution() {
        return institution;
    }

    public void setInstitution(String institution) {
        this.institution = institution;
    }

    public String getHolderName() {
        return holderName;
    }

    public void setHolderName(String holderName) {
        this.holderName = holderName;
    }

    public double getAnnualInterestRate() {
        return annualInterestRate;
    }

    public void setAnnualInterestRate(double annualInterestRate) {
        this.annualInterestRate = annualInterestRate;
    }

    public int getPeriodYears() {
        return periodYears;
    }

    public void setPeriodYears(int periodYears) {
        this.periodYears = periodYears;
    }

    public int getPeriodMonths() {
        return periodMonths;
    }

    public void setPeriodMonths(int periodMonths) {
        this.periodMonths = periodMonths;
    }

    public String getCompoundingFrequency() {
        return compoundingFrequency;
    }

    public void setCompoundingFrequency(String compoundingFrequency) {
        this.compoundingFrequency = compoundingFrequency;
    }

    public LocalDate getMaturityDate() {
        return maturityDate;
    }

    public void setMaturityDate(LocalDate maturityDate) {
        this.maturityDate = maturityDate;
    }

    public Double getManualMaturityValue() {
        return manualMaturityValue;
    }

    public void setManualMaturityValue(Double manualMaturityValue) {
        this.manualMaturityValue = manualMaturityValue;
    }
}
