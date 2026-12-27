import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function DeleteConfirmDialog({ open, itemName, itemType = 'item', onCancel, onConfirm }) {
  const { t: tr } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-5 h-5 text-chart-5" />
            </div>
            <DialogTitle>{tr('common.delete')} {optionLabel(tr, itemType)}</DialogTitle>
          </div>
          <DialogDescription>{tr('common.areYouSureYouWantToDelete')} <strong>"{itemName}"</strong>{tr('common.thisActionCannotBeUndone')}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel}>{tr('common.cancel')}</Button>
          <Button variant="destructive" onClick={onConfirm}>{tr('common.delete')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}