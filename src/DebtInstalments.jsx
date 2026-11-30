import React from 'react';
import { Check } from 'lucide-react';

const money = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

export default function DebtInstalments({ debts, month, busy, mutate, edit }) {
  const scheduled = debts.filter(
    (debt) => debt.paidInstalments?.[month] || (debt.balance > 0 && debt.monthly > 0),
  );
  if (!scheduled.length) return null;

  return (
    <section className="panel debt-instalments">
      <h3>Monthly debt instalments</h3>
      <p>Mark monthly instalments paid here. Record principal repayments in Debts &amp; goals.</p>
      <ul>
        {scheduled.map((debt) => {
          const paidAmount = debt.paidInstalments?.[month];
          const paid = paidAmount !== undefined;
          return (
            <li key={debt.id}>
              <button
                className="text-btn"
                onClick={() => edit(debt)}
                aria-label={`Edit debt: ${debt.name}`}
              >
                {debt.name}
              </button>
              <strong>{money.format(paidAmount ?? debt.monthly)}</strong>
              <button
                className={`status ${paid ? 'paid' : 'neutral'}`}
                disabled={busy}
                aria-label={`${debt.name} instalment paid`}
                aria-pressed={paid}
                onClick={() =>
                  mutate(
                    (state) => {
                      const record = state.debts.find((item) => item.id === debt.id);
                      if (!record) throw Error('Debt not found.');
                      if (paid) delete record.paidInstalments[month];
                      else (record.paidInstalments ??= {})[month] = record.monthly;
                    },
                    paid ? 'Instalment marked unpaid.' : 'Instalment marked paid.',
                  )
                }
              >
                {paid && <Check size={14} />}
                {paid ? 'Paid' : 'Mark paid'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
