package com.projects.service;

import com.projects.entity.Income;
import com.projects.repository.IncomeRepository;
import com.projects.entity.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.time.LocalDate;

@Service
public class IncomeService {

    private final IncomeRepository incomeRepository;

    public IncomeService(IncomeRepository incomeRepository) {
        this.incomeRepository = incomeRepository;
    }

    public Income addIncome(Income income, User user) {
        validateIncomeDate(income == null ? null : income.getDate());
        income.setId(null);
        income.setUser(user);
        return incomeRepository.save(income);
    }

    public List<Income> getAllIncome(User user) {
        return incomeRepository.findAllByUserId(user.getId());
    }

    public Income getIncomeById(Long id, User user) {
        return incomeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Income updateIncome(Long id, Income updatedIncome, User user) {
        validateIncomeDate(updatedIncome == null ? null : updatedIncome.getDate());
        Income existingIncome = getIncomeById(id, user);

        existingIncome.setAmount(updatedIncome.getAmount());
        existingIncome.setSource(updatedIncome.getSource());
        existingIncome.setDate(updatedIncome.getDate());
        existingIncome.setDescription(updatedIncome.getDescription());

        return incomeRepository.save(existingIncome);
    }

    @Transactional
    public void deleteIncome(Long id, User user) {
        Income income = getIncomeById(id, user);
        incomeRepository.delete(income);
    }

    private void validateIncomeDate(LocalDate date) {
        if (date == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Income date is required");
        }
        if (date.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Income date cannot be in the future");
        }
    }
}