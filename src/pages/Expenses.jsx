import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import NoCompanyBanner from '@/components/ui/NoCompanyBanner';
import { useOutletContext } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/apiClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MoreVertical, Pencil, Trash2, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import TableSkeleton from '@/components/ui/TableSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { format } from '@/i18n/dates';
import { formatCurrency, CURRENCIES } from '@/lib/currency';

const CATEGORIES = ['marketing', 'salaries', 'software', 'operations', 'equipment', 'taxes', 'travel', 'legal', 'misc'];

export default function Expenses() {
  const { t: tr } = useTranslation();
  const { activeCompany, companies } = useOutletContext();
  const companyId = activeCompany?.id;
  const currency = activeCompany?.currency || 'USD';

  if (!companyId) return <NoCompanyBanner hasNoCompanies={!companies?.length} />;
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ title: '', amount: 0, currency, category: 'misc', date: new Date().toISOString().split('T')[0], notes: '', status: 'pending' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses', companyId],
    queryFn: () => companyId ? api.entities.Expense.filter({ company_id: companyId }, '-created_date') : api.entities.Expense.list('-created_date'),
    initialData: [],
  });

  const logActivity = (action, details) =>
    api.entities.Activity.create({ company_id: companyId, action, entity_type: 'expense', details });

  const createMutation = useMutation({
    mutationFn: (data) => api.entities.Expense.create({ ...data, company_id: companyId }),
    onSuccess: (exp) => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      logActivity(`New expense added: ${exp.title}`, `Amount: ${formatCurrency(exp.amount, exp.currency || currency)}`);
      toast.success(tr('notices.expenseAdded', { title: exp.title, amount: formatCurrency(exp.amount, exp.currency || currency) }));
      closeDialog();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.entities.Expense.update(id, data),
    onSuccess: (exp) => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      logActivity(`Expense updated: ${exp.title}`, `Status: ${exp.status}`);
      toast.success(tr('notices.expenseUpdated'));
      closeDialog();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.entities.Expense.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      logActivity('Expense deleted', '');
      toast.success(tr('expenses.expenseDeleted'));
    },
  });

  const closeDialog = () => { setDialogOpen(false); setEditing(null); setForm({ title: '', amount: 0, currency, category: 'misc', date: new Date().toISOString().split('T')[0], notes: '', status: 'pending' }); };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({ title: exp.title, amount: exp.amount, currency: exp.currency || currency, category: exp.category, date: exp.date || '', notes: exp.notes || '', status: exp.status });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) updateMutation.mutate({ id: editing.id, data: form });
    else createMutation.mutate(form);
  };

  const filtered = filter === 'all' ? expenses : expenses.filter(e => e.category === filter);
  const total = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  const statusIcon = { pending: Clock, approved: CheckCircle, rejected: XCircle };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{tr('common.expenses')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{tr('expenses.total')} {formatCurrency(total, currency)}</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} disabled={!companyId} className="gap-2"><Plus className="w-4 h-4" /> {tr('expenses.addExpense')}</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>{tr('common.all')}</Button>
        {CATEGORIES.map(c => (
          <Button key={c} variant={filter === c ? 'default' : 'outline'} size="sm" onClick={() => setFilter(c)} className="capitalize">{optionLabel(tr, c)}</Button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-start text-xs font-semibold text-muted-foreground px-5 py-3">{tr('expenses.expense')}</th>
                  <th className="text-start text-xs font-semibold text-muted-foreground px-5 py-3">{tr('common.category')}</th>
                  <th className="text-start text-xs font-semibold text-muted-foreground px-5 py-3">{tr('common.date')}</th>
                  <th className="text-start text-xs font-semibold text-muted-foreground px-5 py-3">{tr('common.amount')}</th>
                  <th className="text-start text-xs font-semibold text-muted-foreground px-5 py-3">{tr('common.status')}</th>
                  <th className="text-end text-xs font-semibold text-muted-foreground px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filtered.map((exp, i) => {
                    const SIcon = statusIcon[exp.status] || Clock;
                    return (
                      <motion.tr key={exp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-medium">{exp.title}</p>
                          {exp.notes && <p className="text-xs text-muted-foreground truncate max-w-xs">{exp.notes}</p>}
                        </td>
                        <td className="px-5 py-3.5"><Badge variant="secondary" className="capitalize text-xs">{optionLabel(tr, exp.category)}</Badge></td>
                        <td className="px-5 py-3.5 text-sm text-muted-foreground">{exp.date ? format(new Date(exp.date), 'MMM d, yyyy') : '—'}</td>
                        <td className="px-5 py-3.5 text-sm font-semibold">{formatCurrency(exp.amount || 0, exp.currency || currency)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <SIcon className={`w-3.5 h-3.5 ${exp.status === 'approved' ? 'text-primary' : exp.status === 'rejected' ? 'text-chart-5' : 'text-muted-foreground'}`} />
                            <span className="text-xs capitalize">{optionLabel(tr, exp.status)}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(exp)}><Pencil className="w-4 h-4 me-2" />{tr('common.edit')}</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateMutation.mutate({ id: exp.id, data: { status: 'approved' } })}><CheckCircle className="w-4 h-4 me-2" />{tr('expenses.approve')}</DropdownMenuItem>
                              <DropdownMenuItem className="text-chart-5" onClick={() => setDeleteTarget(exp)}><Trash2 className="w-4 h-4 me-2" />{tr('common.delete')}</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm">{tr('expenses.noExpensesFound')}</div>
            )}
          </>
        )}
      </div>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.title}
        itemType="Expense"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => { deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null); }}
      />

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? tr('expenses.editExpense') : tr('expenses.addExpense')}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>{tr('common.title')}</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder={tr('expenses.expenseTitle')} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>{tr('common.amount')}</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} /></div>
              <div><Label>{tr('common.currency')}</Label>
                <Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>{tr('common.date')}</Label><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
            </div>
            <div><Label>{tr('common.category')}</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{optionLabel(tr, c)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>{tr('common.notes')}</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder={tr('common.additionalNotes')} rows={3} /></div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} className="gap-2">
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? tr('common.update') : tr('common.add')} {tr('expenses.expense')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}