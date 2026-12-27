import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/apiClient';
import { Plus, Trash2, Upload, Eye, Search, ChevronUp, ChevronDown, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/currency';

const STATUS_COLORS = {
  active: 'bg-muted text-primary',
  inactive: 'bg-yellow-100 text-yellow-700',
  terminated: 'bg-danger/10 text-chart-5',
};

const EMPTY_FORM = {
  name: '', email: '', role: '', salary: '', hire_date: '', date_of_birth: '',
  offer_letter_url: '', nic_image_url: '', status: 'active',
};

const ROWS_OPTIONS = [10, 25, 50, 100];

export default function EmployeesTab({ companyId, currency = 'USD' }) {
  const { t: tr } = useTranslation();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingOffer, setUploadingOffer] = useState(false);
  const [uploadingNic, setUploadingNic] = useState(false);
  const [viewImg, setViewImg] = useState(null);

  // Table state
  const [search, setSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const { data: employees = [] } = useQuery({
    queryKey: ['employees', companyId],
    queryFn: () => companyId ? api.entities.Employee.filter({ company_id: companyId }, '-created_date') : [],
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.entities.Employee.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['employees'] }); closeDialog(); toast.success(tr('employees.employeeCreatedSuccessfully')); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.entities.Employee.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['employees'] }); closeDialog(); toast.success(tr('employees.employeeUpdateSuccessfully')); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.entities.Employee.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['employees'] }); toast.success(tr('employees.employeeDeletedSuccessfully')); },
  });

  const openNew = () => { setEditEmp(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (emp) => {
    setEditEmp(emp);
    setForm({
      name: emp.name || '', email: emp.email || '', role: emp.role || '',
      salary: emp.salary || '', hire_date: emp.hire_date || '', date_of_birth: emp.date_of_birth || '',
      offer_letter_url: emp.offer_letter_url || '', nic_image_url: emp.nic_image_url || '',
      status: emp.status || 'active',
    });
    setDialogOpen(true);
  };
  const closeDialog = () => { setDialogOpen(false); setEditEmp(null); };

  const uploadFile = async (file, field, setLoading) => {
    setLoading(true);
    const { file_url } = await api.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, [field]: file_url }));
    setLoading(false);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    const data = { ...form, salary: form.salary ? Number(form.salary) : undefined, company_id: companyId };
    if (editEmp) updateMutation.mutate({ id: editEmp.id, data });
    else createMutation.mutate(data);
  };

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  // Filter + sort + paginate
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return employees.filter(e =>
      e.name?.toLowerCase().includes(q) ||
      e.email?.toLowerCase().includes(q) ||
      e.role?.toLowerCase().includes(q) ||
      e.status?.toLowerCase().includes(q)
    );
  }, [employees, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av = a[sortKey] ?? '';
      let bv = b[sortKey] ?? '';
      if (sortKey === 'salary') { av = Number(av); bv = Number(bv); }
      else { av = String(av).toLowerCase(); bv = String(bv).toLowerCase(); }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = sorted.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  const startRow = sorted.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const endRow = Math.min(currentPage * rowsPerPage, sorted.length);

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ChevronUp className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  const cols = [
    { key: 'name', label: tr('common.name') },
    { key: 'role', label: tr('employees.position') },
    { key: 'email', label: tr('common.email') },
    { key: 'hire_date', label: tr('employees.hireDate') },
    { key: 'salary', label: tr('employees.salary') },
    { key: 'status', label: tr('common.status') },
  ];

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{tr('employees.rowsPerPage')}</span>
          <Select value={String(rowsPerPage)} onValueChange={v => { setRowsPerPage(Number(v)); setPage(1); }}>
            <SelectTrigger className="w-20 h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>{ROWS_OPTIONS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="ps-8 h-8 text-sm"
              placeholder={tr('common.search')}
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Button size="sm" onClick={openNew} className="gap-1.5 h-8 text-sm whitespace-nowrap">
            <Plus className="w-3.5 h-3.5" /> {tr('employees.addEmployee')}</Button>
        </div>
      </div>

      {/* Table */}
      <div className="border border-border rounded-xl overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              {cols.map(col => (
                <TableHead key={col.key} onClick={() => handleSort(col.key)}
                  className="cursor-pointer select-none whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    {col.label} <SortIcon col={col.key} />
                  </div>
                </TableHead>
              ))}
              <TableHead className="w-16">{tr('employees.docs')}</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-16 text-muted-foreground">
                  <User className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">{search ? tr('employees.noResultsFound') : tr('employees.thereAreNoEmployeesAtTheMoment')}</p>
                </TableCell>
              </TableRow>
            ) : (
              paginated.map(emp => (
                <TableRow key={emp.id} className="cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => openEdit(emp)}>
                  <TableCell className="font-medium">{emp.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{emp.role || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{emp.email || '—'}</TableCell>
                  <TableCell className="text-sm">{emp.hire_date || '—'}</TableCell>
                  <TableCell className="text-sm">
                    {emp.salary ? formatCurrency(emp.salary, currency) : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] px-2 py-0.5 capitalize ${STATUS_COLORS[emp.status] || STATUS_COLORS.active}`}>
                      {optionLabel(tr, emp.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {emp.offer_letter_url && (
                        <button onClick={e => { e.stopPropagation(); setViewImg(emp.offer_letter_url); }}
                          className="text-[10px] text-primary hover:underline">{tr('employees.oL')}</button>
                      )}
                      {emp.nic_image_url && (
                        <button onClick={e => { e.stopPropagation(); setViewImg(emp.nic_image_url); }}
                          className="text-[10px] text-primary hover:underline">{tr('employees.nIC')}</button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={e => { e.stopPropagation(); deleteMutation.mutate(emp.id); }}
                      className="text-muted-foreground hover:text-chart-5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer / Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          {sorted.length === 0 ? tr('employees.noEntries') : tr('employees.range', { start: startRow, end: endRow, total: sorted.length })}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm">{tr('employees.page')} {currentPage} {tr('common.of')} {totalPages}</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(1)} disabled={currentPage === 1}>
              <ChevronsLeft className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(totalPages)} disabled={currentPage === totalPages}>
              <ChevronsRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editEmp ? tr('employees.editEmployee') : tr('employees.addNewEmployee')}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>{tr('employees.name')}</Label><Input placeholder={tr('common.fullName')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('common.email')}</Label><Input placeholder="email@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('employees.roleDesignation')}</Label><Input placeholder={tr('employees.eGSoftwareEngineer')} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('employees.monthlySalary')}</Label><Input type="number" placeholder={tr('employees.eG50000')} value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('employees.hireDate')}</Label><Input type="date" value={form.hire_date} onChange={e => setForm({ ...form, hire_date: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('employees.dateOfBirth')}</Label><Input type="date" value={form.date_of_birth} onChange={e => setForm({ ...form, date_of_birth: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>{tr('common.status')}</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{tr('common.active')}</SelectItem>
                  <SelectItem value="inactive">{tr('employees.inactive')}</SelectItem>
                  <SelectItem value="terminated">{tr('employees.terminated')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{tr('employees.offerLetterDocument')}</Label>
              <div className="flex items-center gap-2">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 border border-input rounded-md px-3 py-2 text-sm hover:bg-muted/50 transition-colors">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{uploadingOffer ? tr('common.uploading') : form.offer_letter_url ? tr('employees.changeFile') : tr('employees.uploadDocument')}</span>
                  </div>
                  <input type="file" accept="application/pdf,.doc,.docx" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], 'offer_letter_url', setUploadingOffer)} />
                </label>
                {form.offer_letter_url && <button onClick={() => setViewImg(form.offer_letter_url)} className="text-primary hover:opacity-70"><Eye className="w-4 h-4" /></button>}
              </div>
              {form.offer_letter_url && <p className="text-[10px] text-primary">{tr('employees.uploaded')}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>{tr('employees.nICIDDocument')}</Label>
              <div className="flex items-center gap-2">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 border border-input rounded-md px-3 py-2 text-sm hover:bg-muted/50 transition-colors">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{uploadingNic ? tr('common.uploading') : form.nic_image_url ? tr('employees.changeFile') : tr('employees.uploadDocument')}</span>
                  </div>
                  <input type="file" accept="application/pdf,.doc,.docx" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], 'nic_image_url', setUploadingNic)} />
                </label>
                {form.nic_image_url && <button onClick={() => setViewImg(form.nic_image_url)} className="text-primary hover:opacity-70"><Eye className="w-4 h-4" /></button>}
              </div>
              {form.nic_image_url && <p className="text-[10px] text-primary">{tr('employees.uploaded')}</p>}
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={closeDialog}>{tr('common.cancel')}</Button>
            <Button onClick={handleSave} disabled={!form.name.trim()}>{editEmp ? tr('common.saveChanges') : tr('employees.addEmployee')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Viewer */}
      <Dialog open={!!viewImg} onOpenChange={() => setViewImg(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>{tr('employees.documentPreview')}</DialogTitle></DialogHeader>
          {viewImg && (/(\.jpe?g|\.png|\.gif|\.bmp)$/i.test(viewImg) ? (
        <img src={viewImg} alt={tr('common.document')} className="w-full rounded-lg object-contain max-h-[70vh]" />
      ) : (
        <div className="rounded-lg bg-muted/50 p-6 text-center">
          <p className="mb-4 text-sm text-muted-foreground">{tr('employees.documentPreviewIsNotAvailable')}</p>
          <a href={viewImg} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">{tr('employees.openFile')}</a>
        </div>
      ))}
        </DialogContent>
      </Dialog>
    </div>
  );
}