package com.projects.dto;

import java.time.LocalDate;

public record InvestmentResponse(
        Long id,
        String type,
        String name,
        double amountInvested,
        double currentValue,
        LocalDate investmentDate,
        LocalDate maturityDate,
        String status,
        String description,
        Double goldWeightGrams,
        String purity,
        Double purchaseRatePerGram,
        String holderName,
        String institution,
        Double interestRate,
        Integer investmentPeriodYears,
        Integer investmentPeriodMonths,
        String compoundingFrequency,
        Double sharesCount,
        String tickerSymbol,
        boolean maturityValueManuallyEdited) {
}
