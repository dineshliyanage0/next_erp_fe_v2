import { Panel } from "@/components/common/panel/Panel";
import { Separator } from "@/components/ui/separator";
import CompanySettingFraction from "./components/CompanySettingFraction";
import PrintTemplatesFraction from "./components/PrintTemplatesFraction";
import StationAutomationFraction from "./components/StationAutomationFraction";
import {
  Settings,
  FileText,
  Building2,
  Cog,
  Menu,
  CircleDollarSign,
  Route,
  CircleUser,
} from 'lucide-react';
import { useState } from "react";
import SidebarTree from "./components/SidebarTree";
import RoutePermissionTree from "./components/RoutePermissionTree";
import SystemPaymentFraction from "./components/SystemPaymentFraction";
import UserRolesFraction from "./components/UserRolesFraction";

interface SidebarNavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  current: boolean;
}
interface SideBarNavProps {
  items: SidebarNavItem[];
  activeHref: string;
  onClick: (href: string) => void;
}

const SideBarNav: React.FC<SideBarNavProps> = ({ items, activeHref, onClick }) => {
  const handleClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onClick(href);
  };

  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          onClick={(e) => handleClick(e, item.href)}
          className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${activeHref === item.href
            ? "bg-gray-200 text-gray-700"
            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
        >
          {item.icon && <item.icon className="mr-3 h-4 w-4" />}
          {item.title}
        </a>
      ))}
    </nav>
  );
};

const sidebarNavItems: SidebarNavItem[] = [
  { title: "General", href: "#general", icon: Settings, current: true },
  { title: "Print Templates", href: "#templates", icon: FileText, current: false },
  { title: "Company Settings", href: "#company", icon: Building2, current: false },
  // { title: "Station Automations", href: "#automation", icon: Cog, current: false },
  { title: "Sidebar", href: "#sidebar", icon: Menu, current: false },
  { title: "Route Permissions", href: "#permission", icon: Route, current: false },
  { title: "Billing and Payments", href: "#payment", icon: CircleDollarSign, current: false },
  { title: "Roles", href: "#roles", icon: CircleUser, current: false },
];

const SettingsPage = () => {
  const [activeHref, setActiveHref] = useState<string>("#general");

  return (
    <Panel>
      <div className="hidden pb-0 md:block">
        <div className="space-y-0.5" id="general">
          <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">Manage your distro settings</p>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0 pl-4">
          <aside className="-mx-4 lg:w-1/6">
            <SideBarNav items={sidebarNavItems} activeHref={activeHref} onClick={setActiveHref} />
          </aside>

          <div className="flex-1">
            {activeHref === "#general" && (
              <>
                <div id="templates">
                  <PrintTemplatesFraction />
                </div>

                <Separator className="my-6" />

                <div id="company">
                  <CompanySettingFraction />
                </div>

                <Separator className="my-6" />

                <div id="automation">
                  <StationAutomationFraction />
                </div>
              </>
            )}

            {activeHref === "#templates" && (
              <div id="templates">
                <PrintTemplatesFraction />
              </div>
            )}

            {activeHref === "#company" && (
              <div id="company">
                <CompanySettingFraction />
              </div>
            )}

            {activeHref === "#automation" && (
              <div id="automation">
                <StationAutomationFraction />
              </div>
            )}

            {activeHref === "#sidebar" && (
              <div id="sidebar">
                <SidebarTree />
              </div>
            )}

            {activeHref === "#permission" && (
              <div id="permission">
                <RoutePermissionTree />
              </div>)}

            {activeHref === "#payment" && (
              <div id="payment">
                <SystemPaymentFraction />
              </div>
            )}

            {activeHref === "#roles" && (
              <div id="roles">
                <UserRolesFraction />
              </div>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
};

export default SettingsPage;
