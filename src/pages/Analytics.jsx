import { displayLocale } from '@/i18n/dates';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/apiClient';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, TrendingUp, Percent, ArrowUpRight } from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '@/lib/currency';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CustomTooltip = ({ active, payload, label, currency }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs font-semibold mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs" style={{ color: entry.color }}>{entry.name}: {formatCurrency(entry.value, currency)}</p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const { t: tr } = useTranslation();
  const { activeCompany, currentUser } = useOutletContext();
  const companyId = activeCompany?.id;
  const currency = activeCompany?.currency || 'USD';
  const hasScope = !!companyId || !!currentUser?.email;

  const { data: investors = [] } = useQuery({
    queryKey: ['investors-analytics', companyId, currentUser?.email],
    queryFn: () => companyId ? api.entities.Investor.filter({ company_id: companyId }) : api.entities.Investor.filter({ user_email: currentUser.email }),
    enabled: hasScope,
    initialData: [],
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices-analytics', companyId, currentUser?.email],
    queryFn: () => companyId ? api.entities.Invoice.filter({ company_id: companyId }) : api.entities.Invoice.filter({ user_email: currentUser.email }),
    enabled: hasScope,
    initialData: [],
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses-analytics', companyId, currentUser?.email],
    queryFn: () => companyId ? api.entities.Expense.filter({ company_id: companyId }) : api.entities.Expense.filter({ user_email: currentUser.email }),
    enabled: hasScope,
    initialData: [],
  });

  const totalInvested = investors.reduce((s, i) => s + (i.total_invested || 0), 0);
  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.total_amount || i.amount || 0), 0);
  const roi = totalInvested > 0 ? ((totalRevenue - totalInvested) / totalInvested * 100).toFixed(1) : 0;

  const monthlyData = MONTHS.map((month, idx) => {
    const revenue = invoices
      .filter(i => i.status === 'paid' && i.due_date && new Date(i.due_date).getMonth() === idx)
      .reduce((s, i) => s + (i.total_amount || i.amount || 0), 0);
    const exp = expenses
      .filter(e => e.date && new Date(e.date).getMonth() === idx)
      .reduce((s, e) => s + (e.amount || 0), 0);
    return { month: new Date(2024, idx, 1).toLocaleString(displayLocale(), { month: "short" }), revenue, expenses: exp, profit: revenue - exp };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{tr('analytics.analytics')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{tr('analytics.financialInsightsAndInvestorPerformance')}</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-6">
        {[
          { label: tr('common.totalRevenue'), value: formatCurrency(totalRevenue, currency), icon: DollarSign, change: null },
          { label: tr('common.totalInvested'), value: formatCurrency(totalInvested, currency), icon: ArrowUpRight, change: null },
          { label: tr('analytics.rOI'), value: `${roi}%`, icon: TrendingUp, change: null },
          { label: tr('analytics.avgEquity'), value: `${investors.length > 0 ? (investors.reduce((s, i) => s + (i.equity_percentage || 0), 0) / investors.length).toFixed(1) : 0}%`, icon: Percent },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold mt-3 tracking-tight tabular-nums [overflow-wrap:anywhere]">{stat.value}</p>
            {stat.change && <p className="text-xs text-primary mt-1">{stat.change} {tr('analytics.vsLastQuarter')}</p>}
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-semibold text-sm mb-4">{tr('analytics.monthlyPL')}</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted-ink)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted-ink)' }} axisLine={false} tickLine={false} tickFormatter={v => formatCompactCurrency(v, currency)} />
                <Tooltip content={<CustomTooltip currency={currency} />} />
                <Bar dataKey="revenue" name={tr('dashboard.revenue')} fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name={tr('company.expenses')} fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-semibold text-sm mb-4">{tr('analytics.profitTrend')}</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted-ink)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted-ink)' }} axisLine={false} tickLine={false} tickFormatter={v => formatCompactCurrency(v, currency)} />
                <Tooltip content={<CustomTooltip currency={currency} />} />
                <Line type="monotone" dataKey="profit" name={tr('dashboard.netProfit')} stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Investor Performance */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="font-semibold text-sm mb-4">{tr('analytics.investorPerformance')}</h3>
        {investors.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">{tr('analytics.addInvestorsToSeePerformanceData')}</p>
        ) : (
          <div className="space-y-4">
            {investors.map(inv => {
              const profit = totalRevenue * (inv.equity_percentage / 100);
              return (
                <div key={inv.id} className="flex items-center gap-4 p-3 rounded-lg border border-border">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {inv.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{inv.name}</p>
                    <p className="text-xs text-muted-foreground">{inv.equity_percentage}{tr('analytics.equity')}</p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-semibold">{formatCurrency(profit, currency)}</p>
                    <p className="text-xs text-muted-foreground">{tr('analytics.profitShare')}</p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-semibold">{formatCurrency(inv.total_invested || 0, currency)}</p>
                    <p className="text-xs text-muted-foreground">{tr('common.invested')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}