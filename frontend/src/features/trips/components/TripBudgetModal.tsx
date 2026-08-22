import React, { useState, useEffect } from 'react';
import {
  XIcon,
  PlusIcon,
  TrashIcon,
  PencilSimpleIcon,
  WarningCircleIcon,
  CheckCircleIcon,
  ChartPieSliceIcon,
  ReceiptIcon,
  BedIcon,
  CarIcon,
  ForkKnifeIcon,
  TicketIcon,
  ShoppingBagIcon,
  StarIcon,
} from '@phosphor-icons/react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import { TripDetail, BudgetSummary, Expense, ExpenseCategory } from '@/types/models';
import { CreateExpenseRequest } from '@/types/api';
import expensesService from '@/services/expensesService';
import { tripService } from '@/services/tripService';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface TripBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: TripDetail;
  budgetSummary: BudgetSummary | null;
  onUpdated: () => void;
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.TRANSPORT]: '#3B82F6',
  [ExpenseCategory.STAY]: '#8B5CF6',
  [ExpenseCategory.FOOD]: '#F59E0B',
  [ExpenseCategory.ACTIVITY]: '#10B981',
  [ExpenseCategory.OTHER]: '#6B7280',
};

const getExpenseIcon = (category: ExpenseCategory) => {
  switch (category) {
    case ExpenseCategory.STAY:
      return <BedIcon weight="duotone" size={18} />;
    case ExpenseCategory.TRANSPORT:
      return <CarIcon weight="duotone" size={18} />;
    case ExpenseCategory.FOOD:
      return <ForkKnifeIcon weight="duotone" size={18} />;
    case ExpenseCategory.ACTIVITY:
      return <TicketIcon weight="duotone" size={18} />;
    case ExpenseCategory.OTHER:
      return <ShoppingBagIcon weight="duotone" size={18} />;
    default:
      return <StarIcon weight="duotone" size={18} />;
  }
};

const formatCurrency = (currency?: string, amount: number = 0) => {
  const c = (currency || 'INR').toUpperCase();
  if (c === 'INR') return `₹${amount.toLocaleString()}`;
  if (c === 'USD') return `$${amount.toLocaleString()}`;
  if (c === 'EUR') return `€${amount.toLocaleString()}`;
  if (c === 'GBP') return `£${amount.toLocaleString()}`;
  if (c === 'JPY') return `¥${amount.toLocaleString()}`;
  return `${c} ${amount.toLocaleString()}`;
};

