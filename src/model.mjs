export function emptyState(name = 'Personal') {
  return {
    profiles: [{ id: crypto.randomUUID(), name: name.trim() || 'Personal', income: 0 }],
    bills: [],
    debts: [],
    payments: [],
    expenses: [],
    tasks: [],
    shoppingItems: [],
  };
}
export const monthKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
// Fictional local-demo fixtures. Registered accounts always use emptyState().
export function seed() {
  return {
    profiles: [
      { id: 'alex', name: 'Alex', income: 8000 },
      { id: 'sam', name: 'Sam', income: 5500 },
    ],
    bills: [
      {
        id: 'b0',
        name: 'Apartment rent',
        amount: 1200,
        day: 5,
        shared: true,
        category: 'Home',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b1',
        name: 'Garage',
        amount: 150,
        day: 5,
        shared: true,
        category: 'Home',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b2',
        name: 'Gas',
        amount: 100,
        day: 12,
        shared: true,
        category: 'Utilities',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b3',
        name: 'Electricity',
        amount: 200,
        day: 15,
        shared: true,
        category: 'Utilities',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b4',
        name: 'Internet',
        amount: 80,
        day: 10,
        shared: true,
        category: 'Utilities',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b5',
        name: 'Home insurance',
        amount: 60,
        day: 20,
        shared: true,
        category: 'Insurance',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
        partnerId: 'sam',
      },
      {
        id: 'b6',
        name: 'Phone',
        amount: 50,
        day: 18,
        shared: false,
        category: 'Utilities',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
      },
      {
        id: 'b7',
        name: 'Groceries & everyday life',
        amount: 1600,
        day: 25,
        shared: false,
        category: 'Living',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
      },
      {
        id: 'b8',
        name: 'Music subscription',
        amount: 25,
        day: 22,
        shared: false,
        category: 'Subscriptions',
        owner: 'alex',
        paid: {},
        frequency: 'Monthly',
        payer: 'alex',
      },
    ],
    debts: [
      {
        id: 'd1',
        name: 'Mortgage',
        lender: 'Example lender',
        balance: 180000,
        original: 200000,
        monthly: 1800,
        rate: 5.5,
        owner: 'alex',
        color: 'blue',
      },
      {
        id: 'd2',
        name: 'Personal loan',
        lender: 'Example lender',
        balance: 8000,
        original: 12000,
        monthly: 250,
        rate: 6,
        owner: 'alex',
        color: 'purple',
      },
      {
        id: 'd3',
        name: 'Study loan',
        lender: 'Example lender',
        balance: 2000,
        original: 3000,
        monthly: 100,
        rate: 0,
        owner: 'alex',
        color: 'orange',
      },
    ],
    payments: [],
    expenses: [],
    tasks: [
      { id: 't1', name: 'Review insurance', status: 'To do', category: 'Finance', owner: 'alex' },
      {
        id: 't2',
        name: 'Plan a home project',
        status: 'In progress',
        category: 'Home',
        owner: 'alex',
      },
      { id: 't3', name: 'Service the bicycle', status: 'Done', category: 'Life', owner: 'alex' },
      { id: 't4', name: 'Organise storage', status: 'To do', category: 'Home', owner: 'alex' },
    ],
  };
}
export function totals(state, profile, month) {
  const bills = state.bills
    .map((b) => billForMonth(state, b, month))
    .filter((b) => visibleBill(state, b, profile));
  const living = roundMoney(
    bills.reduce(
      (sum, b) => sum + billShare(state, b, profile) / (b.frequency === 'Yearly' ? 12 : 1),
      0,
    ),
  );
  const essentialBills = roundMoney(
    bills
      .filter((b) => b.essential !== false)
      .reduce(
        (sum, b) => sum + billShare(state, b, profile) / (b.frequency === 'Yearly' ? 12 : 1),
        0,
      ),
  );
  const debts = state.debts.filter((d) => d.owner === profile);
  const debt = roundMoney(debts.reduce((sum, d) => sum + (d.balance > 0 ? d.monthly : 0), 0));
  const income = incomeForMonth(
    state.profiles.find((p) => p.id === profile),
    month,
  );
  const expenses = roundMoney(
    state.expenses
      .filter((e) => e.owner === profile && e.month === month)
      .reduce((sum, e) => sum + e.amount, 0),
  );
  return {
    income,
    living,
    essentialBills,
    minimum: roundMoney(essentialBills + debt),
    debt,
    expenses,
    remaining: roundMoney(income - living - debt - expenses),
    balance: roundMoney(debts.reduce((sum, d) => sum + d.balance, 0)),
    original: roundMoney(debts.reduce((sum, d) => sum + d.original, 0)),
  };
}
export function repay(state, id, amount, date = new Date().toISOString()) {
  const d = state.debts.find((d) => d.id === id);
  if (!d || !Number.isFinite(amount) || amount <= 0 || amount > d.balance)
    throw Error('Enter a payment between 0 and the remaining balance.');
  d.balance = Math.round((d.balance - amount) * 100) / 100;
  state.payments.push({
    id: crypto.randomUUID(),
    debtId: id,
    debtName: d.name,
    amount,
    date,
    owner: d.owner,
  });
  return state;
}

