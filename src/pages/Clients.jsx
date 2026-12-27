import { displayLocale } from '@/i18n/dates';
import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CalendarDays, CheckCircle2, DollarSign, Mail, MapPin, MessageCircle, Pencil, Phone, Plus, Search, Sparkles, Trash2, UserRound } from 'lucide-react';
import { api } from '@/api/apiClient';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/currency';

const CLIENT_STATUSES = ['New', 'Contacted', 'Viewing', 'Negotiating', 'Closed', 'Lost'];
const STATUS_STYLES = {
  New: 'bg-muted text-foreground',
  Contacted: 'bg-muted text-primary',
  Viewing: 'bg-muted text-primary',
  Negotiating: 'status-warning',
  Closed: 'bg-primary text-primary-foreground',
  Lost: 'bg-danger/10 text-chart-5',
};
const emptyForm = { name: '', email: '', phone: '', budget: '', address: '', status: 'New', closed_date: '' };
const clientId = (client) => client.id || client._id;

function ClientCard({ client, currency, onEdit, onDelete }) {
  const { t: tr } = useTranslation();
  const initials = client.name?.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'CL';
  const phone = String(client.phone || '').trim();
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  // WhatsApp accepts international digits only. Expand Saudi local mobile numbers.
  const whatsapp = /^05\d{8}$/.test(digits) ? '966' + digits.slice(1) : digits;

  return (
    <article className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-hero text-sm font-semibold text-gold">{initials}</div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold tracking-tight" title={client.name}>{client.name}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{tr('clients.clientRecord')}</p>
        </div>
      </div>
      <div className="my-5 space-y-3 text-sm text-muted-foreground">
        {client.email && <p className="flex items-center gap-2"><Mail size={16} className="shrink-0" /><span className="truncate" dir="ltr" title={client.email}>{client.email}</span></p>}
        {client.phone && <p className="flex items-center gap-2"><Phone size={16} className="shrink-0" /><bdi className="truncate" dir="ltr">{client.phone}</bdi></p>}
        {client.address && <p className="flex items-center gap-2"><MapPin size={16} className="shrink-0" /><span className="truncate" title={client.address}>{client.address}</span></p>}
      </div>
      <div className="border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">{tr('clients.budget')}</p>
        <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]">{formatCurrency(client.budget || 0, currency)}</p>
        {client.closed_date && <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays size={14} />{tr('clients.closed')} {new Date(client.closed_date).toLocaleDateString(displayLocale())}</p>}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1">
        {digits && (
          <Button asChild variant="outline" size="icon" className="h-11 w-11">
            <a href={'tel:' + phone.replace(/[^+0-9]/g, '')} aria-label={tr('clients.call') + ' ' + client.name} title={tr('clients.call')}><Phone /></a>
          </Button>
        )}
        {/^[1-9]\d{7,14}$/.test(whatsapp) && (
          <Button asChild variant="outline" size="icon" className="h-11 w-11">
            <a href={'https://wa.me/' + whatsapp} target="_blank" rel="noopener noreferrer" aria-label={tr('clients.whatsApp') + ' ' + client.name} title={tr('clients.whatsApp')}><MessageCircle /></a>
          </Button>
        )}
        <Button className="ms-auto" variant="ghost" size="icon" onClick={() => onEdit(client)} title={tr('clients.editClient')}><Pencil /></Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(client)} title={tr('clients.deleteClient')}><Trash2 className="text-chart-5" /></Button>
      </div>
    </article>
  );
}

