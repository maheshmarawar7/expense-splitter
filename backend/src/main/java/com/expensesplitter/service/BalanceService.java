package com.expensesplitter.service;

import com.expensesplitter.entity.Expense;
import com.expensesplitter.entity.ExpenseSplit;
import com.expensesplitter.entity.GroupMember;
import com.expensesplitter.entity.User;
import com.expensesplitter.repository.ExpenseRepository;
import com.expensesplitter.repository.ExpenseSplitRepository;
import com.expensesplitter.repository.GroupMemberRepository;
import com.expensesplitter.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

/**
 * BalanceService - calculates who owes money to whom and generates settlement suggestions.
 *
 * Example: Rahul pays ₹1200, Amit pays ₹600, Mahesh pays ₹0. Total = ₹1800.
 * Equal share = ₹600 per person.
 * Balances: Rahul +₹600, Amit ₹0, Mahesh -₹600.
 * Settlement: Mahesh pays Rahul ₹600.
 */
@Service
@Transactional(readOnly = true)
public class BalanceService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;

    public BalanceService(ExpenseRepository expenseRepository,
                          ExpenseSplitRepository expenseSplitRepository,
                          UserRepository userRepository,
                          GroupMemberRepository groupMemberRepository) {
        this.expenseRepository = expenseRepository;
        this.expenseSplitRepository = expenseSplitRepository;
        this.userRepository = userRepository;
        this.groupMemberRepository = groupMemberRepository;
    }

    /**
     * Get balance summary for a user in a specific group.
     * Returns: total paid by user, total owed by user, net balance.
     *
     * Positive net balance = others owe this user
     * Negative net balance = this user owes others
     */
    public BalanceSummary getUserBalanceInGroup(Long userId, Long groupId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        // Total amount this user has paid (expenses they paid for in this group)
        List<Expense> expensesPaid = expenseRepository.findByPaidBy(userId);
        BigDecimal totalPaid = expensesPaid.stream()
                .filter(e -> e.getGroupId().equals(groupId))
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Total amount this user owes (their expense splits in this group)
        List<ExpenseSplit> splits = expenseSplitRepository.findByUserIdAndGroupId(userId, groupId);
        BigDecimal totalOwed = splits.stream()
                .map(ExpenseSplit::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Net balance = total paid - total owed
        BigDecimal netBalance = totalPaid.subtract(totalOwed);

        return new BalanceSummary(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                groupId,
                totalPaid,
                totalOwed,
                netBalance
        );
    }

    /**
     * Get settlement suggestions for a group.
     * Uses a greedy algorithm to minimize the number of transactions.
     */
    public List<SettlementSuggestion> getSettlementSuggestions(Long groupId) {
        // Get all members of the group
        List<GroupMember> members = groupMemberRepository.findByGroupId(groupId);

        // Calculate net balance for each member
        Map<Long, BigDecimal> netBalances = new HashMap<>();
        Map<Long, String> userNames = new HashMap<>();

        for (GroupMember member : members) {
            Long userId = member.getUserId();
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

            BalanceSummary summary = getUserBalanceInGroup(userId, groupId);
            netBalances.put(userId, summary.netBalance());
            userNames.put(userId, user.getFullName() != null ? user.getFullName() : user.getUsername());
        }

        // Separate creditors (positive balance) and debtors (negative balance)
        List<PersonBalance> creditors = new ArrayList<>();
        List<PersonBalance> debtors = new ArrayList<>();

        for (Map.Entry<Long, BigDecimal> entry : netBalances.entrySet()) {
            Long userId = entry.getKey();
            BigDecimal balance = entry.getValue();
            String name = userNames.get(userId);

            PersonBalance pb = new PersonBalance(userId, name, balance.abs());

            if (balance.compareTo(BigDecimal.ZERO) > 0) {
                creditors.add(pb); // This person should receive money
            } else if (balance.compareTo(BigDecimal.ZERO) < 0) {
                debtors.add(pb); // This person should pay money
            }
        }

        // Sort by amount (largest first) for greedy matching
        creditors.sort((a, b) -> b.getAmount().compareTo(a.getAmount()));
        debtors.sort((a, b) -> b.getAmount().compareTo(a.getAmount()));

        // Greedy algorithm: match debtors to creditors
        List<SettlementSuggestion> suggestions = new ArrayList<>();
        int ci = 0, di = 0;

        while (ci < creditors.size() && di < debtors.size()) {
            PersonBalance creditor = creditors.get(ci);
            PersonBalance debtor = debtors.get(di);

            BigDecimal settlementAmount = creditor.getAmount().min(debtor.getAmount());

            if (settlementAmount.compareTo(BigDecimal.ZERO) > 0) {
                suggestions.add(new SettlementSuggestion(
                        debtor.getUserId(),
                        debtor.getName(),
                        creditor.getUserId(),
                        creditor.getName(),
                        settlementAmount
                ));
            }

            // Update remaining balances
            creditor.setAmount(creditor.getAmount().subtract(settlementAmount));
            debtor.setAmount(debtor.getAmount().subtract(settlementAmount));

            if (creditor.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
                ci++;
            }
            if (debtor.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
                di++;
            }
        }

        return suggestions;
    }

    /**
     * Get total group expenses.
     */
    public BigDecimal getTotalGroupExpenses(Long groupId) {
        return expenseRepository.getTotalExpensesForGroup(groupId);
    }
}

/**
 * DTO: Balance summary for a user in a group.
 */
record BalanceSummary(Long userId, String username, String fullName,
                      Long groupId, BigDecimal totalPaid, BigDecimal totalOwed, BigDecimal netBalance) {}

/**
 * Helper: person with a balance amount (used internally for settlement algorithm).
 */
class PersonBalance {
    private final Long userId;
    private final String name;
    private BigDecimal amount;

    public PersonBalance(Long userId, String name, BigDecimal amount) {
        this.userId = userId;
        this.name = name;
        this.amount = amount;
    }

    public Long getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}

/**
 * DTO: Settlement suggestion - who pays whom and how much.
 */
public record SettlementSuggestion(Long fromUserId, String fromName,
                                   Long toUserId, String toName,
                                   BigDecimal amount) {}
