import { optionLabel } from '@/i18n';
import { useTranslation } from 'react-i18next';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList
} from '@/components/ui/command';
import {
  LayoutDashboard, Receipt, FileText, FolderOpen, TrendingUp, Settings
} from 'lucide-react';

const commands = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'Expenses', icon: Receipt, path: '/expenses' },
  { label: 'Invoices', icon: FileText, path: '/invoices' },
  { label: 'Documents', icon: FolderOpen, path: '/documents' },
  { label: 'Analytics', icon: TrendingUp, path: '/analytics' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

export default function CommandPalette({ open, setOpen }) {
  const { t: tr } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setOpen]);

  const runCommand = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={tr('navigation.typeACommandOrSearch')} />
      <CommandList>
        <CommandEmpty>{tr('navigation.noResultsFound')}</CommandEmpty>
        <CommandGroup heading={tr('common.navigation')}>
          {commands.map(cmd => (
            <CommandItem key={cmd.path} onSelect={() => runCommand(cmd.path)}>
              <cmd.icon className="me-2 h-4 w-4" />
              {optionLabel(tr, cmd.label)}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}