export const roundMoney = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export function billParticipants(state, bill) {
  return bill.shared
    ? [bill.owner, bill.partnerId || state.profiles.find((p) => p.id !== bill.owner)?.id].filter(
        Boolean,
      )
    : [bill.owner];
}
export const visibleBill = (state, bill, profile) =>
  billParticipants(state, bill).includes(profile);
export function billShare(state, bill, profile) {
  if (!visibleBill(state, bill, profile)) return 0;
  if (!bill.shared) return bill.amount;
  const cents = Math.round(bill.amount * 100);
  return (bill.owner === profile ? Math.ceil(cents / 2) : Math.floor(cents / 2)) / 100;
}
export function billPayer(bill, month, state) {
  const payer = bill.payers?.[month] || bill.payer || bill.owner;
  const participants = state
    ? billParticipants(state, bill)
    : bill.shared
      ? [bill.owner, bill.partnerId || payer]
      : [bill.owner];
  return participants.includes(payer) ? payer : bill.owner;
}
export function setBillPayer(state, id, month, payer) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill || !billParticipants(state, billForMonth(state, bill, month)).includes(payer))
    throw Error('Choose one of this bill’s participants.');
  bill.payers = { ...bill.payers, [month]: payer };
  if (bill.settlements?.[month]) bill.settlements[month].payer = payer;
}
export function setBillSharing(state, ids, profile, shared, partnerId, month) {
  if (!state.profiles.some((p) => p.id === profile)) throw Error('Profile not found.');
  if (shared && (!state.profiles.some((p) => p.id === partnerId) || partnerId === profile))
    throw Error('Choose a different partner profile.');
  for (const id of new Set(ids)) {
    const bill = state.bills.find((b) => b.id === id);
    if (!bill || !visibleBill(state, month ? billForMonth(state, bill, month) : bill, profile))
      throw Error('This bill is unavailable to this profile.');
    const terms = month ? billForMonth(state, bill, month) : bill;
    if (terms.shared === shared) continue;
    freezePaidBill(state, bill);
    const next = {
      ...terms,
      shared,
      owner: profile,
      partnerId: shared ? partnerId : undefined,
      payer: profile,
    };
    if (month) editBillForMonth(state, id, next, month);
    else {
      bill.shared = shared;
      bill.owner = profile;
      if (shared) bill.partnerId = partnerId;
      else delete bill.partnerId;
      bill.payer = profile;
    }
  }
}
export function remainingRecurringPayments(state, profile, month) {
  const bills = roundMoney(
    state.bills
      .map((bill) => billForMonth(state, bill, month))
      .filter((bill) => !bill.paid?.[month] && billStatus(bill, month) !== 'Scheduled')
      .reduce((sum, bill) => sum + billShare(state, bill, profile), 0),
  );
  const instalments = roundMoney(
    state.debts
      .filter(
        (debt) => debt.owner === profile && debt.balance > 0 && !debt.paidInstalments?.[month],
      )
      .reduce((sum, debt) => sum + debt.monthly, 0),
  );
  return { bills, instalments, total: roundMoney(bills + instalments) };
}
export function billStatus(bill, month, today = new Date(), profile) {
  if (bill.paid?.[month]) return 'Paid';
  if (bill.frequency === 'Yearly' && bill.dueMonth && bill.dueMonth !== Number(month.slice(5)))
    return 'Scheduled';
  const due = billDueDate(bill, month, profile),
    now = `${monthKey(today)}-${String(today.getDate()).padStart(2, '0')}`;
  return due < now ? 'Overdue' : due === now ? 'Due today' : 'Upcoming';
}
export const statusClass = (status) =>
  ({
    Paid: 'paid',
    Overdue: 'overdue',
    'Due today': 'pending',
    Upcoming: 'upcoming',
    Scheduled: 'neutral',
    'To do': 'overdue',
    'In progress': 'progress-badge',
    Done: 'paid',
  })[status] || 'neutral';
