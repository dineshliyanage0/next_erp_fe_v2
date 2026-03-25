import {Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion";
import {buttonVariants} from "@/components/ui/button";
import {cn} from "@/lib/utils";
import {isEmpty} from "lodash";
import {NavLink, useLocation} from "react-router-dom";
import {NavItemConfig} from "./SideBar";

interface NavProps {
    config: NavItemConfig[]
}

export function Nav({config}: NavProps) {
    const location = useLocation()

    const currentPathSelector = (children: Array<any>) => {
        const path = location.pathname.split("/");
        return children.find((item) => item.path == path[2])
    }
    const defaultCollapsible: Array<any> = ["Fuel Management", "Accounting", "Stock"]

    return (
        <div className="group flex flex-col gap-1 py-2">
            <nav className="grid gap-1 px-2">
                {config.map((link: NavItemConfig, index: number) => {
                    if (link?.children && !isEmpty(link.children)) {
                        const pathLabel = currentPathSelector(link.children)
                        return (
                            <Accordion defaultValue={[...defaultCollapsible, pathLabel?.label && config[index].label]}
                                       key={index} type="multiple"
                                       className="w-full">
                                <AccordionItem className="!border-none" value={link.label}>
                                    <AccordionTrigger
                                        className="hover:bg-gray-100 rounded-sm hover:!no-underline !py-0 pr-2">
                                        <div
                                            className={cn(
                                                buttonVariants({variant: 'ghost', size: "sm"}),
                                                true &&
                                                "dark:bg-muted dark:text-white dark:hover:bg-muted dark:hover:text-white",
                                                "justify-start"
                                            )}>
                                            <link.icon className="mr-2 h-4 w-4"/>
                                            <div className="font-medium text-[0.9rem]">{link.label}</div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="pr-5 ms-6 pb-1 flex flex-col pt-2 gap-1">
                                        {link.children.map((child: NavItemConfig, i: number) =>
                                            <NavLink
                                                key={i}
                                                to={child.path!}
                                                className={({isActive}) =>
                                                    cn(
                                                        buttonVariants({
                                                            variant: isActive ? 'default' : 'ghost',
                                                            size: "sm"
                                                        }),
                                                        "justify-start"
                                                    )
                                                }>
                                                <child.icon className="mr-2 h-4 w-4"/>
                                                <div className="font-medium text-[0.9rem]">{child.label}</div>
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
                            className={({isActive}) => cn(
                                buttonVariants({
                                    variant: (isActive && (location.pathname == link.path || location.pathname == `/app/${link.path}`)) ? 'default' : 'ghost',
                                    size: "sm"
                                }),
                                "justify-start"
                            )}>
                            <link.icon className="mr-2 h-4 w-4"/>
                            <div className="font-medium text-[0.9rem]">{link.label}</div>
                        </NavLink>
                    )
                })}
            </nav>
        </div>
    )
}
