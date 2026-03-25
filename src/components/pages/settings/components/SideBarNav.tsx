import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
    items: {
        href: string
        title: string
    }[]
}

const SideBarNav = ({ className, items, ...props }: SidebarNavProps) => {

    const location = useLocation()

    const currentPathSelector = (href: string) => {
        const path = location.pathname.split("/");
        return href == path[3]
    }

    return (
        <nav
            className={cn(
                "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1",
                className
            )}
            {...props}
        >
            {items.map((item) => (
                <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                        buttonVariants({ variant: "ghost" }),
                        currentPathSelector(item.href)
                            ? "bg-muted hover:bg-muted"
                            : "hover:bg-transparent hover:underline",
                        "justify-start"
                    )}
                    // "bg-primary text-white hover:bg-primary/90 hover:text-white"
                >
                    {item.title}
                </Link>
            ))}
        </nav>
    )
};

export default SideBarNav;