export function sharePaid(bill, month, profile) {
  return bill.sharePayments?.[month]?.[profile] === true;
}
export function setSharePaid(state, id, month, profile, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || typeof paid !== 'boolean')
    throw Error('Invalid share payment.');
  const terms = billForMonth(state, bill, month);
  if (!terms.shared || !billParticipants(state, terms).includes(profile))
    throw Error('Choose a participant in this shared bill.');
  if (billStatus(terms, month) === 'Scheduled') throw Error('This bill is not due this month.');
  bill.sharePayments = {
    ...bill.sharePayments,
    [month]: { ...bill.sharePayments?.[month], [profile]: paid },
  };
}
function sharedBillBalance(state, bill, profile, month) {
  if (!bill.shared || !visibleBill(state, bill, profile) || !bill.paid?.[month]) return 0;
  const payer = billPayer(bill, month, state),
    partner = billParticipants(state, bill).find((id) => id !== payer);
  if (sharePaid(bill, month, partner)) return 0;
  return roundMoney(
    payer === profile
      ? -(bill.amount - billShare(state, bill, profile))
      : billShare(state, bill, profile),
  );
}
// Month-only calculation is retained for reports and historical regression checks.
export function sharedBalance(state, profile, month) {
  return roundMoney(
    state.bills.reduce(
      (sum, root) =>
        sum + sharedBillBalance(state, billForMonth(state, root, month), profile, month),
      0,
    ),
  );
}
export function sharedBalanceSummary(state, profile, month) {
  const entries = [];
  for (const root of state.bills) {
    for (const [period, paid] of Object.entries(root.paid || {})) {
      if (!paid || period > month) continue;
      const bill = billForMonth(state, root, period),
        amount = sharedBillBalance(state, bill, profile, period);
      if (!amount) continue;
      const payer = billPayer(bill, period, state),
        counterpart = billParticipants(state, bill).find((id) => id !== profile);
      entries.push({ billId: root.id, month: period, name: bill.name, amount, payer, counterpart });
    }
  }
  entries.sort((a, b) => a.month.localeCompare(b.month) || a.name.localeCompare(b.name));
  const sum = (list) =>
    list.reduce((cents, entry) => cents + Math.round(entry.amount * 100), 0) / 100;
  return {
    current: sum(entries.filter((entry) => entry.month === month)),
    carried: sum(entries.filter((entry) => entry.month < month)),
    total: sum(entries),
    entries,
  };
}

