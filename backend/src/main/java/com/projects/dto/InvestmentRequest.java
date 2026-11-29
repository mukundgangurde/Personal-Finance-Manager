package com.projects.dto;

import java.time.LocalDate;

public record InvestmentRequest(
        String type,
        String name,
        Double amountInvested,
        Double currentValue,
        LocalDate investmentDate,
        LocalDate maturityDate,
        String status,
        String description,
        Double goldWeightGrams,
        String purity,
        String holderName,
        String institution,
        Double interestRate,
        Integer investmentPeriodYears,
        Integer investmentPeriodMonths,
        Double sharesCount,
        String tickerSymbol,
        Boolean maturityValueManuallyEdited) {
}
