import { useTranslation } from 'react-i18next';
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Building2, Users, Receipt, FileText,
  FolderOpen, Settings, ChevronDown, Plus,
  Lightbulb, NotebookPen, Home, BookMarked, ScrollText,
  User, PanelLeft
} from "lucide-react";
import { api } from "@/api/apiClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n";

export function getCompanyNavItems(t) {
  return [
    { path: "/", label: t('company.dashboard'), icon: LayoutDashboard },
    { path: "/clients", label: t('company.clients'), icon: Users },
    { path: "/properties", label: t('company.properties'), icon: Building2 },
    { path: "/expenses", label: t('company.expenses'), icon: Receipt },
    { path: "/invoices", label: t('company.invoices'), icon: FileText },
    { path: "/documents", label: t('company.documents'), icon: FolderOpen },
    { path: "/ideas", label: t('company.ideas'), icon: Lightbulb },
    { path: "/notepad", label: t('company.notepad'), icon: NotebookPen },
    { path: "/business-plan", label: t('company.businessPlan'), icon: BookMarked },
  ];
}

export default function Sidebar({
  companies,
  activeCompany,
  setActiveCompany,
  onCreateCompany,
  collapsed,
  setCollapsed,
  currentUser,
  onNavClick,
  forceExpanded = false,
}) {
  const { t: tr } = useTranslation();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const isCollapsed = collapsed && !forceExpanded;

  const isOwner =
    activeCompany?.created_by?.toLowerCase() === currentUser?.email?.toLowerCase();

  const baseNavItems = getCompanyNavItems(t);
  const allNavItems = [
    ...baseNavItems,
    ...(isOwner ? [{ path: "/contracts", label: t('company.contracts'), icon: ScrollText }] : []),
  ];

  const navLink = (item, extra = "") => (
    <Link key={item.path} to={item.path} title={isCollapsed ? item.label : undefined} onClick={onNavClick}>
      <div
        className={cn(
          "relative flex items-center min-h-11 gap-3 rounded-full px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
          location.pathname === item.path
            ? "font-semibold border border-sidebar-primary/15 bg-sidebar-primary/10 text-sidebar-foreground shadow-sm backdrop-blur-sm"
            : "border border-transparent text-muted-foreground hover:bg-sidebar-accent/80 hover:text-sidebar-foreground",
          extra
        )}
      >
        {location.pathname === item.path && (
          <span className="absolute start-1 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-primary" />
        )}
        <item.icon
          className={cn(
            "w-[18px] h-[18px] flex-shrink-0",
            location.pathname === item.path && "text-primary"
          )}
        />
        {!isCollapsed && <span>{item.label}</span>}
      </div>
    </Link>
  );

  return (
    <aside
      style={{ width: isCollapsed ? 72 : 240 }}
      className="relative h-screen flex flex-col fixed start-0 top-0 z-40 transition-all duration-200 border-e border-sidebar-border/60 bg-sidebar text-sidebar-foreground shadow-sm backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sidebar-foreground/[0.02] via-transparent to-primary/[0.05]" />

      {/* Logo */}
      <div className="relative h-16 flex items-center px-4 border-b border-sidebar-border/70 flex-shrink-0">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
        <div className="flex items-center gap-2.5 overflow-hidden w-full">
          <div className="relative h-8 w-8 rounded-xl bg-primary shadow-sm flex items-center justify-center flex-shrink-0">
            <span className="absolute inset-0 rounded-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)]" />
            <span className="relative text-primary-foreground font-black text-[13px] leading-none tracking-tight">R</span>
            <span className="absolute -bottom-0.5 -end-0.5 h-2 w-2 rounded-full border-2 border-sidebar bg-foreground/80" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col leading-none">
              <span className="font-semibold text-sm tracking-tight whitespace-nowrap">
                Ranvola
              </span>
              <span className="text-[9px] uppercase tracking-[0.28em] text-primary mt-1 whitespace-nowrap">{tr('common.realtorSuite')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Workspace Switcher */}
      {!isCollapsed && (
      <div className="relative px-3 py-3 border-b border-sidebar-border/70 flex-shrink-0">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent pointer-events-none" />
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 px-1">{tr('navigation.workspace')}</p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-sidebar-border/70 bg-sidebar-accent/60 hover:bg-sidebar-accent hover:border-primary/30 transition-all text-start shadow-[0_1px_1px_rgba(15,23,42,0.01)] backdrop-blur-sm">
                <div className="w-7 h-7 rounded-lg bg-sidebar-accent border border-sidebar-border/60 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate leading-tight">
                    {activeCompany?.name || tr('navigation.selectCompany')}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate leading-tight">
                    {activeCompany?.industry || tr('navigation.noIndustry')}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {companies.map((c) => (
                <DropdownMenuItem key={c.id} onClick={() => setActiveCompany(c)}>
                  <Building2 className="w-4 h-4 me-2" />
                  {c.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onCreateCompany}>
                <Plus className="w-4 h-4 me-2" />{tr('navigation.newCompany')}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/personal")}>
                <User className="w-4 h-4 me-2" />{tr('navigation.goToPersonal')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Navigation */}
      <div className="relative flex-1 overflow-y-auto px-2 py-3">
        {!isCollapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{tr('common.menu')}</p>
        )}
        <nav className="space-y-1">
          {allNavItems.map((item) => navLink(item))}
        </nav>

        {/* Settings */}
        {!isCollapsed && (
          <div className="mt-4">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 px-2">{tr('navigation.general')}</p>
          </div>
        )}
        {navLink({ path: "/settings", label: tr('settings.settings'), icon: Settings })}
      </div>

      {/* User Profile at Bottom */}
      <div className="relative border-t border-sidebar-border/70 p-3 flex-shrink-0">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-sidebar-accent border border-sidebar-border/70 flex items-center justify-center">
              <span className="text-xs font-semibold">
                {currentUser?.full_name?.[0] ||
                  currentUser?.email?.[0]?.toUpperCase() ||
                  "U"}
              </span>
            </div>
            <button
              onClick={() => navigate("/personal")}
              className="w-full flex items-center justify-center py-1 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-muted-foreground transition-colors"
              title={tr('navigation.personalHome')}
            >
              <Home className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCollapsed(false)}
              className="w-full flex items-center justify-center py-1 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-muted-foreground transition-colors text-[11px]"
            >
              <PanelLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 rounded-xl border border-sidebar-border/70 bg-sidebar-accent/60 p-2 shadow-[0_1px_1px_rgba(15,23,42,0.01)] backdrop-blur-sm">
              <div className="h-8 w-8 rounded-full bg-primary border border-sidebar-border/60 flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="relative text-xs font-semibold text-primary-foreground z-10">
                  {currentUser?.full_name?.[0] ||
                    currentUser?.email?.[0]?.toUpperCase() ||
                    "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate leading-tight">
                  {currentUser?.full_name || tr('common.user')}
                </p>
                <p className="text-[10px] text-muted-foreground truncate leading-tight">
                  {currentUser?.email || ""}
                </p>
              </div>
              <button
                onClick={() => navigate("/personal")}
                className="p-1.5 rounded-md hover:bg-sidebar-accent transition-colors text-muted-foreground hover:text-primary"
                title={tr('navigation.personalHome')}
              >
                <Home className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => setCollapsed(true)}
              className="mt-2 w-full flex items-center justify-center py-1.5 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-muted-foreground transition-colors text-[11px] gap-1.5"
            >
              <PanelLeft className="w-3 h-3" />{tr('navigation.collapse')}</button>
          </>
        )}
      </div>
    </aside>
  );
}