export default function Clients() {
  const { t: tr } = useTranslation();
  const { activeCompany } = useOutletContext();
  const companyId = activeCompany?.id || activeCompany?._id;
  const currency = activeCompany?.currency || 'USD';
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['clients', companyId],
    queryFn: () => api.entities.Client.filter({ company_id: companyId }, '-created_date'),
    enabled: !!companyId,
    initialData: [],
  });

  const visibleClients = clients.filter((client) => {
    const query = search.trim().toLowerCase();
    const matchesFilter = filter === 'All' || (client.status || 'New') === filter;
    const matchesSearch = !query || [client.name, client.email, client.phone, client.address]
      .some((value) => value?.toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: clients.length,
    active: clients.filter((client) => !['Closed', 'Lost'].includes(client.status || 'New')).length,
    closed: clients.filter((client) => client.status === 'Closed').length,
    pipeline: clients.reduce((total, client) => total + Number(client.budget || 0), 0),
  };

  // Group only the current search results and retain any custom status values.
  const stages = new Map((filter === 'All' ? CLIENT_STATUSES : [filter]).map(status => [status, []]));
  for (const client of visibleClients) {
    const stage = client.status || 'New';
    if (!stages.has(stage)) stages.set(stage, []);
    stages.get(stage).push(client);
  }

  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const saveMutation = useMutation({
    mutationFn: (data) => editing
      ? api.entities.Client.update(clientId(editing), data)
      : api.entities.Client.create({ ...data, company_id: companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients', companyId] });
      toast.success(editing ? tr('notices.clientUpdated') : tr('notices.clientCreated'));
      closeDialog();
    },
    onError: (error) => toast.error(error.message || tr('notices.clientSaveError')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.entities.Client.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients', companyId] });
      setDeleteTarget(null);
      toast.success(tr('clients.clientDeleted'));
    },
    onError: (error) => toast.error(error.message || tr('notices.clientDeleteError')),
  });

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (client) => {
    setEditing(client);
    setForm({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      budget: client.budget ?? '',
      address: client.address || '',
      status: client.status || 'New',
      closed_date: client.closed_date ? client.closed_date.slice(0, 10) : '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error(tr('clients.clientNameIsRequired'));
      return;
    }
    saveMutation.mutate({ ...form, budget: form.budget === '' ? 0 : Number(form.budget) });
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-2xl bg-hero px-6 py-7 text-white shadow-xl sm:px-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div><div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold"><Sparkles className="h-3.5 w-3.5" /> {tr('clients.clientPipeline')}</div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr('clients.clients')}</h1><p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">{tr('clients.keepEveryRelationshipMovingFromFirstContact')}</p></div><Button onClick={openAdd} className="w-full gap-2 bg-gold text-slate-950 hover:bg-gold/90 sm:w-auto"><Plus className="h-4 w-4" /> {tr('clients.addClient')}</Button></div>
        <div className="absolute -end-16 -top-20 h-56 w-56 rounded-full border-[24px] border-white/5" />
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 2xl:grid-cols-4">
        {[{ label: tr('clients.totalClients'), value: stats.total, icon: UserRound }, { label: tr('clients.activePipeline'), value: stats.active, icon: CheckCircle2 }, { label: tr('clients.closedDeals'), value: stats.closed, icon: Sparkles }, { label: tr('clients.pipelineBudget'), value: formatCurrency(stats.pipeline, currency), icon: DollarSign }].map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5"><div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-primary"><Icon className="h-4 w-4" /></div><p className="text-2xl tabular-nums font-semibold tracking-tight [overflow-wrap:anywhere]">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm 2xl:flex-row 2xl:items-center"><div className="relative flex-1"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tr('clients.searchByNameEmailPhoneOrAddress')} className="border-0 bg-muted/50 ps-9 shadow-none focus-visible:ring-1" /></div><div className="flex flex-wrap gap-1.5">{['All', ...CLIENT_STATUSES].map((status) => <Button key={status} size="sm" variant={filter === status ? 'default' : 'ghost'} onClick={() => setFilter(status)} className="whitespace-nowrap">{optionLabel(tr, status)}</Button>)}</div></section>

      {isLoading ? <div className="py-16 text-center text-muted-foreground">{tr('clients.loadingClients')}</div> : visibleClients.length === 0 ? <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground"><UserRound className="mx-auto mb-3 h-10 w-10 opacity-20" /><p>{tr('clients.noClientsFound')}</p><Button onClick={openAdd} variant="outline" className="mt-4 gap-2"><Plus className="h-4 w-4" /> {tr('clients.addYourFirstClient')}</Button></div> : (
        <div className={stages.size === 1 ? '' : 'grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3'}>
          {Array.from(stages, ([status, records]) => (
            <section key={status} className="min-w-0 rounded-2xl border bg-muted/50 p-3">
              <header className="mb-3 flex items-center justify-between gap-2 px-1 pt-1">
                <h2 className="min-w-0 font-semibold tracking-tight">
                  <Badge className={STATUS_STYLES[status]}>{optionLabel(tr, status)}</Badge>
                </h2>
                <span className="rounded-full border bg-card px-2.5 py-1 text-xs font-semibold tabular-nums">{records.length}</span>
              </header>
              <div className={stages.size === 1 ? 'grid gap-6 md:grid-cols-2 xl:grid-cols-3' : 'grid gap-4'}>
                {records.map(client => (
                  <ClientCard key={clientId(client)} client={client} currency={currency} onEdit={openEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-2xl border-0 p-0 shadow-2xl">
          <div className="shrink-0 border-b border-primary bg-hero p-6 text-white sm:px-8"><DialogHeader><div className="flex items-start gap-3 pe-8"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-slate-950"><UserRound className="h-5 w-5" /></div><div><DialogTitle className="text-xl text-white">{editing ? tr('clients.editClient') : tr('clients.addAClient')}</DialogTitle><p className="mt-1 text-sm text-slate-300">{tr('clients.captureTheDetailsYourNextDealDepends')}</p></div></div></DialogHeader></div>
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col"><div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-muted/70 p-6 sm:p-8">
            <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"><div className="mb-4 flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-hero text-xs font-semibold text-white">01</span><div><h3 className="text-sm font-semibold">{tr('clients.contactDetails')}</h3><p className="text-xs text-muted-foreground">{tr('clients.thePersonBehindTheOpportunity')}</p></div></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="client-name" className="text-xs font-semibold">{tr('common.fullName')} <span className="text-primary">*</span></Label><Input className="h-11 bg-background" id="client-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={tr('clients.clientFullName')} /></div><div className="space-y-1.5"><Label htmlFor="client-email" className="text-xs font-semibold">{tr('common.email')}</Label><Input className="h-11 bg-background" id="client-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="client@example.com" /></div><div className="space-y-1.5"><Label htmlFor="client-phone" className="text-xs font-semibold">{tr('clients.phoneNumber')}</Label><Input className="h-11 bg-background" id="client-phone" dir="ltr" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={tr('clients.phoneNumber')} /></div><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="client-address" className="text-xs font-semibold">{tr('common.address')}</Label><Input className="h-11 bg-background" id="client-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={tr('clients.clientAddress')} /></div></div></section>
            <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"><div className="mb-4 flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-hero text-xs font-semibold text-white">02</span><div><h3 className="text-sm font-semibold">{tr('clients.dealProfile')}</h3><p className="text-xs text-muted-foreground">{tr('clients.trackTheOpportunityAtAGlance')}</p></div></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-3"><div className="space-y-1.5"><Label htmlFor="client-budget" className="text-xs font-semibold">{tr('clients.budget')}</Label><Input className="h-11 bg-background" id="client-budget" type="number" min="0" step="0.01" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} placeholder="0" /></div><div className="space-y-1.5"><Label className="text-xs font-semibold">{tr('common.status')}</Label><Select value={form.status} onValueChange={(status) => setForm({ ...form, status })}><SelectTrigger className="h-11 bg-background"><SelectValue /></SelectTrigger><SelectContent>{CLIENT_STATUSES.map((status) => <SelectItem key={status} value={status}>{optionLabel(tr, status)}</SelectItem>)}</SelectContent></Select></div><div className="space-y-1.5"><Label htmlFor="client-closed-date" className="text-xs font-semibold">{tr('clients.closedDate')}</Label><Input className="h-11 bg-background" id="client-closed-date" type="date" value={form.closed_date} onChange={(e) => setForm({ ...form, closed_date: e.target.value })} /></div></div></section>
          </div><DialogFooter className="shrink-0 border-t border-border bg-card px-5 py-4 sm:px-7"><Button type="button" variant="outline" onClick={closeDialog}>{tr('common.cancel')}</Button><Button type="submit" disabled={saveMutation.isPending} className="bg-primary text-primary-foreground hover:bg-primary-hover">{saveMutation.isPending ? tr('common.saving') : editing ? tr('clients.updateClient') : tr('clients.createClient')}</Button></DialogFooter></form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.name || 'this client'}
        itemType="client"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(clientId(deleteTarget))}
      />
    </div>
  );
}