export const TripBudgetModal: React.FC<TripBudgetModalProps> = ({
  isOpen,
  onClose,
  trip,
  budgetSummary,
  onUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'expenses' | 'add'>('overview');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter states
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterStopId, setFilterStopId] = useState<string>('ALL');

  // Add / Edit Expense form state
  const [formCategory, setFormCategory] = useState<ExpenseCategory>(ExpenseCategory.TRANSPORT);
  const [formDescription, setFormDescription] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDate, setFormDate] = useState<Date | null>(new Date());
  const [formStopId, setFormStopId] = useState<string>('');
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit Total Trip Budget state
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState<string>('');
  const [currencyInput, setCurrencyInput] = useState<string>('INR');
  const [savingBudget, setSavingBudget] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchExpenses();
      resetForm();
      const currentVal = budgetSummary?.totalBudget ?? trip.totalBudget ?? 0;
      setBudgetInput(currentVal > 0 ? currentVal.toString() : '');
      setCurrencyInput(trip.currency || 'INR');
      setIsEditingBudget(false);
    }
  }, [isOpen, trip.id, budgetSummary?.totalBudget]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await expensesService.listExpenses(trip.id, { limit: 100 });
      setExpenses(res.data);
    } catch (err) {
      console.error('Failed to fetch expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingBudget(true);
      const newBudgetNum = parseFloat(budgetInput);
      await tripService.update(trip.id, {
        totalBudget: !isNaN(newBudgetNum) && newBudgetNum >= 0 ? newBudgetNum : 0,
        currency: currencyInput || 'INR',
      });
      trip.totalBudget = !isNaN(newBudgetNum) && newBudgetNum >= 0 ? newBudgetNum : 0;
      trip.currency = currencyInput || 'INR';
      setIsEditingBudget(false);
      onUpdated();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update budget limit');
    } finally {
      setSavingBudget(false);
    }
  };

  const resetForm = () => {
    setFormCategory(ExpenseCategory.TRANSPORT);
    setFormDescription('');
    setFormAmount('');
    setFormDate(trip.startDate ? new Date(trip.startDate) : new Date());
    setFormStopId('');
    setEditingExpenseId(null);
    setErrorMsg(null);
  };

  const handleEditClick = (expense: Expense) => {
    setEditingExpenseId(expense.id);
    setFormCategory(expense.category);
    setFormDescription(expense.description);
    setFormAmount(expense.amount.toString());
    setFormDate(expense.date ? new Date(expense.date) : null);
    setFormStopId(expense.stopId || '');
    setActiveTab('add');
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      await expensesService.deleteExpense(trip.id, expenseId);
      await fetchExpenses();
      onUpdated();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete expense');
    }
  };

  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const amountNum = parseFloat(formAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setErrorMsg('Please enter a valid amount greater than 0');
      return;
    }

    if (!formDescription.trim()) {
      setErrorMsg('Please enter a description');
      return;
    }

    const payload: CreateExpenseRequest = {
      category: formCategory,
      description: formDescription.trim(),
      amount: amountNum,
      currency: trip.currency || 'INR',
      date: formDate ? formDate.toISOString() : new Date().toISOString(),
      stopId: formStopId || undefined,
    };

    try {
      setSubmitting(true);
      if (editingExpenseId) {
        await expensesService.updateExpense(trip.id, editingExpenseId, payload);
      } else {
        await expensesService.createExpense(trip.id, payload);
      }
      await fetchExpenses();
      onUpdated();
      resetForm();
      setActiveTab('expenses');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save expense');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const stopsBudgetSum = trip.stops?.reduce((sum, s) => sum + ((s as any).budget || 0), 0) || 0;
  const totalBudget =
    budgetSummary?.totalBudget && budgetSummary.totalBudget > 0
      ? budgetSummary.totalBudget
      : trip.totalBudget && trip.totalBudget > 0
        ? trip.totalBudget
        : stopsBudgetSum;
  const totalCost = budgetSummary?.totalEstimatedCost ?? expenses.reduce((s, e) => s + e.amount, 0);
  const remaining = totalBudget - totalCost;
  const isOver = budgetSummary?.isOverBudget ?? (totalBudget > 0 && remaining < 0);
  const overAmount = budgetSummary?.overBudgetAmount ?? (isOver ? Math.abs(remaining) : 0);

  // Pie chart data
  const pieData = budgetSummary?.breakdown
    ? Object.entries(budgetSummary.breakdown)
      .filter(([_, value]) => value > 0)
      .map(([key, value]) => ({
        name: key,
        value: Number(value),
        color: CATEGORY_COLORS[key as ExpenseCategory] || '#6B7280',
      }))
    : [];

  // Bar chart daily spending data
  const barData = budgetSummary?.perDay?.map((d) => ({
    date: d.date.slice(5), // MM-DD
    Activities: d.activities,
    Expenses: d.expenses,
    Total: d.total,
  })) || [];

  // Filtered expenses list
  const filteredExpenses = expenses.filter((exp) => {
    if (filterCategory !== 'ALL' && exp.category !== filterCategory) return false;
    if (filterStopId !== 'ALL') {
      if (filterStopId === 'NONE' && exp.stopId) return false;
      if (filterStopId !== 'NONE' && exp.stopId !== filterStopId) return false;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-base-100 border border-base-300 rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-base-200 flex justify-between items-center bg-base-100/90 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <ChartPieSliceIcon weight="duotone" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-base-content">Trip Budget & Cost Breakdown</h2>
              <p className="text-xs text-base-content/60">{trip.title} · Currency: {trip.currency || 'INR'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-base-content/60 hover:text-base-content"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-6 border-b border-base-200 bg-base-200/20">
          {/* Total Budget Card with inline Edit */}
          <div className="bg-base-100 border border-base-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-base-content/50">
                Total Budget
              </span>
              <button
                type="button"
                onClick={() => setIsEditingBudget(!isEditingBudget)}
                className="btn btn-ghost btn-xs text-primary font-bold hover:underline"
              >
                {isEditingBudget ? 'Cancel' : 'Edit Budget'}
              </button>
            </div>

            {isEditingBudget ? (
              <form onSubmit={handleSaveBudget} className="flex flex-col gap-2 mt-2">
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="e.g. 50000"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    className="input input-bordered input-sm rounded-xl w-full font-bold"
                    autoFocus
                  />
                  <select
                    value={currencyInput}
                    onChange={(e) => setCurrencyInput(e.target.value)}
                    className="select select-bordered select-sm rounded-xl font-bold"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
                <Button type="submit" variant="primary" size="sm" isLoading={savingBudget}>
                  Save Limit
                </Button>
              </form>
            ) : (
              <span className="text-2xl font-extrabold text-base-content mt-1">
                {formatCurrency(trip.currency, totalBudget)}
              </span>
            )}
          </div>

          <div className="bg-base-100 border border-base-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-1">
              Total Estimated / Spent
            </span>
            <span className="text-2xl font-extrabold text-primary">
              {formatCurrency(trip.currency, totalCost)}
            </span>
          </div>

          <div className={`border rounded-2xl p-4 shadow-xs flex flex-col justify-between ${isOver ? 'bg-error/10 border-error/30 text-error' : 'bg-success/10 border-success/30 text-success'
            }`}>
            <span className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1 flex items-center gap-1">
              {isOver ? <WarningCircleIcon size={14} weight="fill" /> : <CheckCircleIcon size={14} weight="fill" />}
              {isOver ? 'Over Budget' : 'Remaining Balance'}
            </span>
            <span className="text-2xl font-extrabold">
              {isOver ? `-${formatCurrency(trip.currency, overAmount)}` : `+${formatCurrency(trip.currency, remaining)}`}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-base-200 flex gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${activeTab === 'overview'
                ? 'border-primary text-primary'
                : 'border-transparent text-base-content/60 hover:text-base-content'
              }`}
          >
            <ChartPieSliceIcon size={18} />
            Overview & Charts
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${activeTab === 'expenses'
                ? 'border-primary text-primary'
                : 'border-transparent text-base-content/60 hover:text-base-content'
              }`}
          >
            <ReceiptIcon size={18} />
            Expenses List ({expenses.length})
          </button>
          <button
            onClick={() => {
              resetForm();
              setActiveTab('add');
            }}
            className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${activeTab === 'add'
                ? 'border-primary text-primary'
                : 'border-transparent text-base-content/60 hover:text-base-content'
              }`}
          >
            <PlusIcon size={18} />
            {editingExpenseId ? 'Edit Expense' : 'Add Expense'}
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-8">
              {/* Category Breakdown & Pie Chart */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div>
                  <h3 className="text-base font-bold text-base-content mb-3">Category Breakdown</h3>
                  <div className="flex flex-col gap-2.5">
                    {Object.values(ExpenseCategory).map((cat) => {
                      const amount = budgetSummary?.breakdown?.[cat] || 0;
                      const percentage = totalCost > 0 ? Math.round((amount / totalCost) * 100) : 0;
                      return (
                        <div key={cat} className="flex items-center justify-between p-2.5 rounded-xl bg-base-200/40 border border-base-200">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                            />
                            <span className="font-semibold text-sm text-base-content">{cat}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-sm text-base-content">
                              {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{amount.toLocaleString()}
                            </span>
                            <span className="text-xs text-base-content/50 ml-2">({percentage}%)</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="h-64 flex flex-col items-center justify-center bg-base-200/20 rounded-2xl border border-base-200 p-2">
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          innerRadius={45}
                          paddingAngle={3}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          formatter={(val: any) => [`${trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}${Number(val).toLocaleString()}`, 'Cost']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center text-sm text-base-content/50 p-4">
                      No expense data yet. Add expenses or activities to view chart.
                    </div>
                  )}
                </div>
              </div>

              {/* Daily Spending Trend */}
              {barData.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-base-content mb-3">Daily Spending Timeline</h3>
                  <div className="h-60 bg-base-200/20 rounded-2xl border border-base-200 p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData}>
                        <XAxis dataKey="date" stroke="#888888" fontSize={12} />
                        <YAxis stroke="#888888" fontSize={12} />
                        <RechartsTooltip
                          formatter={(val: any) => [`${trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}${Number(val).toLocaleString()}`]}
                        />
                        <Bar dataKey="Activities" fill="#10B981" radius={[4, 4, 0, 0]} stackId="a" />
                        <Bar dataKey="Expenses" fill="#3B82F6" radius={[4, 4, 0, 0]} stackId="a" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'expenses' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <select
                    className="select select-sm select-bordered rounded-xl"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="ALL">All Categories</option>
                    {Object.values(ExpenseCategory).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>

                  <select
                    className="select select-sm select-bordered rounded-xl max-w-[200px]"
                    value={filterStopId}
                    onChange={(e) => setFilterStopId(e.target.value)}
                  >
                    <option value="ALL">All Destinations / Stops</option>
                    <option value="NONE">General / Unassigned</option>
                    {trip.stops?.map((stop) => (
                      <option key={stop.id} value={stop.id}>
                        {stop.place?.name || `Stop ${stop.sortOrder + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<PlusIcon size={16} />}
                  onClick={() => {
                    resetForm();
                    setActiveTab('add');
                  }}
                >
                  Add Expense
                </Button>
              </div>

              {/* Expenses List */}
              {loading ? (
                <div className="py-12 text-center text-sm text-base-content/60">Loading expenses...</div>
              ) : filteredExpenses.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-base-300 rounded-2xl flex flex-col items-center">
                  <ReceiptIcon size={40} className="text-base-content/30 mb-2" />
                  <p className="font-bold text-base-content">No expenses found</p>
                  <p className="text-xs text-base-content/60 mt-1">Track your travel costs by adding receipts and items.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {filteredExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 rounded-2xl bg-base-100 border border-base-200 shadow-xs flex items-center justify-between hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                          style={{ backgroundColor: CATEGORY_COLORS[exp.category] }}
                        >
                          {getExpenseIcon(exp.category)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-base-content">{exp.description}</h4>
                            <Badge variant="neutral" className="text-[10px] uppercase font-bold py-0.5">
                              {exp.category}
                            </Badge>
                          </div>
                          <p className="text-xs text-base-content/50 mt-0.5">
                            {exp.date ? exp.date.split('T')[0] : 'No date'}
                            {exp.stop?.place?.name && ` · ${exp.stop.place.name}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-extrabold text-base text-base-content">
                          {formatCurrency(trip.currency, exp.amount)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditClick(exp)}
                            className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-primary"
                            title="Edit"
                          >
                            <PencilSimpleIcon size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-error"
                            title="Delete"
                          >
                            <TrashIcon size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleSubmitExpense} className="max-w-xl mx-auto flex flex-col gap-4 py-2">
              {errorMsg && (
                <div className="alert alert-error text-xs rounded-xl shadow-xs py-2">
                  <WarningCircleIcon size={18} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="label text-xs font-bold uppercase text-base-content/60">Category</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {Object.values(ExpenseCategory).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormCategory(cat)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${formCategory === cat
                          ? 'border-primary bg-primary/10 text-primary shadow-xs'
                          : 'border-base-300 bg-base-100 hover:border-base-content/30 text-base-content/70'
                        }`}
                    >
                      {getExpenseIcon(cat)}
                      <span>{cat}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label text-xs font-bold uppercase text-base-content/60">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Train ticket from Paris to Rome"
                  className="input input-bordered w-full rounded-xl"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-bold uppercase text-base-content/60">
                    Amount ({trip.currency || 'INR'})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="input input-bordered w-full rounded-xl font-bold"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label text-xs font-bold uppercase text-base-content/60">Date</label>
                  <DatePicker
                    selected={formDate}
                    onChange={(date: Date | null) => setFormDate(date)}
                    placeholderText="Select date"
                    className="input input-bordered w-full rounded-xl"
                    dateFormat="MMM d, yyyy"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label text-xs font-bold uppercase text-base-content/60">
                  Associated Stop / City (Optional)
                </label>
                <select
                  className="select select-bordered w-full rounded-xl"
                  value={formStopId}
                  onChange={(e) => setFormStopId(e.target.value)}
                >
                  <option value="">General Trip Expense (No specific stop)</option>
                  {trip.stops?.map((stop) => (
                    <option key={stop.id} value={stop.id}>
                      {stop.place?.name || `Stop ${stop.sortOrder + 1}`} ({stop.arrivalDate.split('T')[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    resetForm();
                    setActiveTab('expenses');
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={submitting}>
                  {editingExpenseId ? 'Update Expense' : 'Save Expense'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripBudgetModal;
