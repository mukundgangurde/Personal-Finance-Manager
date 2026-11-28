package com.projects.controller;

import com.projects.dto.GoldRateRequest;
import com.projects.dto.InvestmentRequest;
import com.projects.dto.InvestmentResponse;
import com.projects.service.InvestmentService;
import com.projects.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/investments")
public class InvestmentController {

    private final InvestmentService investmentService;

    public InvestmentController(InvestmentService investmentService) {
        this.investmentService = investmentService;
    }

    @PostMapping
    public InvestmentResponse addInvestment(
            @RequestBody InvestmentRequest investment,
            @AuthenticationPrincipal User user) {
        return investmentService.addInvestment(investment, user);
    }

    @GetMapping("/gold-rate")
    public Map<String, Double> getGoldRate(@AuthenticationPrincipal User user) {
        return investmentService.getGoldRate(user);
    }

    @PutMapping("/gold-rate")
    public Map<String, Double> updateGoldRate(
            @RequestBody GoldRateRequest request,
            @AuthenticationPrincipal User user) {
        return investmentService.updateGoldRate(request, user);
    }


    @GetMapping
    public List<InvestmentResponse> getAllInvestment(@AuthenticationPrincipal User user) {
        return investmentService.getAllInvestment(user);
    }

    @GetMapping("/{id}")
    public InvestmentResponse getInvestmentById(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return investmentService.getInvestmentById(id, user);
    }

    @PutMapping("/{id}")
    public InvestmentResponse updateInvestment(
            @PathVariable Long id,
            @RequestBody InvestmentRequest investment,
            @AuthenticationPrincipal User user) {

        return investmentService.updateInvestment(id, investment, user);
    }

    @DeleteMapping("/{id}")
    public void deleteInvestment(@PathVariable Long id, @AuthenticationPrincipal User user) {
        investmentService.deleteInvestment(id, user);
    }
}