export function validState(state) {
  try {
    const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v),
      str = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 200,
      month = (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v),
      amount = validMoney,
      list = (k) =>
        Array.isArray(state[k]) &&
        state[k].length <= 10000 &&
        state[k].every(obj) &&
        new Set(state[k].map((x) => x.id)).size === state[k].length &&
        state[k].every((x) => str(x.id));
    if (
      !obj(state) ||
      !['profiles', 'bills', 'debts', 'tasks', 'payments', 'expenses'].every(list) ||
      (state.shoppingItems !== undefined && !list('shoppingItems')) ||
      !state.profiles.length ||
      state.profiles.length > 100
    )
      return false;
    const ids = new Set(state.profiles.map((p) => p.id)),
      owner = (x) => ids.has(x.owner),
      months = (v, check) =>
        obj(v) &&
        Object.keys(v).length <= 1200 &&
        Object.entries(v).every(([m, x]) => month(m) && check(x));
    const terms = (b) =>
      obj(b) &&
      str(b.name) &&
      owner(b) &&
      amount(b.amount) &&
      b.amount > 0 &&
      Number.isInteger(b.day) &&
      b.day >= 1 &&
      b.day <= 31 &&
      (b.essential === undefined || typeof b.essential === 'boolean') &&
      (b.dueDays === undefined ||
        (obj(b.dueDays) &&
          Object.entries(b.dueDays).every(
            ([id, day]) => ids.has(id) && Number.isInteger(day) && day >= 1 && day <= 31,
          ))) &&
      typeof b.shared === 'boolean' &&
      (!b.shared || state.profiles.length > 1) &&
      str(b.category) &&
      ['Monthly', 'Yearly'].includes(b.frequency) &&
      (!b.partnerId || (ids.has(b.partnerId) && b.partnerId !== b.owner)) &&
      (!b.payer || ids.has(b.payer)) &&
      (b.dueMonth === undefined ||
        (Number.isInteger(b.dueMonth) && b.dueMonth >= 1 && b.dueMonth <= 12));
    if (
      !state.profiles.every(
        (p) =>
          str(p.name) &&
          amount(p.income) &&
          (p.incomeChanges === undefined || months(p.incomeChanges, amount)) &&
          (p.tracker === undefined || validTracker(p.tracker)) &&
          (p.taskSharedWith === undefined || validTaskRecipients(state, p.taskSharedWith, p.id)),
      )
    )
      return false;
    if (
      !state.bills.every(
        (b) =>
          terms(b) &&
          obj(b.paid) &&
          Object.keys(b.paid).length <= 1200 &&
          Object.entries(b.paid).every(([k, v]) => month(k) && typeof v === 'boolean') &&
          (!b.payers || months(b.payers, (v) => ids.has(v))) &&
          (b.sharePayments === undefined ||
            months(
              b.sharePayments,
              (payments) =>
                obj(payments) &&
                Object.entries(payments).every(
                  ([id, paid]) => ids.has(id) && typeof paid === 'boolean',
                ),
            )) &&
          (b.hiddenViews === undefined ||
            (obj(b.hiddenViews) &&
              Object.entries(b.hiddenViews).every(
                ([id, views]) =>
                  ids.has(id) &&
                  obj(views) &&
                  Object.entries(views).every(
                    ([key, value]) =>
                      ['recurring', 'shared'].includes(key) && typeof value === 'boolean',
                  ),
              ))) &&
          (b.versions === undefined || months(b.versions, terms)) &&
          (b.settlements === undefined || months(b.settlements, terms)),
      )
    )
      return false;
    if (
      !state.debts.every(
        (d) =>
          str(d.name) &&
          str(d.lender) &&
          owner(d) &&
          amount(d.balance) &&
          amount(d.original) &&
          d.original > 0 &&
          d.original >= d.balance &&
          amount(d.monthly) &&
          (d.paidInstalments === undefined ||
            months(d.paidInstalments, (value) => amount(value) && value > 0)) &&
          Number.isFinite(d.rate) &&
          d.rate >= 0 &&
          d.rate <= 100,
      )
    )
      return false;
    if (
      !(state.shoppingItems || []).every(
        (item) =>
          str(item.name) &&
          owner(item) &&
          typeof item.purchased === 'boolean' &&
          (item.sharedWith === undefined ||
            validTaskRecipients(state, item.sharedWith, item.owner)),
      )
    )
      return false;
    if (
      !state.tasks.every(
        (t) =>
          str(t.name) &&
          str(t.category) &&
          owner(t) &&
          (t.dueDate === undefined || t.dueDate === '' || validTaskDate(t.dueDate)) &&
          (t.priority === undefined ||
            (Number.isInteger(t.priority) && t.priority >= 1 && t.priority <= 4)) &&
          (t.sharedWith === undefined || validTaskRecipients(state, t.sharedWith, t.owner)) &&
          ['To do', 'In progress', 'Done'].includes(t.status),
      )
    )
      return false;
    if (
      !state.expenses.every(
        (e) =>
          str(e.name) &&
          str(e.category) &&
          owner(e) &&
          amount(e.amount) &&
          e.amount > 0 &&
          month(e.month),
      )
    )
      return false;
    if (
      !state.payments.every(
        (p) =>
          owner(p) &&
          (p.debtName === undefined || str(p.debtName)) &&
          str(p.debtId) &&
          amount(p.amount) &&
          p.amount > 0 &&
          typeof p.date === 'string' &&
          Number.isFinite(Date.parse(p.date)),
      )
    )
      return false;
    return true;
  } catch {
    return false;
  }
}

