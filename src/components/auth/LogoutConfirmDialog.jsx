import { useTranslation } from 'react-i18next';
import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function LogoutConfirmDialog({ open, onOpenChange, onConfirm }) {
  const { t: tr } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{tr('account.logOut')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('account.areYouSureYouWantToLog')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tr('common.cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{tr('account.logOutLabel')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
