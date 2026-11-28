package com.projects.service;

import com.projects.dto.GoldRateRequest;
import com.projects.dto.InvestmentRequest;
import com.projects.dto.InvestmentResponse;
import com.projects.entity.FixedDepositDetails;
import com.projects.entity.GoldInvestmentDetails;
import com.projects.entity.Investment;
import com.projects.entity.ShareInvestmentDetails;
import com.projects.entity.User;
import com.projects.repository.InvestmentRepository;
import com.projects.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class InvestmentService {

    private final InvestmentRepository investmentRepository;
    private final UserRepository userRepository;

    public InvestmentService(InvestmentRepository investmentRepository, UserRepository userRepository) {
        this.investmentRepository = investmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public InvestmentResponse addInvestment(InvestmentRequest request, User user) {
        Investment investment = new Investment();
        investment.setUser(user);
        applyRequest(investment, request, user, false);
        return toResponse(investmentRepository.save(investment));
    }

    @Transactional(readOnly = true)
    public List<InvestmentResponse> getAllInvestment(User user) {
        return investmentRepository.findAllByUserId(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InvestmentResponse getInvestmentById(Long id, User user) {
        return toResponse(findInvestment(id, user));
    }

    @Transactional
    public InvestmentResponse updateInvestment(Long id, InvestmentRequest request, User user) {
        Investment investment = findInvestment(id, user);
        boolean legacy = hasLegacyDetails(investment);
        boolean preserveLegacy = legacy && request != null && investment.getType().equals(request.type());
        applyRequest(investment, request, user, preserveLegacy);
        return toResponse(investmentRepository.save(investment));
    }

    @Transactional(readOnly = true)
    public Map<String, Double> getGoldRate(User user) {
        User persistedUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return Map.of("ratePerGram", persistedUser.getGoldRatePerGram());
    }

    @Transactional
    public Map<String, Double> updateGoldRate(GoldRateRequest request, User user) {
        if (request == null || !Double.isFinite(request.ratePerGram()) || request.ratePerGram() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Gold rate must be greater than zero");
        }
        User persistedUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        persistedUser.setGoldRatePerGram(request.ratePerGram());
        List<Investment> investments = investmentRepository.findAllByUserId(user.getId());
        investments.stream()
                .filter(investment -> investment.getGoldDetails() != null)
                .forEach(investment -> investment.setCurrentValue(roundCurrency(
                        investment.getGoldDetails().getWeightGrams() * request.ratePerGram())));
        investmentRepository.saveAll(investments);
        return Map.of("ratePerGram", persistedUser.getGoldRatePerGram());
    }

    @Transactional
    public void deleteInvestment(Long id, User user) {
        investmentRepository.delete(findInvestment(id, user));
    }

    private void applyRequest(
            Investment investment,
            InvestmentRequest request,
            User user,
            boolean preserveLegacy) {
        validateCommon(request);

        investment.setType(request.type());
        investment.setName(request.name());
        investment.setAmountInvested(request.amountInvested());
        investment.setInvestmentDate(request.investmentDate());
        investment.setDescription(request.description());
        investment.setStatus(request.status() == null || request.status().isBlank()
                ? "Active" : request.status());

        switch (request.type()) {
            case "Gold" -> {
                if (preserveLegacy && request.goldWeightGrams() == null) {
                    validateLegacyValue(request);
                    investment.setCurrentValue(currentValue(request));
                    clearDetailsExcept(investment, null);
                } else {
                    GoldInvestmentDetails details = investment.getGoldDetails();
                    if (details == null) details = new GoldInvestmentDetails();
                    double weight = request.goldWeightGrams() == null ? 0 : request.goldWeightGrams();
                    validateGold(request, weight);
                    double currentRate = getPersistedGoldRate(user);
                    investment.setCurrentValue(roundCurrency(weight * currentRate));
                    details.setWeightGrams(weight);
                    details.setPurity(request.purity());
                    details.setPurchaseRatePerGram(request.amountInvested() / weight);
                    investment.setGoldDetails(details);
                    clearDetailsExcept(investment, "Gold");
                    investment.setStatus("Active");
                }
            }
            case "Fixed Deposit" -> {
                if (preserveLegacy && request.investmentPeriodYears() == null) {
                    validateLegacyValue(request);
                    investment.setCurrentValue(currentValue(request));
                    clearDetailsExcept(investment, null);
                } else {
                    FixedDepositDetails details = investment.getFixedDepositDetails();
                    if (details == null) details = new FixedDepositDetails();
                    validateFixedDeposit(request);
                    LocalDate maturityDate = request.investmentDate()
                            .plusYears(request.investmentPeriodYears())
                            .plusMonths(request.investmentPeriodMonths());
                    double maturityValue = calculateMaturityValue(request);
                    Double manualValue = Boolean.TRUE.equals(request.maturityValueManuallyEdited())
                            ? request.currentValue() : null;
                    if (manualValue != null) {
                        if (!Double.isFinite(manualValue) || manualValue <= 0) {
                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST, "Enter a valid maturity value");
                        }
                        maturityValue = manualValue;
                    }
                    investment.setName(request.institution().trim());
                    investment.setCurrentValue(roundCurrency(maturityValue));
                    details.setInstitution(request.institution().trim());
                    details.setHolderName(request.holderName().trim());
                    details.setAnnualInterestRate(request.interestRate());
                    details.setPeriodYears(request.investmentPeriodYears());
                    details.setPeriodMonths(request.investmentPeriodMonths());
                    details.setCompoundingFrequency("QUARTERLY");
                    details.setMaturityDate(maturityDate);
                    details.setManualMaturityValue(manualValue);
                    investment.setFixedDepositDetails(details);
                    clearDetailsExcept(investment, "Fixed Deposit");
                    investment.setStatus("Active");
                }
            }
            case "Shares" -> {
                if (preserveLegacy && request.sharesCount() == null) {
                    validateLegacyValue(request);
                    investment.setCurrentValue(currentValue(request));
                    clearDetailsExcept(investment, null);
                } else {
                    ShareInvestmentDetails details = investment.getShareDetails();
                    if (details == null) details = new ShareInvestmentDetails();
                    validateShares(request);
                    details.setHolderName(request.holderName().trim());
                    details.setShareCount(request.sharesCount());
                    details.setTickerSymbol(blankToNull(request.tickerSymbol()));
                    investment.setShareDetails(details);
                    clearDetailsExcept(investment, "Shares");
                    investment.setCurrentValue(currentValue(request) > 0
                            ? currentValue(request) : request.amountInvested());
                    investment.setStatus("Active");
                }
            }
            default -> {
                if (!preserveLegacy || !isSupportedLegacyType(request.type())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported investment type");
                }
                validateLegacyValue(request);
                investment.setCurrentValue(currentValue(request));
                clearDetailsExcept(investment, null);
            }
        }
    }

    private void validateCommon(InvestmentRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Investment details are required");
        }
        if (request.investmentDate() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Investment date is required");
        }
        if (request.investmentDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Investment date cannot be in the future");
        }
        if (request.amountInvested() == null
                || !Double.isFinite(request.amountInvested()) || request.amountInvested() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Amount invested must be greater than zero");
        }
        if (request.type() == null || request.type().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Investment type is required");
        }
    }

    private void validateGold(InvestmentRequest request, double weight) {
        if (isBlank(request.name()) || !Double.isFinite(weight) || weight <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Gold name and weight are required");
        }
    }

    private void validateFixedDeposit(InvestmentRequest request) {
        Integer years = request.investmentPeriodYears();
        Integer months = request.investmentPeriodMonths();
        Double rate = request.interestRate();
        if (isBlank(request.institution()) || isBlank(request.holderName())
                || years == null || years < 0 || years > 100
                || months == null || months < 0 || months > 11 || years * 12 + months == 0
                || rate == null || !Double.isFinite(rate) || rate < 0 || rate > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter valid fixed deposit details");
        }
    }

    private void validateShares(InvestmentRequest request) {
        Double count = request.sharesCount();
        if (isBlank(request.name()) || isBlank(request.holderName())
                || count == null || !Double.isFinite(count) || count <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Share name, holder, and share count are required");
        }
    }

    private void validateLegacyValue(InvestmentRequest request) {
        if (isBlank(request.name()) || request.currentValue() == null
                || !Double.isFinite(request.currentValue()) || request.currentValue() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter valid investment details");
        }
    }

    private double calculateMaturityValue(InvestmentRequest request) {
        double quarters = (request.investmentPeriodYears() * 12.0
                + request.investmentPeriodMonths()) / 3.0;
        return roundCurrency(request.amountInvested()
                * Math.pow(1 + request.interestRate() / 400.0, quarters));
    }

    private double currentValue(InvestmentRequest request) {
        return request.currentValue() == null ? 0 : request.currentValue();
    }

    private InvestmentResponse toResponse(Investment investment) {
        GoldInvestmentDetails gold = investment.getGoldDetails();
        FixedDepositDetails fd = investment.getFixedDepositDetails();
        ShareInvestmentDetails shares = investment.getShareDetails();
        return new InvestmentResponse(
                investment.getId(),
                investment.getType(),
                investment.getName(),
                investment.getAmountInvested(),
                investment.getCurrentValue(),
                investment.getInvestmentDate(),
                fd == null ? null : fd.getMaturityDate(),
                investment.getStatus(),
                investment.getDescription(),
                gold == null ? null : gold.getWeightGrams(),
                gold == null ? null : gold.getPurity(),
                gold == null ? null : gold.getPurchaseRatePerGram(),
                fd != null ? fd.getHolderName() : shares == null ? null : shares.getHolderName(),
                fd == null ? null : fd.getInstitution(),
                fd == null ? null : fd.getAnnualInterestRate(),
                fd == null ? null : fd.getPeriodYears(),
                fd == null ? null : fd.getPeriodMonths(),
                fd == null ? null : fd.getCompoundingFrequency(),
                shares == null ? null : shares.getShareCount(),
                shares == null ? null : shares.getTickerSymbol(),
                fd != null && fd.getManualMaturityValue() != null);
    }

    private Investment findInvestment(Long id, User user) {
        return investmentRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private double getPersistedGoldRate(User user) {
        double rate = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND))
                .getGoldRatePerGram();
        if (!Double.isFinite(rate) || rate <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Set a valid gold rate per gram first");
        }
        return rate;
    }

    private void clearDetailsExcept(Investment investment, String type) {
        if (!"Gold".equals(type)) investment.setGoldDetails(null);
        if (!"Fixed Deposit".equals(type)) investment.setFixedDepositDetails(null);
        if (!"Shares".equals(type)) investment.setShareDetails(null);
    }

    private boolean hasLegacyDetails(Investment investment) {
        return switch (investment.getType()) {
            case "Gold" -> investment.getGoldDetails() == null;
            case "Fixed Deposit" -> investment.getFixedDepositDetails() == null;
            case "Shares" -> investment.getShareDetails() == null;
            default -> true;
        };
    }

    private boolean isSupportedLegacyType(String type) {
        return !List.of("Gold", "Fixed Deposit", "Shares").contains(type);
    }

    private String blankToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private double roundCurrency(double amount) {
        if (!Double.isFinite(amount) || !Double.isFinite(amount * 100.0)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Calculated value is outside the supported range");
        }
        return Math.round(amount * 100.0) / 100.0;
    }
}
