package com.projects;

import com.projects.repository.ExpenseRepository;
import com.projects.repository.IncomeRepository;
import com.projects.repository.InvestmentRepository;
import com.projects.repository.UserRepository;
import com.projects.entity.Investment;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.annotation.Rollback;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthenticationIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private InvestmentRepository investmentRepository;

    @Test
    void financeRoutesRequireAnAuthenticatedSession() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void registrationRequiresACsrfToken() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"email":"csrf@example.test","password":"correct horse battery staple"}
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    @Rollback
    void registrationLoginAndFinanceDataAreScopedToTheAccount() throws Exception {
        AccountSession firstAccount = registerAndLogin("first@example.test");
        AccountSession secondAccount = registerAndLogin("second@example.test");

        mockMvc.perform(post("/api/expenses")
                        .session(firstAccount.session())
                        .cookie(firstAccount.csrfCookie())
                        .header("X-XSRF-TOKEN", firstAccount.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "amount": 125.5,
                                  "category": "Food",
                                  "date": "%s",
                                  "description": "Test expense",
                                  "paymentMethod": "Card"
                                }
                                """.formatted(LocalDate.now().toString())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists());

        Long firstUserId = userRepository.findByEmail("first@example.test")
                .orElseThrow()
                .getId();
        Long expenseId = expenseRepository.findAllByUserId(firstUserId).get(0).getId();

        mockMvc.perform(get("/api/expenses").session(firstAccount.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/api/expenses").session(secondAccount.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/expenses/{id}", expenseId).session(secondAccount.session()))
                .andExpect(status().isNotFound());

        assertNotEquals(firstAccount.session().getId(), secondAccount.session().getId());
        assertTrue(userRepository.existsByEmail("first@example.test"));
        assertTrue(userRepository.existsByEmail("second@example.test"));
    }

    @Test
    void incomeAndExpenseRecordsCanBeDeletedByTheirOwner() throws Exception {
        AccountSession account = registerAndLogin("delete-finance@example.test");

        mockMvc.perform(post("/api/income")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"amount": 500, "source": "Salary", "date": "%s"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/expenses")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"amount": 125, "category": "Food", "date": "%s",
                                 "paymentMethod": "Card"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk());

        Long userId = userRepository.findByEmail("delete-finance@example.test")
                .orElseThrow()
                .getId();
        Long incomeId = incomeRepository.findAllByUserId(userId).get(0).getId();
        Long expenseId = expenseRepository.findAllByUserId(userId).get(0).getId();

        mockMvc.perform(delete("/api/income/{id}", incomeId)
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken()))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/expenses/{id}", expenseId)
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken()))
                .andExpect(status().isOk());

        org.junit.jupiter.api.Assertions.assertTrue(incomeRepository.findAllByUserId(userId).isEmpty());
        org.junit.jupiter.api.Assertions.assertTrue(expenseRepository.findAllByUserId(userId).isEmpty());
    }

    @Test
    void futureExpenseDatesAreRejectedOnCreateAndUpdate() throws Exception {
        AccountSession account = registerAndLogin("expense-date@example.test");
        String validExpense = """
                {
                  "amount": 125.5,
                  "category": "Food",
                  "date": "%s",
                  "description": "Test expense",
                  "paymentMethod": "Card"
                }
                """.formatted(LocalDate.now().toString());

        mockMvc.perform(post("/api/expenses")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content(validExpense))
                .andExpect(status().isOk());

        Long userId = userRepository.findByEmail("expense-date@example.test")
                .orElseThrow()
                .getId();
        Long expenseId = expenseRepository.findAllByUserId(userId).get(0).getId();
        String futureExpense = """
                {
                  "amount": 125.5,
                  "category": "Food",
                  "date": "%s",
                  "description": "Future expense",
                  "paymentMethod": "Card"
                }
                """.formatted(LocalDate.now().plusDays(1).toString());

        mockMvc.perform(post("/api/expenses")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content(futureExpense))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/expenses/{id}", expenseId)
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content(futureExpense))
                .andExpect(status().isBadRequest());

        org.junit.jupiter.api.Assertions.assertEquals(
                LocalDate.now(),
                expenseRepository.findByIdAndUserId(expenseId, userId).orElseThrow().getDate());
    }

    @Test
    void bulkExpenseCreateRejectsTheWholeBatchWhenOneDateIsInTheFuture() throws Exception {
        AccountSession account = registerAndLogin("bulk-expense-date@example.test");
        String requestBody = """
                [
                  {"amount": 10, "category": "Food", "date": "%s", "paymentMethod": "Cash"},
                  {"amount": 20, "category": "Travel", "date": "%s", "paymentMethod": "UPI"}
                ]
                """.formatted(LocalDate.now(), LocalDate.now().plusDays(1));

        mockMvc.perform(post("/api/expenses/bulk")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());

        Long userId = userRepository.findByEmail("bulk-expense-date@example.test")
                .orElseThrow()
                .getId();
        org.junit.jupiter.api.Assertions.assertTrue(expenseRepository.findAllByUserId(userId).isEmpty());
    }

    @Test
    void futureIncomeAndInvestmentDatesAreRejected() throws Exception {
        AccountSession account = registerAndLogin("future-finance-date@example.test");
        String futureDate = LocalDate.now().plusDays(1).toString();

        mockMvc.perform(post("/api/income")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"amount": 100, "source": "Salary", "date": "%s"}
                                """.formatted(futureDate)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/investments")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Gold", "name": "Gold", "amountInvested": 100,
                                 "goldWeightGrams": 1, "investmentDate": "%s"}
                                """.formatted(futureDate)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/investments")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Mutual Fund", "name": "Legacy type",
                                 "amountInvested": 100, "investmentDate": "%s"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isBadRequest());
    }

    @Test
    void goldRateAndFixedDepositValuesAreCalculatedAndStored() throws Exception {
        AccountSession account = registerAndLogin("investment-calculation@example.test");

        mockMvc.perform(put("/api/investments/gold-rate")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("{\"ratePerGram\": 6000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ratePerGram").value(6000));

        mockMvc.perform(post("/api/investments")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Gold", "name": "Gold chain", "amountInvested": 1000,
                                 "goldWeightGrams": 2, "investmentDate": "%s"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentValue").value(12000));

        mockMvc.perform(post("/api/investments")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Fixed Deposit", "institution": "Test Bank",
                                 "holderName": "Test User", "amountInvested": 1000,
                                 "interestRate": 8, "investmentPeriodYears": 1,
                                 "investmentPeriodMonths": 0, "investmentDate": "%s",
                                 "maturityValueManuallyEdited": false}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentValue").value(1082.43))
                .andExpect(jsonPath("$.maturityDate").value(LocalDate.now().plusYears(1).toString()));

        Long userId = userRepository.findByEmail("investment-calculation@example.test")
                .orElseThrow()
                .getId();
        Long fixedDepositId = investmentRepository.findAllByUserId(userId).stream()
                .filter(investment -> "Fixed Deposit".equals(investment.getType()))
                .findFirst()
                .orElseThrow()
                .getId();
        mockMvc.perform(put("/api/investments/{id}", fixedDepositId)
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Fixed Deposit", "institution": "Test Bank",
                                 "holderName": "Test User", "amountInvested": 1000,
                                 "interestRate": 8, "investmentPeriodYears": 1,
                                 "investmentPeriodMonths": 0, "investmentDate": "%s",
                                 "currentValue": 1200, "maturityValueManuallyEdited": true}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentValue").value(1200));

        mockMvc.perform(post("/api/investments")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {"type": "Shares", "name": "Example Corp",
                                 "holderName": "Test User", "amountInvested": 500,
                                 "currentValue": 500, "sharesCount": 10,
                                 "investmentDate": "%s"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sharesCount").value(10));

        mockMvc.perform(put("/api/investments/gold-rate")
                        .session(account.session())
                        .cookie(account.csrfCookie())
                        .header("X-XSRF-TOKEN", account.csrfToken())
                        .contentType(APPLICATION_JSON)
                        .content("{\"ratePerGram\": 7000}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/investments").session(account.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
        Investment fixedDeposit = investmentRepository.findAllByUserId(userId).stream()
                .filter(investment -> "Fixed Deposit".equals(investment.getType()))
                .findFirst()
                .orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(
                "Test Bank", fixedDeposit.getFixedDepositDetails().getInstitution());
        org.junit.jupiter.api.Assertions.assertEquals(
                1200.0, fixedDeposit.getFixedDepositDetails().getManualMaturityValue());
        Investment shares = investmentRepository.findAllByUserId(userId).stream()
                .filter(investment -> "Shares".equals(investment.getType()))
                .findFirst()
                .orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(10.0, shares.getShareDetails().getShareCount());
        org.junit.jupiter.api.Assertions.assertEquals(
                14000.0,
                investmentRepository.findAllByUserId(userId).stream()
                        .filter(investment -> "Gold".equals(investment.getType()))
                        .findFirst()
                        .orElseThrow()
                        .getCurrentValue());
        org.junit.jupiter.api.Assertions.assertEquals(
                2.0,
                investmentRepository.findAllByUserId(userId).stream()
                        .filter(investment -> "Gold".equals(investment.getType()))
                        .findFirst()
                        .orElseThrow()
                        .getGoldDetails()
                        .getWeightGrams());
    }

    private AccountSession registerAndLogin(String email) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();

        Cookie csrfCookie = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(csrfCookie);
        assertNotNull(csrfCookie.getValue());

        String csrfToken = csrfCookie.getValue();
        String requestBody = """
                {"email":"%s","password":"correct horse battery staple"}
                """.formatted(email);

        mockMvc.perform(post("/api/auth/register")
                        .cookie(csrfCookie)
                        .header("X-XSRF-TOKEN", csrfToken)
                        .contentType(APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .cookie(csrfCookie)
                        .header("X-XSRF-TOKEN", csrfToken)
                        .contentType(APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);
        return new AccountSession(session, csrfCookie, csrfToken);
    }

    private record AccountSession(MockHttpSession session, Cookie csrfCookie, String csrfToken) {
    }
}
