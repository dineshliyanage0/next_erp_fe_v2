import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import clsx from "clsx"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import { Home, X, icons } from 'lucide-react'
import { NavLink, useLocation } from "react-router-dom"

interface ConfigurableSideBarProps {
    onNavItemClick?: any
    onDrawerClose?: any
    appName?: string
}

export const ConfigurableSideBar = ({ onNavItemClick, onDrawerClose, appName = "base-app" }: ConfigurableSideBarProps) => {
    const { data } = useFrappeGetCall("shadcn.api.sidebar.get", { app: appName }, "SHADCN-CONFIGURABLE-SIDEBAR", { keepPreviousData: true })

    const sidebarConfig = get(data, "message.sidebar", []) || []
    const text = get(data, "message.text", "")
    const logo = get(data, "message.logo")

    return (
        <>
            <div className="h-[56px] flex items-center justify-between px-[8px]">
                <div className="flex items-center gap-3">
                    <img src={logo} className="w-10" />
                    <div>
                        <h1 className="text-2xl font-bold text-slate-700">{text}</h1>
                        <p className="text-[10px]">V2.0.6</p>
                    </div>
                </div>
                {onDrawerClose && <X className="cursor-pointer" onClick={onDrawerClose} />}
            </div>
            <Nav onItemClick={onNavItemClick} config={sidebarConfig} />
        </>
    )
}

ConfigurableSideBar.displayName = "ConfigurableSideBar";
(ConfigurableSideBar as any).version = "1.0.4";

interface NavItemConfig {
    icon: any
    label: string
    path: string
    disabled: boolean
    show: boolean
    expanded: boolean
    children?: NavItemConfig[]
}

interface NavProps {
    config: NavItemConfig[]
    onItemClick?: () => void
}

function Nav({ config, onItemClick = () => { } }: NavProps) {
    const location = useLocation()

    if (isEmpty(config)) {
        return null
    }

    const currentPathSelector = (children: Array<any>) => {
        const path = location.pathname.split("/");
        return children.find((item) => item.path == path[2])
    }

    return (
        <div className="group flex flex-col gap-1 py-2">
            <nav className="grid gap-1 px-2">
                {config.map((link: NavItemConfig, index: number) => {
                    if (link?.children && !isEmpty(link.children)) {
                        // const pathLabel = currentPathSelector(link.children)

                        return (
                            <Accordion defaultValue={(link.expanded) ? link.label : ""} key={index} type="single"
                                collapsible
                                className="w-full">
                                <AccordionItem className="!border-none" value={link.label}>
                                    <AccordionTrigger
                                        className={clsx('hover:bg-gray-100 rounded-sm hover:!no-underline !py-0 pr-2', link.disabled && 'opacity-40 pointer-events-none')}>
                                        <div
                                            className={cn(
                                                buttonVariants({ variant: 'ghost', size: "sm" }),
                                                true &&
                                                "dark:bg-muted dark:text-white dark:hover:bg-muted dark:hover:text-white",
                                                "justify-start"
                                            )}>
                                            <Icon name={link.icon} />
                                            <div className="font-medium text-[0.9rem]">{link.label}</div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="pr-5 ms-6 pb-1 flex flex-col pt-2 gap-1">
                                        {link.children.map((child: NavItemConfig, i: number) =>
                                            <NavLink
                                                key={i}
                                                onClick={onItemClick}
                                                to={child.path!}
                                                className={({ isActive }) =>
                                                    cn(
                                                        buttonVariants({
                                                            variant: isActive ? 'default' : 'ghost',
                                                            size: "sm"
                                                        }),
                                                        "justify-start",
                                                        clsx((link.disabled || child.disabled) && 'opacity-40 pointer-events-none')
                                                    )
                                                }>
                                                <Icon name={child.icon} />
                                                <div className="font-medium text-[0.9rem] truncate max-w-[140px]">{child.label}</div>
                                            </NavLink>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        )
                    }

                    return (
                        <NavLink
                            key={index}
                            to={link.path!}
                            onClick={onItemClick}
                            className={({ isActive }) => cn(
                                buttonVariants({
                                    variant: (isActive && (location.pathname == link.path || location.pathname == `/app/${link.path}`)) ? 'default' : 'ghost',
                                    size: "sm"
                                }),
                                clsx((link.disabled) && 'opacity-40 pointer-events-none'),
                                "justify-start"
                            )}>
                            <Icon name={link.icon} />
                            <div className="font-medium text-[0.9rem]">{link.label}</div>
                        </NavLink>
                    )
                })}
            </nav>
        </div>
    )
}

const Icon = ({ name, color, size }: any) => {
    const LucideIcon = (icons as any)[name];

    if (!LucideIcon) {
        return <Home className="mr-2 h-4 w-4" color={color} size={size} />;
    }

    return <LucideIcon className="mr-2 h-4 w-4" color={color} size={size} />;
};
