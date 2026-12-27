import { displayLocale } from '@/i18n/dates';
import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/apiClient";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { Plus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import DeleteConfirmDialog from "@/components/ui/DeleteConfirmDialog";
import { formatCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = [
  "Retirement",
  "House",
  "Car",
  "Education",
  "Travel",
  "Emergency",
  "Investment",
  "Other",
];

const PRIORITY = ["Low", "Medium", "High"];
const STATUS = ["Active", "Paused", "Completed"];

export default function Goals({ currentUser }) {
  const { t: tr } = useTranslation();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [open, setOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    targetAmount: 0,
    currentAmount: 0,
    currency: "USD",
    targetDate: "",
    priority: "Medium",
    status: "Active",
    category: "Other",
  });

  // 🔹 GET
  const { data: goals = [], isLoading } = useQuery({
    queryKey: ["goals", currentUser?.email],
    queryFn: () => api.entities.Goal.filter({ user_email: currentUser.email }, "-created_date"),
    enabled: !!currentUser?.email,
    initialData: [],
  });

  // 🔹 CREATE
  const createMutation = useMutation({
    mutationFn: (data) => api.entities.Goal.create({ ...data, user_email: currentUser?.email }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success(tr('goals.goalCreated'));
      setOpen(false);
      resetForm();
    },
  });

  // 🔹 DELETE
  const deleteMutation = useMutation({
    mutationFn: (id) => api.entities.Goal.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success(tr('goals.goalDeleted'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.entities.Goal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success(tr('goals.goalUpdated'));
      setOpen(false);
      setEditingGoal(null);
      resetForm();
    },
  });

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      targetAmount: 0,
      currentAmount: 0,
      currency: "USD",
      targetDate: "",
      priority: "Medium",
      status: "Active",
      category: "Other",
    });
  };

  const handleSubmit = () => {
    if (!form.title || !form.targetAmount || !form.targetDate) {
      toast.error(tr('goals.requiredFieldsMissing'));
      return;
    }

    if (editingGoal) {
      updateMutation.mutate({
        id: editingGoal.id,
        data: form,
      });
    } else {
      createMutation.mutate(form);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tr('goals.goals')}</h1>

        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />{tr('goals.addGoal')}</Button>
      </div>

      {/* List */}
      <div className="border rounded-xl p-4">
        {isLoading ? (
          <p>{tr('common.loading')}</p>
        ) : goals.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tr('goals.noGoalsFound')}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {goals.map((g) => {
              const progress =
                g.targetAmount > 0
                  ? Math.min((g.currentAmount / g.targetAmount) * 100, 100)
                  : 0;

              return (
                <div
                  key={g.id}
                  className="rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{g.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {g.description || tr('goals.noDescription')}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingGoal(g);

                          setForm({
                            title: g.title,
                            description: g.description || "",
                            targetAmount: g.targetAmount,
                            currentAmount: g.currentAmount,
                            currency: g.currency,
                            targetDate: g.targetDate?.split("T")[0],
                            priority: g.priority,
                            status: g.status,
                            category: g.category,
                          });

                          setOpen(true);
                        }}
                      >
                        <Pencil className="w-4 h-4 text-blue-500" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(g)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 flex-wrap">
                    <Badge>{optionLabel(tr, g.category)}</Badge>
                    <Badge variant="secondary">{optionLabel(tr, g.priority)}</Badge>
                    <Badge variant="outline">{optionLabel(tr, g.status)}</Badge>
                  </div>

                  <div className="mt-5">
                    <div className="flex justify-between text-sm mb-2">
                      <span>{formatCurrency(g.currentAmount, g.currency)}</span>
                      <span>{formatCurrency(g.targetAmount, g.currency)}</span>
                    </div>

                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground mt-4">{tr('goals.targetDate')} {new Date(g.targetDate).toLocaleDateString(displayLocale())}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 🔥 MODAL */}
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);

          if (!value) {
            setEditingGoal(null);
            resetForm();
          }
        }}
      >
        {/* <Dialog open={open} onOpenChange={setOpen}> */}
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingGoal ? tr('goals.editGoal') : tr('goals.createGoal')}
            </DialogTitle>
            {/* <DialogTitle>Create Goal</DialogTitle> */}
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>{tr('common.titleLabel')}</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="col-span-2">
              <Label>{tr('common.description')}</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div>
              <Label>{tr('goals.targetAmount')}</Label>
              <Input
                type="number"
                value={form.targetAmount}
                onChange={(e) =>
                  setForm({ ...form, targetAmount: Number(e.target.value) })
                }
              />
            </div>

            <div>
              <Label>{tr('goals.currentAmount')}</Label>
              <Input
                type="number"
                value={form.currentAmount}
                onChange={(e) =>
                  setForm({ ...form, currentAmount: Number(e.target.value) })
                }
              />
            </div>

            <div>
              <Label>{tr('common.currency')}</Label>
              <Input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              />
            </div>

            <div>
              <Label>{tr('goals.targetDateLabel')}</Label>
              <Input
                type="date"
                value={form.targetDate}
                onChange={(e) =>
                  setForm({ ...form, targetDate: e.target.value })
                }
              />
            </div>

            <div>
              <Label>{tr('common.priority')}</Label>
              <select
                className="w-full border rounded p-2"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITY.map((p) => (
                  <option key={p} value={p}>{optionLabel(tr, p)}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>{tr('common.status')}</Label>
              <select
                className="w-full border rounded p-2"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUS.map((s) => (
                  <option key={s} value={s}>{optionLabel(tr, s)}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <Label>{tr('common.category')}</Label>
              <select
                className="w-full border rounded p-2"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{optionLabel(tr, c)}</option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="gap-2"
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}

              {editingGoal ? tr('goals.updateGoal') : tr('goals.createGoal')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={deleteTarget?.title}
        itemType="Goal"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteMutation.mutate(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
