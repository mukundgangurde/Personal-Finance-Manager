package com.projects.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "gold_details")
public class GoldInvestmentDetails {

    @Id
    @Column(name = "investment_id")
    private Long investmentId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "investment_id")
    private Investment investment;

    @Column(name = "weight_grams", nullable = false)
    private double weightGrams;

    private String purity;

    @Column(name = "purchase_rate_per_gram", nullable = false)
    private double purchaseRatePerGram;

    public Long getInvestmentId() {
        return investmentId;
    }

    public Investment getInvestment() {
        return investment;
    }

    public void setInvestment(Investment investment) {
        this.investment = investment;
    }

    public double getWeightGrams() {
        return weightGrams;
    }

    public void setWeightGrams(double weightGrams) {
        this.weightGrams = weightGrams;
    }

    public String getPurity() {
        return purity;
    }

    public void setPurity(String purity) {
        this.purity = purity;
    }

    public double getPurchaseRatePerGram() {
        return purchaseRatePerGram;
    }

    public void setPurchaseRatePerGram(double purchaseRatePerGram) {
        this.purchaseRatePerGram = purchaseRatePerGram;
    }
}
