import {
    ArchiveRestore,
    Banknote,
    BookMarked,
    Bus,
    Car, Coins,
    Container,
    FileBox,
    FileCheck,
    FireExtinguisher,
    Home,
    Landmark,
    NotebookPen,
    NotebookText,
    NotepadText,
    NotepadTextDashed, Ruler,
    ScrollText,
    ServerCog,
    ServerIcon,
    Store,
    TextSelect,
    UserRoundCog,
    WalletCards,
    Warehouse
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "../../Logo";
import { Nav } from "./Nav";

export interface NavItemConfig {
    icon: any
    label: string
    path?: string
    disabled?: boolean
    children?: NavItemConfig[]

}

const navItemsConfig: NavItemConfig[] = [
    {
        icon: Home,
        label: "Home",
        path: "/app",
        disabled: true,
    },
    {
        icon: FireExtinguisher,
        label: "Fuel Management",
        disabled: false,
        children: [
            {
                icon: NotebookPen,
                label: "Shift",
                path: "shift",
                disabled: false,
            },
            {
                icon: UserRoundCog,
                label: "Pumper",
                path: "pumpers",
                disabled: false,
            },
            {
                icon: ServerCog,
                label: "Pumps",
                path: "pump",
                disabled: false,
            }
        ]
    },
    {
        icon: Landmark,
        label: "Accounting",
        disabled: false,
        children: [
            {
                icon: NotepadTextDashed,
                label: "Invoices",
                path: "invoice",
                disabled: false,
            },
            {
                icon: Landmark,
                label: "Customers",
                path: "customer",
                disabled: false,
            },
            {
                icon: Banknote,
                label: "Payment Entry",
                path: "payment-entry",
                disabled: false,
            },
            {
                icon: ArchiveRestore,
                label: "Stock Transfer",
                path: "stock-transfer",
                disabled: false,
            },
            {
                icon: FileCheck,
                label: "Sales Order",
                path: "sales-order",
                disabled: false,
            },
            {
                icon: Coins,
                label: "Petty Cash",
                path: "petty-cash",
                disabled: false,
            }
        ]
    },
    {
        icon: Container,
        label: "Stock",
        disabled: false,
        children: [
            {
                icon: ScrollText,
                label: "Price List",
                path: "price-list",
                disabled: false,
            },
            {
                icon: Store,
                label: "Item Master",
                path: "item-master",
                disabled: false,
            },
            {
                icon: Warehouse,
                label: "Warehouse",
                path: "warehouse",
                disabled: false,
            },
            {
                icon: FileBox,
                label: "Stock Reconciliation",
                path: "stock-reconciliation",
                disabled: false,
            },
            {
                icon: Ruler,
                label: "Dip Reading",
                path: "dip-reading",
                disabled: false,
            }
        ]
    },
    {
        icon: ServerIcon,
        label: "Service Management",
        disabled: false,
        children: [
            {
                icon: Car,
                label: "Vehicles",
                path: "vehicle",
                disabled: false,
            },
            {
                icon: NotepadTextDashed,
                label: "Service Invoices",
                path: "service-invoice",
                disabled: false,
            }
        ]
    },
    {
        icon: WalletCards,
        label: "Purchasing",
        disabled: false,
        children: [
            {
                icon: Bus,
                label: "Suppliers",
                path: "supplier",
                disabled: false,
            },
            {
                icon: NotepadText,
                label: "Purchase Orders",
                path: "purchase-order",
                disabled: false,
            },
            {
                icon: NotebookText,
                label: "Purchase invoices",
                path: "purchase-invoice",
                disabled: false,
            },
            {
                icon: TextSelect,
                label: "Purchase Receipts",
                path: "purchase-receipt",
                disabled: false,
            }
        ]
    },
    {
        icon: BookMarked,
        label: "Reporting",
        disabled: false,
        path: 'report',
    },
    // {
    //     icon: FileCode2,
    //     label: "Samples",
    //     disabled: false,
    //     path: 'samples',
    // }
]

export const SideBar = () => {
    const navigate = useNavigate()

    return (
        <>
            <div className="h-[56px] flex items-center justify-start pl-[8px]">
                <Logo labelClassName="text-black" />
            </div>
            <Nav config={navItemsConfig} />
        </>
    )
}