// Corrections apply only the principal difference, so later repayments remain intact.
export function updateRepayment(state, id, amount, date) {
  const p = state.payments.find((p) => p.id === id);
  if (
    !p ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 1e12 ||
    roundMoney(amount) !== amount ||
    !Number.isFinite(Date.parse(date))
  )
    throw Error('Enter a valid principal amount and date.');
  const d = state.debts.find((d) => d.id === p.debtId && d.owner === p.owner);
  if (d) {
    const balance = roundMoney(d.balance + p.amount - amount);
    if (balance < 0 || balance > d.original)
      throw Error(
        'This correction would put the debt outside its starting balance. Review the debt balance first.',
      );
    d.balance = balance;
  }
  p.amount = amount;
  p.date = date;
}
export function deleteRepayment(state, id) {
  const p = state.payments.find((p) => p.id === id);
  if (!p) throw Error('Repayment not found.');
  const d = state.debts.find((d) => d.id === p.debtId && d.owner === p.owner);
  if (d) {
    const balance = roundMoney(d.balance + p.amount);
    if (balance > d.original)
      throw Error(
        'Restoring this principal would exceed the starting debt. Review the debt balance first.',
      );
    d.balance = balance;
  }
  state.payments = state.payments.filter((p) => p.id !== id);
}
export function deleteProfile(state, id, target) {
  if (state.profiles.length < 2)
    throw Error('Keep at least one profile. You can rename it and set its income to zero.');
  if (
    id === target ||
    !state.profiles.some((p) => p.id === id) ||
    !state.profiles.some((p) => p.id === target)
  )
    throw Error('Choose a remaining profile for these records.');
  for (const root of state.bills) {
    freezePaidBill(state, root);
    for (const b of [
      root,
      ...Object.values(root.versions || {}),
      ...Object.values(root.settlements || {}),
    ]) {
      const participants = billParticipants(state, b),
        partner = participants[1];
      if (b.owner === id) b.owner = target;
      if (b.shared) {
        const nextPartner = partner === id ? target : partner;
        if (nextPartner === b.owner) {
          b.shared = false;
          delete b.partnerId;
        } else b.partnerId = nextPartner;
      } else delete b.partnerId;
      if (b.dueDays) {
        if (b.dueDays[id] !== undefined && b.dueDays[target] === undefined)
          b.dueDays[target] = b.dueDays[id];
        delete b.dueDays[id];
      }
      if (b.hiddenViews) delete b.hiddenViews[id];
      if (b.payer === id) b.payer = target;
      if (b.payers)
        for (const m of Object.keys(b.payers)) if (b.payers[m] === id) b.payers[m] = target;
    }
  }
  for (const bill of state.bills) {
    for (const payments of Object.values(bill.sharePayments || {})) {
      if (payments[id] !== undefined && payments[target] === undefined)
        payments[target] = payments[id];
      delete payments[id];
    }
  }
  for (const key of ['debts', 'payments', 'expenses', 'tasks'])
    for (const r of state[key]) if (r.owner === id) r.owner = target;
  for (const task of [...state.tasks, ...(state.shoppingItems || [])]) {
    if (task.owner === id) task.owner = target;
    if (task.sharedWith)
      task.sharedWith = task.sharedWith.filter((p) => p !== id && p !== task.owner);
  }
  for (const p of state.profiles)
    if (p.taskSharedWith)
      p.taskSharedWith = p.taskSharedWith.filter(
        (recipient) => recipient !== id && recipient !== p.id,
      );
  state.profiles = state.profiles.filter((p) => p.id !== id);
}
export const trackerDefaults = {
  step: 5000,
  columns: 20,
  labels: 'number',
  paid: '#59a675',
  remaining: '#8e5353',
  current: '#a78bfa',
};
export function validTracker(v) {
  return (
    !!v &&
    typeof v === 'object' &&
    Number.isInteger(v.step) &&
    v.step >= 1 &&
    v.step <= 1e12 &&
    Number.isInteger(v.columns) &&
    v.columns >= 5 &&
    v.columns <= 40 &&
    ['number', 'amount', 'none'].includes(v.labels) &&
    (v.remainingOverride === undefined ||
      v.remainingOverride === null ||
      validMoney(v.remainingOverride)) &&
    ['paid', 'remaining', 'current'].every((k) => /^#[0-9a-f]{6}$/i.test(v[k]))
  );
}
export function trackerSettings(value) {
  return validTracker(value) ? value : { ...trackerDefaults };
}

// Use integer cents so the coloured portions always add up to the displayed balance.
export function debtTrackerProgress(original, balance, preferences) {
  const settings = trackerSettings(preferences),
    manual = settings.remainingOverride !== undefined && settings.remainingOverride !== null,
    remainingCents = Math.max(0, Math.round((manual ? settings.remainingOverride : balance) * 100)),
    totalCents = Math.max(remainingCents, Math.round(original * 100)),
    paidCents = totalCents - remainingCents,
    step = Math.max(1, settings.step, Math.ceil(totalCents / 100 / 1000)),
    stepCents = step * 100;
  const bricks = Array.from({ length: Math.ceil(totalCents / stepCents) }, (_, i) => {
    const start = i * stepCents,
      size = Math.min(stepCents, totalCents - start),
      paid = Math.max(0, Math.min(size, paidCents - start));
    return {
      amount: (start + size) / 100,
      size: size / 100,
      paid: paid / 100,
      remaining: (size - paid) / 100,
      fill: (paid / size) * 100,
      width: (size / stepCents) * 100,
      done: paid === size,
      next: paid < size && paidCents >= start,
    };
  });
  return {
    manual,
    step,
    total: totalCents / 100,
    remaining: remainingCents / 100,
    paid: paidCents / 100,
    bricks,
  };
}

// List membership is independent of financial ownership and the 50/50 split.
export function billInView(state, bill, profile, view) {
  return (
    visibleBill(state, bill, profile) &&
    (view === 'recurring' || (view === 'shared' && bill.shared)) &&
    !bill.hiddenViews?.[profile]?.[view]
  );
}
export function setBillView(state, ids, profile, view, shown, month) {
  if (!['recurring', 'shared'].includes(view) || typeof shown !== 'boolean')
    throw Error('Choose a valid bill view.');
  const bills = [...new Set(ids)].map((id) => state.bills.find((b) => b.id === id));
  if (
    bills.some(
      (b) =>
        !b ||
        !visibleBill(state, month ? billForMonth(state, b, month) : b, profile) ||
        (view === 'shared' && !(month ? billForMonth(state, b, month) : b).shared),
    )
  )
    throw Error('This bill is unavailable to this profile and view.');
  for (const b of bills) {
    b.hiddenViews = {
      ...b.hiddenViews,
      [profile]: { ...b.hiddenViews?.[profile], [view]: !shown },
    };
  }
}
export function importBillsToView(state, ids, profile, view, partner, month) {
  if (!['recurring', 'shared'].includes(view)) throw Error('Choose a valid bill view.');
  const bills = [...new Set(ids)].map((id) => state.bills.find((b) => b.id === id));
  if (
    bills.some((b) => !b || !visibleBill(state, month ? billForMonth(state, b, month) : b, profile))
  )
    throw Error('This bill is unavailable to this profile.');
  if (view === 'shared') {
    const personal = bills
      .filter((b) => !(month ? billForMonth(state, b, month) : b).shared)
      .map((b) => b.id);
    if (personal.length) setBillSharing(state, personal, profile, true, partner, month);
  }
  setBillView(state, ids, profile, view, true, month);
}

export const validMoney = (n) =>
  Number.isFinite(n) && n >= 0 && n <= 1e12 && Math.abs(n * 100 - Math.round(n * 100)) < 0.00001;
export function incomeForMonth(profile, month) {
  if (!profile) return 0;
  const key = Object.keys(profile.incomeChanges || {})
    .filter((m) => m <= month)
    .sort()
    .at(-1);
  return key ? profile.incomeChanges[key] : profile.income;
}
export function setMonthlyIncome(profile, month, value) {
  if (!validMoney(value) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw Error('Enter income with no more than two decimal places.');
  profile.incomeChanges = { ...profile.incomeChanges, [month]: value };
}
const termKeys = [
  'name',
  'amount',
  'essential',
  'day',
  'dueDays',
  'shared',
  'category',
  'frequency',
  'owner',
  'partnerId',
  'dueMonth',
  'payer',
];
function billTerms(state, b, month) {
  return Object.fromEntries(
    termKeys
      .filter((k) => b[k] !== undefined || (k === 'partnerId' && b.shared))
      .map((k) => [k, k === 'partnerId' && b.shared ? billParticipants(state, b)[1] : b[k]]),
  );
}
function effectiveBillTerms(b, month) {
  const key = Object.keys(b.versions || {})
    .filter((m) => m <= month)
    .sort()
    .at(-1);
  return key ? b.versions[key] : b;
}
export function billForMonth(state, b, month) {
  const snapshot = b.paid?.[month] && b.settlements?.[month];
  return {
    ...b,
    ...Object.fromEntries(termKeys.map((k) => [k, undefined])),
    ...billTerms(state, snapshot || effectiveBillTerms(b, month), month),
  };
}
export function freezePaidBill(state, b) {
  for (const m of Object.keys(b.paid || {})) {
    if (!b.paid[m] || b.settlements?.[m]) continue;
    const current = billForMonth(state, b, m);
    b.settlements = {
      ...b.settlements,
      [m]: { ...billTerms(state, current, m), payer: billPayer(current, m, state) },
    };
  }
}
export function preservePaidHistory(previous, next) {
  for (const old of previous.bills) {
    const b = next.bills.find((b) => b.id === old.id);
    if (!b) continue;
    const snapshot = structuredClone(old);
    freezePaidBill(previous, snapshot);
    for (const [m, terms] of Object.entries(snapshot.settlements || {}))
      if (!b.settlements?.[m]) b.settlements = { ...b.settlements, [m]: terms };
  }
  for (const b of next.bills) freezePaidBill(next, b);
  return next;
}
export function editBillForMonth(state, id, data, month) {
  const b = state.bills.find((b) => b.id === id);
  if (!b) throw Error('Bill not found.');
  freezePaidBill(state, b);
  const terms = billTerms(state, { ...data, owner: data.owner || b.owner }, month);
  b.versions = { ...b.versions, [month]: terms };
  if (b.paid[month])
    b.settlements = {
      ...b.settlements,
      [month]: { ...terms, payer: billPayer({ ...b, ...terms }, month, state) },
    };
}
export function setBillEssential(state, id, month, essential) {
  const bill = state.bills.find((item) => item.id === id);
  if (!bill) throw Error('Bill not found.');
  freezePaidBill(state, bill);
  const terms = billTerms(state, effectiveBillTerms(bill, month), month);
  bill.versions = { ...bill.versions, [month]: { ...terms, essential } };
  if (bill.paid[month]) bill.settlements[month].essential = essential;
}
export function setBillPaid(state, id, month, paid, profile) {
  const b = state.bills.find((b) => b.id === id);
  if (!b) throw Error('Bill not found.');
  if (paid && !b.paid[month] && profile) {
    const terms = billForMonth(state, b, month);
    setBillPayer(state, id, month, billPayer(terms, month, state, profile));
  }
  if (!paid && b.settlements?.[month]) {
    b.versions = { ...b.versions, [month]: b.settlements[month] };
    delete b.settlements[month];
  }
  b.paid[month] = paid;
  if (paid) freezePaidBill(state, b);
}
export function billDueDay(bill, profile) {
  return bill.dueDays && Object.hasOwn(bill.dueDays, profile) ? bill.dueDays[profile] : bill.day;
}
export function billDueDate(bill, month, profile) {
  const [y, m] = month.split('-').map(Number),
    last = new Date(y, m, 0).getDate();
  return `${month}-${String(Math.min(billDueDay(bill, profile), last)).padStart(2, '0')}`;
}

export function visibleTask(task, profile) {
  return task.owner === profile || !!task.sharedWith?.includes(profile);
}
export function shareTasks(state, owner, profiles) {
  if (
    !state.profiles.some((p) => p.id === owner) ||
    !Array.isArray(profiles) ||
    profiles.some((id) => id === owner || !state.profiles.some((p) => p.id === id))
  )
    throw Error('Choose valid profiles to share tasks.');
  const participants = [...new Set([owner, ...profiles])];
  for (const p of state.profiles)
    if (participants.includes(p.id)) p.taskSharedWith = participants.filter((id) => id !== p.id);
  for (const task of state.tasks)
    if (task.owner === owner) task.sharedWith = [...new Set(profiles)];
}

function validTaskRecipients(state, recipients, owner) {
  return (
    Array.isArray(recipients) &&
    recipients.length < state.profiles.length &&
    new Set(recipients).size === recipients.length &&
    recipients.every((id) => id !== owner && state.profiles.some((p) => p.id === id))
  );
}

export const taskPriorities = [
  { value: 1, label: 'Urgent' },
  { value: 2, label: 'High' },
  { value: 3, label: 'Normal' },
  { value: 4, label: 'Low' },
];
export const taskPriority = (task) =>
  Number.isInteger(task.priority) && task.priority >= 1 && task.priority <= 4 ? task.priority : 3;
export function filterTasks(
  tasks,
  {
    search = '',
    priority = 'All',
    visibility = 'All',
    sort = 'Priority',
    due = 'All',
    today = taskDateKey(),
  } = {},
) {
  const query = search.trim().toLocaleLowerCase();
  const end = new Date(today + 'T12:00:00Z');
  end.setUTCDate(end.getUTCDate() + 7);
  const nextWeek = end.toISOString().slice(0, 10);
  return tasks
    .filter(
      (task) =>
        (!query || `${task.name} ${task.category}`.toLocaleLowerCase().includes(query)) &&
        (priority === 'All' || taskPriority(task) === Number(priority)) &&
        (visibility === 'All' ||
          (visibility === 'Shared' ? !!task.sharedWith?.length : !task.sharedWith?.length)) &&
        (due === 'All' ||
          (due === 'Next 7 days'
            ? task.status !== 'Done' && task.dueDate >= today && task.dueDate < nextWeek
            : taskDueStatus(task, today) === due)),
    )
    .sort((a, b) =>
      sort === 'Due date'
        ? (a.dueDate && b.dueDate
            ? a.dueDate.localeCompare(b.dueDate)
            : a.dueDate
              ? -1
              : b.dueDate
                ? 1
                : 0) || taskPriority(a) - taskPriority(b)
        : sort === 'Name'
          ? a.name.localeCompare(b.name)
          : sort === 'Priority'
            ? taskPriority(a) - taskPriority(b)
            : 0,
    );
}

export function moveTask(state, id, status, profile) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task || !visibleTask(task, profile)) throw Error('Task is not visible in this profile.');
  if (!['To do', 'In progress', 'Done'].includes(status))
    throw Error('Choose a valid task status.');
  if (task.status === status) return false;
  task.status = status;
  return true;
}

export function validTaskDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value) ||
    value.startsWith('0000-')
  )
    return false;
  const date = new Date(value + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function taskDateKey(date = new Date()) {
  return `${monthKey(date)}-${String(date.getDate()).padStart(2, '0')}`;
}
export function taskDueStatus(task, today = taskDateKey()) {
  if (!task.dueDate) return 'No due date';
  if (task.status === 'Done') return 'Completed';
  return task.dueDate < today ? 'Overdue' : task.dueDate === today ? 'Due today' : 'Upcoming';
}
