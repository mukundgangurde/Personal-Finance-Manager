package com.projects.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "share_details")
public class ShareInvestmentDetails {

    @Id
    @Column(name = "investment_id")
    private Long investmentId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "investment_id")
    private Investment investment;

    @Column(name = "holder_name", nullable = false)
    private String holderName;

    @Column(name = "share_count", nullable = false)
    private double shareCount;

    @Column(name = "ticker_symbol")
    private String tickerSymbol;

    public Long getInvestmentId() {
        return investmentId;
    }

    public Investment getInvestment() {
        return investment;
    }

    public void setInvestment(Investment investment) {
        this.investment = investment;
    }

    public String getHolderName() {
        return holderName;
    }

    public void setHolderName(String holderName) {
        this.holderName = holderName;
    }

    public double getShareCount() {
        return shareCount;
    }

    public void setShareCount(double shareCount) {
        this.shareCount = shareCount;
    }

    public String getTickerSymbol() {
        return tickerSymbol;
    }

    public void setTickerSymbol(String tickerSymbol) {
        this.tickerSymbol = tickerSymbol;
    }
}
