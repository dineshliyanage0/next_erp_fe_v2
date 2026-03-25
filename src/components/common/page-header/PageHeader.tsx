import { useTupleCardDirtyDetector } from "@/components/hooks/useTupleCardDirtyDetector";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { BadgeColorType, ColorSchemaType } from "@/types/common.type";
import { BADGE_CLASSES, COLOR_SCHEMAS } from "@/utils/utils";
import { DotsHorizontalIcon, ReloadIcon } from "@radix-ui/react-icons";
import { useMediaQuery, useWindowSize } from "@uidotdev/usehooks";
import clsx from "clsx";
import { get, isEmpty, slice } from "lodash";
import { ArrowLeft } from "lucide-react";
import { JSX, useEffect, useState } from "react";
import { NavigateFunction, useLocation, useNavigate } from "react-router-dom";

type MenuAction = {
    text: string;
    onClick: () => void;
    isDisabled?: boolean;
}

type PageHeaderGeneralAction = {
    text: string;
    onClick: () => void;
    isDisabled?: boolean;
    buttonColorScheme?: BadgeColorType;
    buttonVariant?: "link" | "default" | "destructive" | "outline" | "secondary" | "ghost" | null | undefined;
    isLoading?: boolean;
    hide?: boolean;
}

type PageHeaderMenuAction = {
    isDisabled?: boolean;
    items: Array<MenuAction>;
    hide?: boolean;
}

export type PageHeaderActions = Array<PageHeaderGeneralAction | PageHeaderMenuAction>;

export interface PageHeaderProps {
    title: string;
    subtitle?: string;
    status?: string;
    statusColorSchema?: ColorSchemaType;
    actions?: Array<PageHeaderGeneralAction | PageHeaderMenuAction>;
    isLoading?: boolean;
    actionRenderer?: JSX.Element,
    titleRenderer?: JSX.Element,
    subTitleRenderer?: JSX.Element,
    enableBackButton?: boolean,
    formik?: any
}

const PageHeader = ({
    title,
    subtitle,
    status,
    statusColorSchema,
    actions = [],
    isLoading,
    titleRenderer,
    subTitleRenderer,
    actionRenderer,
    enableBackButton,
    formik
}: PageHeaderProps) => {
    const navigate: NavigateFunction = useNavigate();
    const location = useLocation();
    const pageActions = usePageActions(actions)
    const hasUnsavedChanges = useTupleCardDirtyDetector(formik)
    const isSmallDevice: boolean = useMediaQuery("only screen and (max-width : 772px)");

    const actionMarkup = actions.map((action: PageHeaderGeneralAction | PageHeaderMenuAction, index: number) => {
        const isMenu = 'items' in action;

        if (action?.hide) {
            return null;
        }

        if (isMenu) {
            const menuItemMarkup = (action?.items || []).map((option: MenuAction, index: number) => {
                return (
                    <DropdownMenuItem key={index} disabled={option.isDisabled} className="capitalize"
                        onSelect={option?.onClick ? option.onClick : () => {
                        }}>{option.text}
                    </DropdownMenuItem>
                )
            });

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="h-[31px] w-[33px] p-0">
                            <span className="sr-only">Open menu</span>
                            <DotsHorizontalIcon className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {menuItemMarkup}
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        }

        return (
            <Button key={index}
                size={"sm"}
                className={clsx("cursor-pointer", action.buttonColorScheme && COLOR_SCHEMAS[action.buttonColorScheme], (action.isLoading || action.isDisabled) && "cursor-not-allowed", (action.buttonColorScheme && action.buttonVariant != 'outline') && 'border-none')}
                disabled={Boolean(action.isDisabled) || action.isLoading}
                variant={action.buttonVariant || 'outline'}
                onClick={action.onClick || (() => {
                })}>
                {action.isLoading && <ReloadIcon className=" mr-2 h-4 w-4 animate-spin" />}
                {action.text}
            </Button>
        )
    })

    return (
        <>
            <div className="relative w-full mb-3">
                <div className={clsx('flex justify-between items-start', (title && title.length > 17) && 'sm:items-center')}>
                    {!isLoading && (<>
                        <div className="flex items-center gap-3">
                            {(enableBackButton && location.key != 'default') && (
                                <div onClick={() => navigate(-1)}
                                    className="border rounded-lg bg-white p-2  hover:bg-gray-100 transition-all cursor-pointer">
                                    <ArrowLeft />
                                </div>
                            )}
                            <div className="flex flex-col">
                                <div className="flex gap-3 items-center">
                                    {titleRenderer && titleRenderer}
                                    {(!titleRenderer && title) && (
                                        <h1 className="text-xl font-semibold">{title}</h1>
                                    )}
                                    {status && (
                                        <Badge
                                            className={clsx('text-xs rounded-md p-1 h-5', statusColorSchema && BADGE_CLASSES[statusColorSchema])}>{status}</Badge>
                                    )}
                                </div>
                                {subTitleRenderer && subTitleRenderer}
                                {(!subTitleRenderer && subtitle) && (
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-sm">{subtitle}</h2>
                                        {(hasUnsavedChanges && !isSmallDevice) && <Badge className="bg-orange-200 -translate-y-[2px] font-normal border border-orange-300 !p-0 text-[10px] !px-[4px]" variant={"outline"}>Not Saved</Badge>}
                                    </div>
                                )}
                            </div>
                        </div>
                        {
                            (!actionRenderer && pageActions.length > 0) && (
                                <div className="flex gap-3 flex-row-reverse">
                                    {actionMarkup}
                                </div>
                            )
                        }
                        {actionRenderer}
                    </>
                    )}
                    {
                        isLoading && (
                            <>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-12 w-12 rounded-md" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-[250px]" />
                                        <Skeleton className="h-4 w-[200px]" />
                                    </div>
                                </div>
                            </>
                        )
                    }
                </div>
            </div>

            {(formik && hasUnsavedChanges && isSmallDevice) && <DirtyFlagger formik={formik} />}
        </>
    )
}

