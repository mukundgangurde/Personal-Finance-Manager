package com.projects.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

@Component
public class InvestmentDetailsMigration implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;
    private final DataSource dataSource;

    public InvestmentDetailsMigration(JdbcTemplate jdbcTemplate, DataSource dataSource) {
        this.jdbcTemplate = jdbcTemplate;
        this.dataSource = dataSource;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws SQLException {
        Set<String> columns = getInvestmentColumns();
        migrateGoldDetails(columns);
        migrateFixedDepositDetails(columns);
        migrateShareDetails(columns);
    }

    private void migrateGoldDetails(Set<String> columns) {
        if (!columns.containsAll(Set.of("gold_weight_grams", "amount_invested"))) return;
        jdbcTemplate.update("""
                INSERT INTO gold_details (investment_id, weight_grams, purity, purchase_rate_per_gram)
                SELECT i.id, i.gold_weight_grams, NULL, i.amount_invested / i.gold_weight_grams
                FROM investments i
                WHERE i.type = 'Gold'
                  AND i.gold_weight_grams > 0
                  AND NOT EXISTS (
                    SELECT 1 FROM gold_details d WHERE d.investment_id = i.id
                  )
                """);
    }

    private void migrateFixedDepositDetails(Set<String> columns) {
        Set<String> required = Set.of(
                "institution", "holder_name", "interest_rate",
                "investment_period_years", "investment_period_months", "maturity_date");
        if (!columns.containsAll(required)) return;
        String manualValue = columns.contains("maturity_value_manually_edited")
                ? "CASE WHEN i.maturity_value_manually_edited THEN i.current_value ELSE NULL END"
                : "NULL";
        jdbcTemplate.update("""
                INSERT INTO fd_details (
                    investment_id, institution, holder_name, annual_interest_rate,
                    period_years, period_months, compounding_frequency,
                    maturity_date, manual_maturity_value
                )
                SELECT i.id, i.institution, i.holder_name, i.interest_rate,
                       i.investment_period_years, i.investment_period_months,
                       'QUARTERLY', i.maturity_date, %s
                FROM investments i
                WHERE i.type = 'Fixed Deposit'
                  AND i.institution IS NOT NULL
                  AND i.holder_name IS NOT NULL
                  AND i.interest_rate IS NOT NULL
                  AND i.investment_period_years IS NOT NULL
                  AND i.investment_period_months IS NOT NULL
                  AND i.maturity_date IS NOT NULL
                  AND NOT EXISTS (
                    SELECT 1 FROM fd_details d WHERE d.investment_id = i.id
                  )
                """.formatted(manualValue));
    }

    private void migrateShareDetails(Set<String> columns) {
        if (!columns.containsAll(Set.of("holder_name", "shares_count"))) return;
        jdbcTemplate.update("""
                INSERT INTO share_details (investment_id, holder_name, share_count, ticker_symbol)
                SELECT i.id, i.holder_name, i.shares_count, NULL
                FROM investments i
                WHERE i.type = 'Shares'
                  AND i.holder_name IS NOT NULL
                  AND i.shares_count > 0
                  AND NOT EXISTS (
                    SELECT 1 FROM share_details d WHERE d.investment_id = i.id
                  )
                """);
    }

    private Set<String> getInvestmentColumns() throws SQLException {
        Set<String> columns = new HashSet<>();
        try (var connection = dataSource.getConnection();
             var results = connection.getMetaData().getColumns(
                     connection.getCatalog(), null, "investments", null)) {
            while (results.next()) {
                columns.add(results.getString("COLUMN_NAME").toLowerCase(Locale.ROOT));
            }
        }
        return columns;
    }
}
