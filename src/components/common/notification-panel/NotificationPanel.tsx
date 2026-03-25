import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { BADGE_CLASSES } from '@/utils/utils'
import clsx from 'clsx'
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from 'frappe-react-hooks'
import { find, get } from 'lodash'
import { AlertCircle, Bell, Clock, Eye, EyeOffIcon, Star, X } from 'lucide-react'
import React, { useEffect } from 'react'
import { MarkdownRenderer } from '../markdown-renderer/MarkdownRenderer'

// If bg, text, border colors are not working based on message_type
// Then add bellow safelist to the tailwind.config.js file
// safelist: [
//     {
//         // Safelist for background colors
//         pattern: /bg-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
//     },
//     {
//         // Safelist for border colors
//         pattern: /border-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
//     },
//     {
//         // Safelist for text colors
//         pattern: /text-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
//     },
// ],

interface NavItem {
    label: string
    name: string
    count?: number
    isActive?: boolean
}

export interface Notification {
    name: string
    type: string
    subtitle: any
    title: string
    creation: string
    preview: any
    seen: any
    starred: any
    pretty_date: string,
    badge_text?: string,
    badge_color_schema?: string,
    background_color?: string,
    type_color?: string
}

const NAV_ICON_MAP: any = {
    "all": <Star className="h-5 w-5" />,
    "unread": <Clock className="h-5 w-5" />,
    "starred": <Star className="h-5 w-5" />,
    "release": <AlertCircle className="h-5 w-5" />,
}

const initialNavItem: NavItem = {
    label: "All",
    name: "all",
    count: 0,
    isActive: true
}

export function NotificationPanel({ app = "base-app" }: { app: string }) {
    const [navItems, setNavItems] = React.useState<NavItem[]>([initialNavItem]);
    const [show, setShow] = React.useState<boolean>(false);

    const activeNavItem = navItems.find((item) => item.isActive) || initialNavItem

    const { data, isLoading } = useFrappeGetCall(
        "shadcn.api.notifications.list",
        { app },
        "SHADCN-GET-NOTIFICATION-LIST",
        {
            refreshInterval: 60000,
            keepPreviousData: true
        }
    )

    const notifications = data?.message?.notifications || { unread: [], all: [], starred: [], release: [] }
    const navItemData: NavItem[] = data?.message?.nav || [initialNavItem]
    const visibleNotifications = get(notifications, activeNavItem?.name, []) || []
    const unreadCount = find(navItemData, { name: "unread" })?.count || 0

    useEffect(() => {
        setNavItems(navItemData);
    }, [JSON.stringify(navItemData), isLoading])

    const onNavItemClick = (item: NavItem) => {
        setNavItems((prev) =>
            prev.map((navItem) => ({
                ...navItem,
                isActive: navItem.label === item.label
            }))
        );
    }

    return (
        <div className='hidden lg:block'>
            <Popover open={show} onOpenChange={setShow}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                            <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                                {unreadCount || 0}
                            </span>
                        )}
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="w-[800px] p-0 rounded-xl border-none" align="end">
                    <Card className="flex h-[500px] overflow-hidden">
                        {/* Left Sidebar */}
                        <div className="w-[290px] border-r bg-gray-50/40">
                            <ScrollArea className="h-full">
                                <nav className="space-y-1 p-2">
                                    {navItems.map((item, index) => <NavItemLine key={index} item={item} onNavItemClick={onNavItemClick} />)}
                                </nav>
                            </ScrollArea>
                        </div>

                        {/* Main Content */}
                        <div className="w-full">
                            <header className="flex items-center justify-between border-b px-6 py-4">
                                <h2 className="text-lg font-semibold">{activeNavItem?.label} Notifications</h2>
                                <div className="flex gap-2">
                                    {/* <Button variant="ghost" size="sm" className="text-sm">
                                    <CheckCheck className="mr-2 h-4 w-4" />
                                    Mark all as read
                                </Button> */}
                                    <Button onClick={() => setShow(false)} variant="ghost" size="icon" className="h-8 w-8">
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </header>

                            <ScrollArea className="h-[432px]">
                                <div className="space-y-3 p-4">
                                    {(visibleNotifications || []).map((notification: Notification) => <NotificationCard key={notification.name} notification={notification} />)}

                                    {visibleNotifications.length === 0 && (
                                        <div className="flex flex-col items-center justify-center h-full">
                                            <span className="text-md text-muted-foreground">
                                                No notifications found
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </div>
                    </Card>
                </PopoverContent>
            </Popover>
        </div>
    )
}

NotificationPanel.displayName = "NotificationPanel";
(NotificationPanel as any).version = "1.1.1";

const getTheme = (color: any) => {
    if (!color) return { bg: "", border: "", title: "", desc: "" };

    return {
        bg: clsx(`bg-${color}-100`),
        border: clsx(`border-${color}-200`),
        title: clsx(`text-${color}-700`),
        desc: clsx(`text-${color}-600`),
    };
};

const NotificationCard = ({ notification }: { notification: Notification }) => {
    const { call, loading } = useFrappePostCall("shadcn.api.notifications.mark_as_read")

    const onMarkAsRead = async () => {
        await call({ name: notification.name })
        keyInvalidator(["SHADCN-GET-NOTIFICATION-LIST"])
    }

    return (
        <div
            style={{ backgroundColor: notification?.background_color }}
            key={notification.name}
            className={clsx(
                "rounded-lg border p-4 shadow-sm transition-colors hover:opacity-90 hover:text-accent-foreground",
                getTheme(notification?.type_color).bg,
                getTheme(notification?.type_color).border
            )}
        >
            <div className="flex justify-between gap-2">
                <h3 className={clsx("font-semibold", getTheme(notification?.type_color).title)}>{notification.title}
                    {notification?.type == "Version" && <Badge className={clsx('ms-2 h-4 px-1', BADGE_CLASSES["green"])}>New</Badge>}

                    {notification?.badge_text && (
                        <span><Badge className={clsx('ms-2 h-4 px-1', BADGE_CLASSES[notification.badge_color_schema as any])}>{notification.badge_text}</Badge></span>
                    )}
                </h3>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                    {notification?.seen && <Eye className="h-4 w-4 ml-2" />}
                    {!(notification?.seen) && <EyeOffIcon className="h-4 w-4" />}
                    {notification.pretty_date}
                </span>
            </div>
            <p className={clsx("mt-1 text-sm whitespace-pre-wrap")}>
                {notification.subtitle}
            </p>

            {
                notification?.preview && (
                    <div>
                        <MarkdownRenderer content={notification.preview} />
                    </div>
                )
            }

            {
                !notification?.seen && (
                    <div className="flex justify-end mt-2">
                        <Button disabled={loading} variant={"ghost"} size={"sm"} onClick={onMarkAsRead} className="text-xs px-0 text-muted-foreground hover:bg-transparent">Mark as read</Button>
                    </div>
                )
            }
        </div >
    )
}

const NavItemLine = ({ item, onNavItemClick }: { item: NavItem, onNavItemClick: any }) => {
    return (
        <button
            onClick={() => onNavItemClick(item)}
            className={`flex w-full items-center justify-between rounded-xl px-4 py-2 text-sm font-medium transition-colors
          ${item.isActive
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
        >
            <span className="flex items-center gap-3">
                {NAV_ICON_MAP[item.name]}
                {item.label}
            </span>
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs">
                {item.count}
            </span>
        </button>
    )
}