PageHeader.displayName = "PageHeader";
(PageHeader as any).version = "1.0.1";

export default PageHeader

const usePageActions = (actions: any = []): Array<PageHeaderGeneralAction | PageHeaderMenuAction> => {
    const { width } = useWindowSize();
    const [newActions, setNewActions] = useState<Array<PageHeaderGeneralAction | PageHeaderMenuAction>>([]);

    const getGActionSize = (arr: Array<any>) => {
        if (arr.length == 1) {
            return 1;
        }

        if ((width || 0) < 640) {
            return 1;
        }

        if ((width || 0) < 768) {
            return arr.length > 1 ? 2 : 1;
        }

        if ((width || 0) < 1024) {
            return arr.length > 2 ? 3 : 2;
        }

        if ((width || 0) < 1280) {
            return arr.length > 3 ? 4 : 3;
        }

        if ((width || 0) < 1536) {
            return arr.length > 4 ? 5 : 4;
        }

        return arr.length > 5 ? 6 : 5;
    }

    useEffect(() => {
        if (actions.length == 1) {
            setNewActions([...actions])
            return;
        }

        if (actions.length == 2 && actions.some((action: any) => ('items' in action))) {
            setNewActions([...actions])
            return;
        }

        const generalActions = actions.filter((action: PageHeaderGeneralAction) => !('items' in action));
        const menuActions = actions.filter((action: PageHeaderMenuAction) => (('items' in action) && !isEmpty(action.items)));

        if (actions && !isEmpty(actions) && isEmpty(menuActions) && generalActions.length > 1) {
            setNewActions(slice(generalActions, 0, getGActionSize(generalActions)) as Array<PageHeaderGeneralAction>);
            generalActions.splice(0, getGActionSize(generalActions))

            let arr: PageHeaderMenuAction = {
                isDisabled: false,
                hide: false,
                items: []

            }

            generalActions.forEach((action: PageHeaderGeneralAction) => {
                arr.items.push({
                    text: action.text,
                    onClick: action.onClick,
                    isDisabled: action?.isDisabled
                })
            })

            setNewActions((prev) => [arr, ...prev])
        }

        if (actions && !isEmpty(actions) && !isEmpty(menuActions)) {
            if (isEmpty(generalActions)) {
                setNewActions([...menuActions])
            } else {
                setNewActions([...slice(generalActions, 0, getGActionSize(generalActions)) as Array<PageHeaderGeneralAction>, menuActions[0]])
                generalActions.splice(0, getGActionSize(generalActions));

                setNewActions((prev: any) => {
                    let arr: PageHeaderMenuAction = {
                        isDisabled: false,
                        hide: false,
                        items: []

                    }

                    generalActions.forEach((action: PageHeaderGeneralAction) => {
                        arr.items.push({
                            text: action.text,
                            onClick: action.onClick,
                            isDisabled: action?.isDisabled
                        })
                    })

                    const gActions = prev.filter((action: PageHeaderGeneralAction) => !('items' in action));
                    const menuIndex = prev.findIndex((action: PageHeaderMenuAction) => ('items' in action));
                    const mActions = prev[menuIndex]

                    return [{ ...mActions, items: [...mActions.items, ...arr.items] }, ...gActions]
                })
            }
        }

    }, [actions, width])

    const menuIndex = newActions.findIndex((action: PageHeaderGeneralAction | PageHeaderMenuAction) => ('items' in action));

    if (isEmpty(get(newActions, [menuIndex, "items"], [])) && menuIndex > -1) {
        newActions.splice(menuIndex, 1)
    }

    return newActions;
}

const DirtyFlagger = ({ formik, bottomPadding = true, topPadding = false }: { formik: any, bottomPadding?: boolean, topPadding?: boolean }) => {
    const hasUnsavedChanges = !isEmpty(get(formik, "values._field_change_log", {}))
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (hasUnsavedChanges) {
            setTimeout(() => {
                setShow(true)
            }, 450)
        } else {
            setTimeout(() => {
                setShow(true)
            }, 250)
        }
    }, [hasUnsavedChanges])

    return (
        <div className={clsx("w-full h-0 bg-orange-200 rounded-md transition-all duration-500", hasUnsavedChanges && '!h-[1.8rem] !mb-3', (hasUnsavedChanges && !bottomPadding) ? 'mb-3' : 'mb-0', (hasUnsavedChanges && topPadding) ? 'mt-3' : 'mt-0')}>
            {show && (
                <p className={clsx("text-orange-700 px-2 pt-1 opacity-0 delay-200 transition-all", hasUnsavedChanges && "!opacity-100")}>You have unsaved changes</p>
            )}
        </div>
    )
}
